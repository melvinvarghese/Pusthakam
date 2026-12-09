use crate::error::AppResult;
use crate::services::personal_library::{self, LoanReminder, WishBook, WishInput};
use crate::services::personal_sharing::{self, ShareLink, ShareSummary};
use crate::state::AppState;
use tauri::State;

crate::shared_command! {
pub fn personal_wish_list(state: State<'_, AppState>) -> AppResult<Vec<WishBook>> {
    state.require("catalogue.read")?;
    state.with_conn(personal_library::wish_list)
}
}

crate::shared_command! {
pub fn personal_wish_add(state: State<'_, AppState>, input: WishInput) -> AppResult<i64> {
    state.require("catalogue.write")?;
    state.with_conn(|conn| personal_library::wish_add(conn, &input))
}
}

crate::shared_command! {
pub fn personal_wish_archive(state: State<'_, AppState>, id: i64) -> AppResult<()> {
    state.require("catalogue.write")?;
    state.with_conn(|conn| personal_library::wish_archive(conn, id))
}
}

crate::shared_command! {
pub fn personal_wish_acquire(state: State<'_, AppState>, id: i64) -> AppResult<i64> {
    let actor = state.require("catalogue.write")?;
    personal_library::wish_acquire(&mut *state.conn()?, &actor, id)
}
}

crate::shared_command! {
pub fn personal_loan_reminders(state: State<'_, AppState>) -> AppResult<Vec<LoanReminder>> {
    state.require("circulation.issue")?;
    state.with_conn(personal_library::reminders)
}
}

crate::shared_command! {
pub fn personal_share_create(state: State<'_, AppState>, label: String, ids: Vec<i64>) -> AppResult<ShareLink> {
    state.require("admin.settings")?;
    personal_sharing::create(&mut *state.conn()?, &label, &ids)
}
}

crate::shared_command! {
pub fn personal_share_list(state: State<'_, AppState>) -> AppResult<Vec<ShareSummary>> {
    state.require("admin.settings")?;
    state.with_conn(personal_sharing::list)
}
}

crate::shared_command! {
pub fn personal_share_revoke(state: State<'_, AppState>, id: i64) -> AppResult<()> {
    state.require("admin.settings")?;
    state.with_conn(|conn| personal_sharing::revoke(conn, id))
}
}
