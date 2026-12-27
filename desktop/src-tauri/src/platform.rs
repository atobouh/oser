//! What differs between systems: finding a compiler, and stopping a program
//! together with everything it started.
use std::ffi::OsString;
use std::path::PathBuf;
use std::process::{Child, Command, ExitStatus};

#[cfg(unix)]
pub use unix::*;
#[cfg(windows)]
pub use windows::*;

#[cfg(unix)]
mod unix {
    use super::*;
    use std::os::unix::process::{CommandExt, ExitStatusExt};

    pub const PROGRAM: &str = "program";
    pub const LINK_FLAGS: &[&str] = &[];

    pub fn compiler(language: &str) -> Option<PathBuf> {
        Some(if language == "cpp" { "c++" } else { "cc" }.into())
    }

    pub fn missing_compiler() -> String {
        "No C compiler found. On a Mac, run: xcode-select --install".into()
    }

    pub fn missing_debugger() -> String {
        "Step-through needs python3 and lldb or gdb. On a Mac, run: xcode-select --install".into()
    }

    /// The command that records a run: the tracer, started by python, which
    /// starts lldb, or gdb where there is no lldb.
    pub fn recorder(tracer: &str, args: Vec<String>) -> Option<(PathBuf, Vec<String>, Vec<(String, String)>)> {
        let path = std::env::var_os("PATH").unwrap_or_default();
        let has = |name: &str| super::find(name, std::env::split_paths(&path)).is_some();
        let env = if !has("lldb") && has("gdb") { vec![("OSER_DEBUGGER".to_string(), "gdb".to_string())] } else { vec![] };
        let mut command = vec![tracer.to_string()];
        command.extend(args);
        Some(("python3".into(), command, env))
    }

    /// The program and whatever it starts share a process group.
    pub struct Group(i32);

    pub fn prepare(command: &mut Command) {
        command.process_group(0);
    }

    pub fn group(child: &Child) -> Group {
        Group(child.id() as i32)
    }

    impl Group {
        pub fn kill(&self) {
            unsafe {
                libc::kill(-self.0, libc::SIGKILL);
            }
        }
    }

    /// The exit code, or the name of what ended the program.
    pub fn ending(status: ExitStatus) -> (Option<i32>, Option<String>) {
        let known = [
            (libc::SIGHUP, "SIGHUP"),
            (libc::SIGINT, "SIGINT"),
            (libc::SIGQUIT, "SIGQUIT"),
            (libc::SIGILL, "SIGILL"),
            (libc::SIGTRAP, "SIGTRAP"),
            (libc::SIGABRT, "SIGABRT"),
            (libc::SIGBUS, "SIGBUS"),
            (libc::SIGFPE, "SIGFPE"),
            (libc::SIGKILL, "SIGKILL"),
            (libc::SIGUSR1, "SIGUSR1"),
            (libc::SIGSEGV, "SIGSEGV"),
            (libc::SIGUSR2, "SIGUSR2"),
            (libc::SIGPIPE, "SIGPIPE"),
            (libc::SIGALRM, "SIGALRM"),
            (libc::SIGTERM, "SIGTERM"),
        ];
        let signal = status.signal().map(|signal| {
            known.iter().find(|(number, _)| *number == signal).map_or_else(|| format!("signal {signal}"), |(_, name)| name.to_string())
        });
        (status.code(), signal)
    }

    pub fn text(bytes: &[u8]) -> String {
        String::from_utf8_lossy(bytes).into_owned()
    }
}

#[cfg(windows)]
mod windows {
    use super::*;
    use std::os::windows::io::AsRawHandle;
    use std::os::windows::process::CommandExt;
    use std::sync::Once;
    use windows_sys::Win32::Foundation::{CloseHandle, HANDLE};
    use windows_sys::Win32::System::Diagnostics::Debug::{SetErrorMode, SEM_FAILCRITICALERRORS, SEM_NOGPFAULTERRORBOX};
    use windows_sys::Win32::System::JobObjects::{AssignProcessToJobObject, CreateJobObjectW, TerminateJobObject};

    pub const PROGRAM: &str = "program.exe";
    // So the program runs without the compiler's DLLs beside it.
    pub const LINK_FLAGS: &[&str] = &["-static"];

    fn tool(name: &str) -> Option<PathBuf> {
        let path = std::env::var_os("PATH").unwrap_or_default();
        let found = super::find(name, std::env::split_paths(&path).chain(super::usual_folders(std::env::var_os("LOCALAPPDATA"))))?;
        // winget puts links on PATH. Run the real file, so that gdb finds its Python beside it.
        Some(match std::fs::canonicalize(&found).ok().and_then(|real| real.to_str().map(str::to_owned)) {
            Some(real) if !real.starts_with(r"\\?\UNC") => PathBuf::from(real.strip_prefix(r"\\?\").unwrap_or(&real)),
            _ => found,
        })
    }

    pub fn compiler(language: &str) -> Option<PathBuf> {
        tool(if language == "cpp" { "g++.exe" } else { "gcc.exe" })
    }

    pub fn missing_debugger() -> String {
        "Step-through needs gdb with Python, which comes with WinLibs: winget install -e --id BrechtSanders.WinLibs.POSIX.UCRT".into()
    }

    /// The command that records a run: gdb, running the tracer in its own python.
    pub fn recorder(tracer: &str, args: Vec<String>) -> Option<(PathBuf, Vec<String>, Vec<(String, String)>)> {
        let (gdb, gcc) = (tool("gdb.exe")?, tool("gcc.exe")?);
        // The app's folder can arrive as \\?\C:\..., which gcc and gdb can't read.
        let tracer = tracer.strip_prefix(r"\\?\").unwrap_or(tracer);
        let env = vec![
            ("OSER_TRACE_ARGS".to_string(), serde_json::to_string(&args).ok()?),
            ("OSER_CC".to_string(), gcc.to_string_lossy().into_owned()),
        ];
        Some((gdb, ["--batch", "-nx", "-x", tracer].map(String::from).to_vec(), env))
    }

    pub fn missing_compiler() -> String {
        "No gcc compiler found. In a terminal, run: winget install -e --id BrechtSanders.WinLibs.POSIX.UCRT".into()
    }

    /// The program and whatever it starts belong to one job.
    pub struct Group(HANDLE);

    pub fn prepare(command: &mut Command) {
        // A crash should end the program, not open a Windows error dialog.
        static QUIET: Once = Once::new();
        QUIET.call_once(|| unsafe {
            SetErrorMode(SEM_FAILCRITICALERRORS | SEM_NOGPFAULTERRORBOX);
        });
        // No console window flashing up for the compiler or the program.
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        command.creation_flags(CREATE_NO_WINDOW);
    }

    pub fn group(child: &Child) -> Group {
        unsafe {
            let job = CreateJobObjectW(std::ptr::null(), std::ptr::null());
            AssignProcessToJobObject(job, child.as_raw_handle() as HANDLE);
            Group(job)
        }
    }

    impl Group {
        pub fn kill(&self) {
            unsafe {
                TerminateJobObject(self.0, 1);
            }
        }
    }

    impl Drop for Group {
        fn drop(&mut self) {
            unsafe {
                CloseHandle(self.0);
            }
        }
    }

    pub fn ending(status: ExitStatus) -> (Option<i32>, Option<String>) {
        // Windows reports a crash as a large exit code.
        match status.code() {
            Some(code) if code as u32 >= 0xC000_0000 => {
                let name = match code as u32 {
                    0xC000_0005 => "access violation".to_string(),
                    0xC000_0094 => "divide by zero".to_string(),
                    0xC000_00FD => "stack overflow".to_string(),
                    0xC000_0374 => "heap corruption".to_string(),
                    other => format!("error 0x{other:08X}"),
                };
                (None, Some(name))
            }
            code => (code, None),
        }
    }

    pub fn text(bytes: &[u8]) -> String {
        // Text mode writes \r\n here; tests and guesses are written with \n.
        String::from_utf8_lossy(bytes).replace("\r\n", "\n")
    }
}

/// Where Windows compilers usually land. Installing one often leaves PATH alone.
#[cfg_attr(not(windows), allow(dead_code))]
fn usual_folders(local_app_data: Option<OsString>) -> Vec<PathBuf> {
    let mut folders = Vec::new();
    // winget keeps a person's packages in one place and an administrator's in another.
    let personal = local_app_data.map(|local| PathBuf::from(local).join("Microsoft").join("WinGet").join("Packages"));
    let machine = std::env::var_os("ProgramFiles").map(|files| PathBuf::from(files).join("WinGet").join("Packages"));
    for packages in personal.into_iter().chain(machine) {
        for package in std::fs::read_dir(packages).into_iter().flatten().flatten() {
            if package.file_name().to_string_lossy().starts_with("BrechtSanders.WinLibs") {
                folders.push(package.path().join("mingw64").join("bin"));
            }
        }
    }
    folders.extend(["C:\\msys64\\ucrt64\\bin", "C:\\msys64\\mingw64\\bin", "C:\\mingw64\\bin", "C:\\w64devkit\\bin"].map(PathBuf::from));
    folders
}

#[cfg_attr(not(windows), allow(dead_code))]
fn find(name: &str, folders: impl Iterator<Item = PathBuf>) -> Option<PathBuf> {
    folders.map(|folder| folder.join(name)).find(|file| file.is_file())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_compiler_installed_by_winget_is_found() {
        let local = tempfile::tempdir().unwrap();
        let bin = local.path().join("Microsoft/WinGet/Packages/BrechtSanders.WinLibs.POSIX.UCRT_abc/mingw64/bin");
        std::fs::create_dir_all(&bin).unwrap();
        std::fs::write(bin.join("made-up-gcc.exe"), "").unwrap();
        let found = find("made-up-gcc.exe", usual_folders(Some(local.path().into())).into_iter());
        assert_eq!(found.and_then(|f| f.parent().map(|p| p.ends_with("mingw64/bin"))), Some(true));
        assert_eq!(find("made-up-gcc.exe", usual_folders(None).into_iter()), None);
    }
}
