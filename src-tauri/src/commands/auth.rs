//! Setup and sign-in commands. These are the only commands usable before signing in.

use crate::error::{AppError, AppResult};
use crate::services::auth::{self, Session};
use crate::services::desktop_libraries::{DesktopLibraries, LibraryChoice};
use crate::services::setup::{self, SetupInput, SetupStatus};
use crate::state::AppState;
use tauri::State;

// Desktop workflows must stay out of the browser staff command dispatcher.
#[tauri::command]
pub fn desktop_library_list(
    libraries: State<'_, DesktopLibraries>,
) -> AppResult<Vec<LibraryChoice>> {
    libraries.list()
}

#[tauri::command]
pub fn desktop_library_open<R: tauri::Runtime>(
    app: tauri::AppHandle<R>,
    state: State<'_, AppState>,
    libraries: State<'_, DesktopLibraries>,
    library_id: Option<String>,
) -> AppResult<()> {
    match state.current() {
        Ok(_) => {
            return Err(AppError::Conflict(
                "Sign out before switching libraries.".into(),
            ))
        }
        Err(AppError::Auth(_)) => {}
        Err(error) => return Err(error),
    }
    libraries.queue_switch(library_id.as_deref())?;
    app.request_restart();
    Ok(())
}

crate::shared_command! {

pub fn setup_status(state: State<'_, AppState>) -> AppResult<SetupStatus> {
    state.with_conn(setup::status)
}
}

crate::shared_command! {
/// Creates the library and first administrator (only once), then signs the administrator in.

pub fn complete_setup(state: State<'_, AppState>, input: SetupInput) -> AppResult<Session> {
    let session = {
        let mut conn = state.conn()?;
        let admin_id = setup::complete_with_backup_folder(&mut conn, &state.paths, &input)?;
        auth::load_session(&conn, admin_id)?
    };
    state.set_session(Some(session.clone()))?;
    Ok(session)
}
}

crate::shared_command! {

pub fn login(state: State<'_, AppState>, username: String, password: String) -> AppResult<Session> {
    let session = state.with_conn(|c| auth::login(c, &username, &password))?;
    state.set_session(Some(session.clone()))?;
    Ok(session)
}
}

crate::shared_command! {

pub fn logout(state: State<'_, AppState>) -> AppResult<()> {
    state.set_session(None)
}
}

crate::shared_command! {

pub fn current_session(state: State<'_, AppState>) -> AppResult<Option<Session>> {
    Ok(state.current().ok())
}
}
