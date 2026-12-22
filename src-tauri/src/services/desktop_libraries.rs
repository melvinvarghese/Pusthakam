//! Select a desktop library at startup. Each library has its own database and asset folders.

use crate::error::{AppError, AppResult};
use crate::paths::AppPaths;
use rusqlite::{Connection, OpenFlags, OptionalExtension};
use serde::Serialize;
use std::fs;
use std::io::{ErrorKind, Write};
use std::path::{Path, PathBuf};

const ORIGINAL: &str = "original";
const ACTIVE: &str = "active-library";
const NEXT: &str = "next-library";
const ATTEMPT: &str = "opening-library";

pub struct DesktopLibraries {
    root: PathBuf,
    id: String,
    switching: bool,
}

#[derive(Serialize)]
pub struct LibraryChoice {
    id: String,
    name: String,
    current: bool,
}

impl DesktopLibraries {
    pub fn load(root: &Path) -> AppResult<Self> {
        let pending = Self::read_selection(&root.join(NEXT))?;
        let switching = pending.is_some();
        let id = match pending {
            Some(id) => {
                // A failed launch can still reopen the last working library on the next start.
                fs::rename(root.join(NEXT), root.join(ATTEMPT))?;
                id
            }
            None => Self::read_selection(&root.join(ACTIVE))?.unwrap_or_else(|| ORIGINAL.into()),
        };
        Ok(Self {
            root: root.to_path_buf(),
            id,
            switching,
        })
    }

    pub fn paths(&self) -> AppResult<AppPaths> {
        let mut paths = AppPaths::ensure(&self.directory(&self.id)?)?;
        paths.desktop_root = self.root.clone();
        Ok(paths)
    }

    /// Commit after the selected database has opened successfully.
    pub fn finish_switch(&self) -> AppResult<bool> {
        if self.switching {
            fs::rename(self.root.join(ATTEMPT), self.root.join(ACTIVE))?;
        }
        Ok(self.switching)
    }

    pub fn list(&self) -> AppResult<Vec<LibraryChoice>> {
        let mut choices = vec![self.choice(ORIGINAL, &self.root, "Original library")];
        match fs::read_dir(self.root.join("libraries")) {
            Ok(entries) => {
                for entry in entries {
                    let entry = entry?;
                    if let Some(id) = entry.file_name().to_str().filter(|id| valid_id(id)) {
                        if entry.file_type()?.is_dir() {
                            choices.push(self.choice(id, &entry.path(), "New library setup"));
                        }
                    }
                }
            }
            Err(error) if error.kind() == ErrorKind::NotFound => {}
            Err(error) => return Err(error.into()),
        }
        choices[1..].sort_by(|a, b| a.name.cmp(&b.name).then_with(|| a.id.cmp(&b.id)));
        Ok(choices)
    }

    pub fn queue_switch(&self, id: Option<&str>) -> AppResult<()> {
        let mut selection = tempfile::NamedTempFile::new_in(&self.root)?;
        let new_library = if let Some(id) = id {
            self.directory(id)?;
            selection.write_all(id.as_bytes())?;
            None
        } else {
            let folder = self.root.join("libraries");
            fs::create_dir_all(&folder)?;
            let library = tempfile::Builder::new()
                .prefix("library-")
                .tempdir_in(folder)?;
            let id = library
                .path()
                .file_name()
                .and_then(|name| name.to_str())
                .filter(|id| valid_id(id))
                .ok_or_else(|| AppError::Internal("Could not allocate a library folder.".into()))?;
            selection.write_all(id.as_bytes())?;
            Some(library)
        };
        selection.as_file().sync_all()?;
        selection
            .persist_noclobber(self.root.join(NEXT))
            .map_err(|error| {
                if error.error.kind() == ErrorKind::AlreadyExists {
                    AppError::Conflict("A library switch is already queued.".into())
                } else {
                    error.error.into()
                }
            })?;
        if let Some(library) = new_library {
            let _ = library.keep();
        }
        Ok(())
    }

    fn directory(&self, id: &str) -> AppResult<PathBuf> {
        if id == ORIGINAL {
            return Ok(self.root.clone());
        }
        if valid_id(id) {
            let path = self.root.join("libraries").join(id);
            if fs::symlink_metadata(&path).is_ok_and(|meta| meta.is_dir()) {
                return Ok(path);
            }
        }
        Err(AppError::NotFound(
            "This library folder could not be found.".into(),
        ))
    }

    fn read_selection(path: &Path) -> AppResult<Option<String>> {
        match fs::read_to_string(path) {
            Ok(id) => Ok(Some(id)),
            Err(error) if error.kind() == ErrorKind::NotFound => Ok(None),
            Err(error) => Err(error.into()),
        }
    }

    fn choice(&self, id: &str, path: &Path, fallback: &str) -> LibraryChoice {
        let name = Connection::open_with_flags(
            path.join("pusthakam.db"),
            OpenFlags::SQLITE_OPEN_READ_ONLY,
        )
        .and_then(|conn| {
            conn.query_row("SELECT name FROM libraries LIMIT 1", [], |row| {
                row.get::<_, String>(0)
            })
            .optional()
        })
        .ok()
        .flatten()
        .unwrap_or_else(|| fallback.into());
        LibraryChoice {
            id: id.into(),
            name,
            current: id == self.id,
        }
    }
}

fn valid_id(id: &str) -> bool {
    id.strip_prefix("library-").is_some_and(|suffix| {
        !suffix.is_empty() && suffix.bytes().all(|ch| ch.is_ascii_alphanumeric())
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{
        db,
        services::{backup, settings, setup},
    };

    #[test]
    fn separate_library_survives_restart_and_keeps_original_data_and_backups() {
        let root = tempfile::tempdir().unwrap();
        let external = tempfile::tempdir().unwrap();
        let original = DesktopLibraries::load(root.path()).unwrap();
        let paths = original.paths().unwrap();
        let conn = db::open(&paths.database).unwrap();
        settings::set(&conn, "test.catalogue_marker", "original").unwrap();
        let folder = external.path().to_str().unwrap();
        let original_backup = backup::set_daily_folder(&paths, folder).unwrap().unwrap();
        drop(conn);

        assert!(original.queue_switch(Some("../backups")).is_err());
        original.queue_switch(None).unwrap();
        assert!(original.queue_switch(None).is_err());
        let new = DesktopLibraries::load(root.path()).unwrap();
        let paths = new.paths().unwrap();
        assert_ne!(paths.database, original.paths().unwrap().database);
        let conn = db::open(&paths.database).unwrap();
        assert!(!setup::status(&conn).unwrap().configured);
        assert_eq!(settings::get(&conn, "test.catalogue_marker").unwrap(), None);
        let new_backup = backup::set_daily_folder(&paths, folder).unwrap().unwrap();
        assert_ne!(new_backup, original_backup);
        assert_eq!(Path::new(&new_backup).parent().unwrap(), external.path());
        assert!(new.finish_switch().unwrap());
        drop(conn);
        assert_eq!(
            DesktopLibraries::load(root.path())
                .unwrap()
                .paths()
                .unwrap()
                .database,
            paths.database
        );

        new.queue_switch(Some(ORIGINAL)).unwrap();
        let reopened = DesktopLibraries::load(root.path()).unwrap();
        assert!(reopened.finish_switch().unwrap());
        let paths = reopened.paths().unwrap();
        let conn = db::open(&paths.database).unwrap();
        assert_eq!(
            settings::get(&conn, "test.catalogue_marker")
                .unwrap()
                .as_deref(),
            Some("original")
        );
        assert_eq!(
            backup::daily_folder(&paths).unwrap().unwrap(),
            external.path()
        );
        assert_eq!(reopened.list().unwrap().len(), 2);
        reopened.queue_switch(Some(&new.id)).unwrap();
        let interrupted = DesktopLibraries::load(root.path()).unwrap();
        assert_eq!(interrupted.id, new.id);
        assert_eq!(DesktopLibraries::load(root.path()).unwrap().id, ORIGINAL);
    }
}
