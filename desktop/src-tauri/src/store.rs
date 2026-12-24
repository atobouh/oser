//! The learner's code and progress, as ordinary files they can open and back up.
use crate::runner::file_for;
use serde_json::{json, Value};
use std::fs;
use std::io;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

pub struct Store(pub PathBuf);

fn empty() -> Value {
    json!({ "passed": {}, "cards": {}, "cases": {}, "days": [], "last": null })
}

/// Writes beside the file, then renames, so a crash never leaves half a file.
fn save(file: &Path, text: &str) -> io::Result<()> {
    fs::create_dir_all(file.parent().expect("inside the data folder"))?;
    let mut temp = file.as_os_str().to_owned();
    temp.push(".tmp");
    fs::write(&temp, text)?;
    fs::rename(&temp, file)
}

impl Store {
    pub fn load(&self) -> Value {
        let file = self.0.join("progress.json");
        let Ok(text) = fs::read_to_string(&file) else { return empty() };
        match serde_json::from_str::<Value>(&text) {
            Ok(Value::Object(saved)) => {
                let mut all = empty();
                all.as_object_mut().expect("an object").extend(saved);
                all
            }
            _ => {
                // Keep the unreadable file for the learner rather than overwriting it.
                let stamp = SystemTime::now().duration_since(UNIX_EPOCH).map_or(0, |d| d.as_millis());
                let _ = fs::rename(&file, self.0.join(format!("progress.json.damaged-{stamp}")));
                empty()
            }
        }
    }

    pub fn save_progress(&self, data: &Value) -> io::Result<()> {
        save(&self.0.join("progress.json"), &serde_json::to_string_pretty(data)?)
    }

    pub fn code_path(&self, id: &str, language: &str) -> io::Result<PathBuf> {
        let valid = id.split_once('-').is_some_and(|(name, number)| {
            !name.is_empty() && !number.is_empty() && name.bytes().all(|b| b.is_ascii_lowercase()) && number.bytes().all(|b| b.is_ascii_digit())
        });
        if !valid {
            return Err(io::Error::other("Bad exercise id"));
        }
        Ok(self.0.join("work").join(id).join(file_for(language)))
    }

    pub fn read_code(&self, id: &str, language: &str) -> io::Result<Option<String>> {
        match fs::read_to_string(self.code_path(id, language)?) {
            Ok(text) => Ok(Some(text)),
            Err(e) if e.kind() == io::ErrorKind::NotFound => Ok(None),
            Err(e) => Err(e),
        }
    }

    pub fn save_code(&self, id: &str, language: &str, text: &str) -> io::Result<()> {
        save(&self.code_path(id, language)?, text)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn code_and_progress_survive_a_restart_and_bad_ids_are_refused() {
        let dir = tempfile::tempdir().unwrap();
        let store = Store(dir.path().into());
        assert_eq!(store.read_code("unix-1", "c").unwrap(), None);
        store.save_code("unix-1", "c", "int x;").unwrap();
        let mut data = store.load();
        data["last"] = json!("unix-1");
        store.save_progress(&data).unwrap();
        let again = Store(dir.path().into());
        assert_eq!(again.read_code("unix-1", "c").unwrap().as_deref(), Some("int x;"));
        assert_eq!(again.load()["last"], "unix-1");
        for bad in ["../x", "unix-", "-1", "unix-1/..", "Unix-1"] {
            assert!(store.save_code(bad, "c", "").is_err(), "{bad}");
        }
    }

    #[test]
    fn a_damaged_progress_file_is_set_aside() {
        let dir = tempfile::tempdir().unwrap();
        fs::write(dir.path().join("progress.json"), "{half").unwrap();
        assert_eq!(Store(dir.path().into()).load(), empty());
        let kept = fs::read_dir(dir.path()).unwrap().any(|f| f.unwrap().file_name().to_string_lossy().contains("damaged"));
        assert!(kept);
    }
}
