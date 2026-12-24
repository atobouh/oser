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

    pub fn compiler(language: &str) -> Option<PathBuf> {
        let name = if language == "cpp" { "g++.exe" } else { "gcc.exe" };
        let path = std::env::var_os("PATH").unwrap_or_default();
        super::find(name, std::env::split_paths(&path).chain(super::usual_folders(std::env::var_os("LOCALAPPDATA"))))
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
    if let Some(local) = local_app_data {
        let packages = PathBuf::from(local).join("Microsoft").join("WinGet").join("Packages");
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
