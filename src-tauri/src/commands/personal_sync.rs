use crate::error::AppResult;
use crate::services::personal_sync::{self, Change, Link, Operation, Pending, Status};
use crate::services::personal_sync_remote::{self, SyncResult};
use crate::state::AppState;
use tauri::State;

crate::shared_command! {
pub fn personal_sync_link(state: State<'_, AppState>, name: String) -> AppResult<Link> {
    let actor = state.require("admin.settings")?;
    personal_sync::link_device(&mut *state.conn()?, &actor, &name)
}
}

crate::shared_command! {
pub fn personal_sync_revoke(state: State<'_, AppState>, device_id: String) -> AppResult<()> {
    state.require("admin.settings")?;
    state.with_conn(|conn| personal_sync::revoke_device(conn, &device_id))
}
}

crate::shared_command! {
pub fn personal_sync_push(
    state: State<'_, AppState>,
    link: Link,
    operation: Operation,
) -> AppResult<i64> {
    let actor = state.require("catalogue.write")?;
    personal_sync::push(&mut *state.conn()?, &actor, &link, &operation)
}
}

crate::shared_command! {
pub fn personal_sync_pull(state: State<'_, AppState>, link: Link, cursor: i64) -> AppResult<Vec<Change>> {
    let actor = state.require("catalogue.write")?;
    state.with_conn(|conn| personal_sync::pull(conn, &actor, &link, cursor))
}
}

#[tauri::command]
pub fn personal_sync_configure_replica(state: State<'_, AppState>, link: Link) -> AppResult<()> {
    state.require("admin.settings")?;
    personal_sync::configure_replica(&mut *state.conn()?, &link)
}

#[tauri::command]
pub fn personal_sync_pending(state: State<'_, AppState>) -> AppResult<Pending> {
    state.require("catalogue.write")?;
    state.with_conn(personal_sync::pending)
}

#[tauri::command]
pub fn personal_sync_apply(
    state: State<'_, AppState>,
    authority_id: String,
    changes: Vec<Change>,
) -> AppResult<i64> {
    let actor = state.require("catalogue.write")?;
    personal_sync::apply(&mut *state.conn()?, &actor, &authority_id, &changes)
}

#[tauri::command]
pub fn personal_sync_status(state: State<'_, AppState>) -> AppResult<Status> {
    state.require("admin.settings")?;
    state.with_conn(personal_sync::status)
}

#[tauri::command]
pub async fn personal_sync_connect(
    state: State<'_, AppState>,
    host: String,
    device_name: String,
    username: String,
    password: String,
) -> AppResult<SyncResult> {
    let actor = state.require("admin.settings")?;
    actor.require("catalogue.write")?;
    personal_sync_remote::connect(
        state.inner(),
        &actor,
        &host,
        &device_name,
        &username,
        &password,
    )
    .await
}

#[tauri::command]
pub async fn personal_sync_now(
    state: State<'_, AppState>,
    username: String,
    password: String,
) -> AppResult<SyncResult> {
    let actor = state.require("admin.settings")?;
    actor.require("catalogue.write")?;
    personal_sync_remote::sync_now(state.inner(), &actor, &username, &password).await
}
