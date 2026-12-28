//! Compiles the learner's program and runs it. This is their own code on their own
//! machine, so it runs with their permissions, the same as from a terminal.
use crate::platform;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use std::io::{Read, Write};
use std::path::Path;
use std::process::{Command, Stdio};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::{Duration, Instant};

const LIMIT: usize = 64 * 1024;

/// Files a program finds beside it; `None` means one it is expected to create.
pub type Files = BTreeMap<String, Option<String>>;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", default)]
#[derive(Default)]
pub struct Case {
    pub args: Vec<String>,
    pub stdin: String,
    pub files: Files,
    pub check_file: Option<String>,
}

#[derive(Serialize)]
pub struct Outcome {
    pub stdout: String,
    pub stderr: String,
    pub code: Option<i32>,
    pub signal: Option<String>,
    /// "", "timeout", "output" or "missing".
    pub stopped: &'static str,
    /// Present only when the case names a file to check; null if it wasn't written.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub file: Option<Option<String>>,
}

#[derive(Serialize)]
pub struct Compiled {
    pub ok: bool,
    pub messages: String,
}

#[derive(Serialize)]
pub struct Run {
    pub compiled: Compiled,
    pub results: Vec<Outcome>,
}

pub fn file_for(language: &str) -> &'static str {
    if language == "cpp" {
        "main.cpp"
    } else {
        "main.c"
    }
}

struct Stream {
    bytes: Arc<Mutex<Vec<u8>>>,
    done: Arc<AtomicBool>,
}

/// Collects a pipe on its own thread, noting if it goes past the limit.
fn collect(mut pipe: impl Read + Send + 'static, over: Arc<AtomicBool>) -> Stream {
    let bytes = Arc::new(Mutex::new(Vec::new()));
    let done = Arc::new(AtomicBool::new(false));
    let (into, finished) = (bytes.clone(), done.clone());
    thread::spawn(move || {
        let mut chunk = [0; 8192];
        while let Ok(n @ 1..) = pipe.read(&mut chunk) {
            let mut all = into.lock().unwrap();
            if all.len() + n > LIMIT {
                over.store(true, Ordering::SeqCst);
                break;
            }
            all.extend_from_slice(&chunk[..n]);
        }
        finished.store(true, Ordering::SeqCst);
    });
    Stream { bytes, done }
}

fn exec(program: &Path, args: &[String], cwd: &Path, input: &str, timeout: Duration, env: &[(String, String)]) -> Outcome {
    let failed = |message: String| Outcome { stdout: String::new(), stderr: message, code: None, signal: None, stopped: "missing", file: None };
    let mut command = Command::new(program);
    command.args(args).envs(env.iter().map(|(k, v)| (k, v))).current_dir(cwd).stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::piped());
    // Grouped, so a timeout also stops anything it started.
    platform::prepare(&mut command);
    let mut child = match command.spawn() {
        Ok(child) => child,
        Err(error) => return failed(error.to_string()),
    };
    let group = platform::group(&child);
    let mut stdin = child.stdin.take().expect("piped");
    let input = input.to_owned();
    thread::spawn(move || {
        let _ = stdin.write_all(input.as_bytes());
    });
    let over = Arc::new(AtomicBool::new(false));
    let out = collect(child.stdout.take().expect("piped"), over.clone());
    let err = collect(child.stderr.take().expect("piped"), over.clone());

    let deadline = Instant::now() + timeout;
    let mut stopped = "";
    let mut status = None;
    loop {
        if status.is_none() {
            status = child.try_wait().ok().flatten();
        }
        if status.is_some() && out.done.load(Ordering::SeqCst) && err.done.load(Ordering::SeqCst) {
            break;
        }
        if over.load(Ordering::SeqCst) {
            stopped = "output";
        } else if Instant::now() >= deadline {
            stopped = "timeout";
        }
        if !stopped.is_empty() {
            group.kill();
            status = status.or_else(|| child.wait().ok());
            // Give the readers a moment; something that left the group may keep a pipe open.
            thread::sleep(Duration::from_millis(50));
            break;
        }
        thread::sleep(Duration::from_millis(3));
    }
    if stopped.is_empty() && over.load(Ordering::SeqCst) {
        stopped = "output";
    }
    let text = |stream: &Stream| platform::text(&stream.bytes.lock().unwrap());
    let (code, signal) = status.map(platform::ending).unwrap_or_default();
    Outcome {
        stdout: text(&out),
        stderr: text(&err),
        code,
        signal,
        stopped,
        file: None,
    }
}

fn compile(source: &str, language: &str, dir: &Path) -> std::io::Result<Compiled> {
    let file = file_for(language);
    std::fs::write(dir.join(file), source)?;
    let standard = if language == "cpp" { "-std=c++20" } else { "-std=c17" };
    let Some(compiler) = platform::compiler(language) else {
        return Ok(Compiled { ok: false, messages: platform::missing_compiler() });
    };
    let mut args: Vec<String> = [standard, "-Wall", "-Wextra", "-g", "-pthread"].map(String::from).to_vec();
    args.extend(platform::LINK_FLAGS.iter().map(|f| f.to_string()));
    args.extend([file, "-o", platform::PROGRAM].map(String::from));
    let result = exec(&compiler, &args, dir, "", Duration::from_secs(30), &[]);
    let messages = if result.stopped == "missing" {
        platform::missing_compiler()
    } else {
        format!("{}{}", result.stdout, result.stderr).trim().to_string()
    };
    Ok(Compiled { ok: result.code == Some(0), messages })
}

fn name_of(path: &str) -> &std::ffi::OsStr {
    Path::new(path).file_name().unwrap_or_else(|| "file".as_ref())
}

fn place(dir: &Path, files: &Files) -> std::io::Result<()> {
    for (name, content) in files {
        if let Some(content) = content {
            std::fs::write(dir.join(name_of(name)), content)?;
        }
    }
    Ok(())
}

/// Runs each case from a clean folder.
pub fn run(source: &str, language: &str, cases: &[Case]) -> std::io::Result<Run> {
    let build = tempfile::Builder::new().prefix("oser-build-").tempdir()?;
    let compiled = compile(source, language, build.path())?;
    let mut results = Vec::new();
    if compiled.ok {
        for case in cases {
            let dir = tempfile::Builder::new().prefix("oser-run-").tempdir()?;
            place(dir.path(), &case.files)?;
            let mut outcome = exec(&build.path().join(platform::PROGRAM), &case.args, dir.path(), &case.stdin, Duration::from_secs(5), &[]);
            if let Some(name) = &case.check_file {
                outcome.file = Some(std::fs::read(dir.path().join(name_of(name))).ok().map(|b| platform::text(&b[..b.len().min(LIMIT)])));
            }
            results.push(outcome);
        }
    }
    Ok(Run { compiled, results })
}

/// Records a step-by-step trace with tracer/tracer.py.
pub fn trace(tracer: &Path, source: &str, language: &str, args: &[String], stdin: &str, files: &Files) -> Result<serde_json::Value, String> {
    if language != "c" {
        return Err("Step-through works on C programs only.".into());
    }
    if stdin.contains('\0') || args.iter().any(|a| a.contains('\0')) {
        return Err("Step-through can't take input containing zero bytes.".into());
    }
    let dir = tempfile::Builder::new().prefix("oser-trace-").tempdir().map_err(|e| e.to_string())?;
    std::fs::write(dir.path().join("main.c"), source).map_err(|e| e.to_string())?;
    // The program runs in a folder of its own, holding only the files it was given.
    let cwd = dir.path().join("run");
    std::fs::create_dir(&cwd).and_then(|()| place(&cwd, files)).map_err(|e| e.to_string())?;
    let mut wanted: Vec<String> = vec!["main.c".into(), "-o".into(), "trace.json".into(), "--cwd=run".into(), format!("--stdin={stdin}"), "--".into()];
    wanted.extend_from_slice(args);
    let Some((program, command, env)) = platform::recorder(&tracer.to_string_lossy(), wanted) else {
        return Err(platform::missing_debugger());
    };
    let result = exec(&program, &command, dir.path(), "", Duration::from_secs(90), &env);
    if result.stopped == "timeout" {
        return Err("Recording took too long. Try a shorter program or a smaller input.".into());
    }
    let recorded = std::fs::read(dir.path().join("trace.json")).ok();
    match recorded.and_then(|bytes| serde_json::from_slice(&bytes).ok()) {
        Some(trace) => Ok(trace),
        None => Err(result.stderr.lines().find_map(|line| line.strip_prefix("tracer:")).map_or_else(platform::missing_debugger, |why| why.trim_start().to_string())),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn once(source: &str, case: Case) -> Run {
        run(source, "c", &[case]).unwrap()
    }

    #[test]
    fn arguments_input_and_files_reach_the_program() {
        let source = r#"#include <stdio.h>
int main(int argc, char **argv) {
    char line[64] = "", word[64] = "";
    fgets(line, sizeof line, stdin);
    FILE *in = fopen("in.txt", "r");
    if (in) fscanf(in, "%63s", word);
    FILE *out = fopen("out.txt", "w");
    fputs(word, out);
    printf("%d %s|%s", argc, argv[1], line);
    fputs("oops", stderr);
    return 3;
}"#;
        let case = Case {
            args: vec!["two words".into()],
            stdin: "typed\n".into(),
            files: [("in.txt".to_string(), Some("seed".to_string())), ("gone".to_string(), None)].into(),
            check_file: Some("out.txt".into()),
        };
        let r = once(source, case).results.remove(0);
        assert_eq!((r.stdout.as_str(), r.stderr.as_str(), r.code), ("2 two words|typed\n", "oops", Some(3)));
        assert_eq!(r.file, Some(Some("seed".into())));
    }

    #[test]
    fn compile_errors_loops_crashes_and_floods_are_reported() {
        let broken = once("int main(void) { return x; }", Case::default());
        assert!(!broken.compiled.ok && broken.compiled.messages.contains('x'));
        assert_eq!(once("int main(void) { for (;;) {} }", Case::default()).results[0].stopped, "timeout");
        let crash = once("int main(void) { volatile int *p = 0; return *p; }", Case::default()).results.remove(0);
        let name = if cfg!(windows) { "access violation" } else { "SIGSEGV" };
        assert_eq!((crash.signal.as_deref(), crash.code), (Some(name), None));
        let flood = once("#include <stdio.h>\nint main(void) { for (;;) puts(\"again\"); }", Case::default()).results.remove(0);
        assert_eq!(flood.stopped, "output");
        assert!(flood.stdout.len() <= LIMIT);
    }

    #[test]
    fn a_child_left_running_is_stopped_too() {
        let source = if cfg!(windows) {
            "#include <process.h>\n#include <windows.h>\nint main(int argc, char **argv) { if (argc > 1) Sleep(60000); else _spawnl(_P_NOWAIT, argv[0], \"again\", \"wait\", NULL); return 0; }"
        } else {
            "#include <unistd.h>\nint main(void) { if (fork() == 0) sleep(60); return 0; }"
        };
        let started = Instant::now();
        assert_eq!(once(source, Case::default()).results[0].stopped, "timeout");
        assert!(started.elapsed() < Duration::from_secs(20));
    }

    #[test]
    fn a_run_can_be_recorded() {
        let tracer = Path::new(env!("CARGO_MANIFEST_DIR")).join("..").join("tracer").join("tracer.py");
        let source = "#include <stdio.h>\nint main(void) {\n    int x = 42;\n    int *p = &x;\n    *p = 100;\n    printf(\"%d\", x);\n    return 0;\n}\n";
        let trace = trace(&tracer, source, "c", &[], "", &Files::new()).unwrap();
        assert_eq!(trace["output"], "100", "{trace}");
        let last = trace["steps"].as_array().unwrap().last().unwrap();
        let variable = |name: &str| last["stack"][0]["variables"].as_array().unwrap().iter().find(|v| v["name"] == name).unwrap()["value"].clone();
        assert_eq!(variable("x")["n"], 100);
        assert_eq!(variable("p")["to"], variable("x")["at"]);
    }

    #[test]
    fn a_recorded_program_finds_its_files() {
        let tracer = Path::new(env!("CARGO_MANIFEST_DIR")).join("..").join("tracer").join("tracer.py");
        let source = "#include <stdio.h>\nint main(void) {\n    FILE *f = fopen(\"word.txt\", \"r\");\n    int c = f ? fgetc(f) : '?';\n    printf(\"%c\", c);\n    return 0;\n}\n";
        let files = Files::from([("word.txt".to_string(), Some("hello".to_string()))]);
        let trace = trace(&tracer, source, "c", &[], "", &files).unwrap();
        assert_eq!(trace["output"], "h", "{trace}");
    }
}
