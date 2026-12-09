//! Desktop transport for the authenticated Personal library staff commands.

use super::{
    auth::Session,
    personal_sync::{self, Change, Link},
};
use crate::error::{AppError, AppResult};
use crate::state::AppState;
use reqwest::{header, redirect, Client, Response, Url};
use serde::{de::DeserializeOwned, Serialize};
use serde_json::{json, Value};
use std::time::Duration;

const MAX_RESPONSE: usize = 1024 * 1024;
const MAX_PAGES: usize = 4;
const STAFF_COOKIE: &str = "__Host-pusthakam_staff=";

struct Remote {
    client: Client,
    origin: String,
    cookie: String,
    csrf: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SyncResult {
    pub updated_through: i64,
    pub pending_books: i64,
    pub more_changes: bool,
}

fn host_origin(input: &str) -> AppResult<String> {
    let error = || AppError::Validation("Enter the HTTPS address of your Pusthakam host.".into());
    let url = Url::parse(input.trim()).map_err(|_| error())?;
    if url.scheme() != "https"
        || url.host().is_none()
        || !url.username().is_empty()
        || url.password().is_some()
        || url.path() != "/"
        || url.query().is_some()
        || url.fragment().is_some()
    {
        return Err(error());
    }
    Ok(url.origin().ascii_serialization())
}

fn network_error() -> AppError {
    AppError::Validation(
        "Could not reach the sync host securely. Check the address and connection.".into(),
    )
}

fn protocol_error() -> AppError {
    AppError::Validation("The host did not return a valid Pusthakam sync response.".into())
}

impl Remote {
    async fn sign_in(origin: String, username: &str, password: &str) -> AppResult<Self> {
        let client = Client::builder()
            .https_only(true)
            .redirect(redirect::Policy::none())
            .connect_timeout(Duration::from_secs(8))
            .timeout(Duration::from_secs(20))
            .build()
            .map_err(|_| network_error())?;
        let response = client
            .get(format!("{origin}/staff"))
            .send()
            .await
            .map_err(|_| network_error())?;
        if !response.status().is_success() {
            return Err(protocol_error());
        }
        let mut remote = Remote {
            client,
            origin,
            cookie: String::new(),
            csrf: String::new(),
        };
        remote.read_session_headers(&response)?;
        if remote.cookie.is_empty() || remote.csrf.is_empty() {
            return Err(protocol_error());
        }
        remote
            .command::<Value>("login", json!({"username": username, "password": password}))
            .await?;
        Ok(remote)
    }

    fn read_session_headers(&mut self, response: &Response) -> AppResult<()> {
        for field in response.headers().get_all(header::SET_COOKIE) {
            let Ok(value) = field.to_str() else { continue };
            if value.starts_with(STAFF_COOKIE) {
                let (cookie, _) = value.split_once(';').ok_or_else(protocol_error)?;
                self.cookie = cookie.to_owned();
                break;
            }
        }
        if let Some(token) = response.headers().get("x-csrf-token") {
            self.csrf = token.to_str().map_err(|_| protocol_error())?.to_owned();
        }
        Ok(())
    }

    async fn command<T: DeserializeOwned>(&mut self, name: &str, args: Value) -> AppResult<T> {
        let mut response = self
            .client
            .post(format!("{}/api/staff/commands", self.origin))
            .header(header::ORIGIN, &self.origin)
            .header(header::COOKIE, &self.cookie)
            .header("x-csrf-token", &self.csrf)
            .json(&json!({"command": name, "args": args}))
            .send()
            .await
            .map_err(|_| network_error())?;
        self.read_session_headers(&response)?;
        let status = response.status();
        if status.is_redirection() {
            return Err(protocol_error());
        }
        let mut data = Vec::new();
        while let Some(chunk) = response.chunk().await.map_err(|_| network_error())? {
            if data.len() + chunk.len() > MAX_RESPONSE {
                return Err(protocol_error());
            }
            data.extend_from_slice(&chunk);
        }
        let envelope: Value = serde_json::from_slice(&data).map_err(|_| protocol_error())?;
        if status.is_success() {
            let result = envelope.get("result").ok_or_else(protocol_error)?;
            return serde_json::from_value(result.clone()).map_err(|_| protocol_error());
        }
        Err(match envelope["error"]["code"].as_str() {
            Some("AUTH_FAILED") => {
                AppError::Auth("Sign in with the account from your sync host.".into())
            }
            Some("PERMISSION_DENIED") => {
                AppError::Permission("The sync host denied this account or device.".into())
            }
            Some("CONFLICT") => AppError::Conflict(
                "The sync host reported a conflict. Your queued changes were kept.".into(),
            ),
            Some("VALIDATION") => {
                AppError::Validation("The sync host could not accept the request.".into())
            }
            _ => protocol_error(),
        })
    }
}

async fn exchange(
    state: &AppState,
    actor: &Session,
    remote: &mut Remote,
    link: &Link,
) -> AppResult<SyncResult> {
    let pending = state.with_conn(personal_sync::pending)?;
    for operation in &pending.operations {
        remote
            .command::<i64>(
                "personal_sync_push",
                json!({"link": link, "operation": operation}),
            )
            .await?;
    }
    let mut cursor = pending.cursor;
    let mut more_changes = false;
    for _ in 0..MAX_PAGES {
        let page: Vec<Change> = remote
            .command(
                "personal_sync_pull",
                json!({"link": link, "cursor": cursor}),
            )
            .await?;
        cursor = personal_sync::apply(&mut *state.conn()?, actor, &link.authority_id, &page)?;
        more_changes = page.len() == personal_sync::PAGE_SIZE as usize;
        if !more_changes {
            break;
        }
    }
    let status = state.with_conn(personal_sync::status)?;
    Ok(SyncResult {
        updated_through: cursor,
        pending_books: status.pending_books,
        more_changes,
    })
}

pub async fn connect(
    state: &AppState,
    actor: &Session,
    host: &str,
    device_name: &str,
    username: &str,
    password: &str,
) -> AppResult<SyncResult> {
    let origin = host_origin(host)?;
    let name = crate::domain::validate::required("Device name", device_name, 80)?;
    state.with_conn(personal_sync::check_new_replica)?;
    let mut remote = Remote::sign_in(origin.clone(), username, password).await?;
    let result = async {
        let link: Link = remote
            .command("personal_sync_link", json!({"name": name}))
            .await?;
        let configured =
            personal_sync::configure_replica_at(&mut *state.conn()?, &link, Some(&origin));
        if let Err(error) = configured {
            let _ = remote
                .command::<Value>("personal_sync_revoke", json!({"deviceId": link.device_id}))
                .await;
            return Err(error);
        }
        exchange(state, actor, &mut remote, &link).await
    }
    .await;
    let _ = remote.command::<Value>("logout", json!({})).await;
    result
}

pub async fn sync_now(
    state: &AppState,
    actor: &Session,
    username: &str,
    password: &str,
) -> AppResult<SyncResult> {
    let (origin, link) = state.with_conn(personal_sync::remote_link)?;
    let mut remote = Remote::sign_in(host_origin(&origin)?, username, password).await?;
    let result = exchange(state, actor, &mut remote, &link).await;
    let _ = remote.command::<Value>("logout", json!({})).await;
    result
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn sync_host_accepts_only_a_plain_https_origin() {
        assert_eq!(
            host_origin("https://Books.Example:8443/").unwrap(),
            "https://books.example:8443"
        );
        for invalid in [
            "http://books.example",
            "https://name:password@books.example",
            "https://books.example/staff",
            "https://books.example/?token=secret",
            "https://books.example/#anything",
        ] {
            assert!(host_origin(invalid).is_err());
        }
    }
}
