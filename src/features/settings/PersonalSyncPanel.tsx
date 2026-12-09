import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { Panel, PanelHeader } from "@/components/ui/Panel";
import { personalSyncApi, toApiError } from "@/lib/api";

export function PersonalSyncPanel() {
  const client = useQueryClient();
  const status = useQuery({ queryKey: ["personal-sync"], queryFn: personalSyncApi.status, retry: false });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !status.data) return;
    const fields = new FormData(event.currentTarget);
    const value = (key: string) => String(fields.get(key) ?? "");
    const passwordField = event.currentTarget.elements.namedItem("password");
    if (passwordField instanceof HTMLInputElement) passwordField.value = "";
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const credentials = { username: value("username"), password: value("password") };
      const result = status.data.mode === "replica"
        ? await personalSyncApi.syncNow(credentials)
        : await personalSyncApi.connect({ host: value("host"), deviceName: value("deviceName"), ...credentials });
      setMessage(result.pendingBooks || result.moreChanges
        ? "Some changes are still waiting. Run sync again to continue."
        : "New books are up to date.");
    } catch (failure) {
      setError(toApiError(failure).message);
    } finally {
      await Promise.all([
        client.invalidateQueries({ queryKey: ["personal-sync"] }),
        client.invalidateQueries({ queryKey: ["catalogue"] }),
      ]);
      setBusy(false);
    }
  }

  const syncStatus = status.data;
  const syncing = syncStatus?.mode === "replica";
  return (
    <Panel aria-labelledby="personal-sync-title">
      <PanelHeader id="personal-sync-title" title="Cloud sync" />
      <div className="space-y-3 p-4">
        <p className="text-sm text-muted">Sync newly added books with your own Pusthakam HTTPS host. Existing books, later edits, contacts and loans stay on this device.</p>
        {status.isPending && <p role="status">Loading sync settings…</p>}
        {status.isError && <p role="alert" className="text-danger">{toApiError(status.error).message}</p>}
        {status.data?.mode === "host" && <p>This library is a sync host. Connect another device using the HTTPS address of this host.</p>}
        {syncStatus?.mode === "replica" && <p className="text-sm">Host {syncStatus.hostOrigin} · Queued books {syncStatus.pendingBooks}</p>}
        {status.data && status.data.mode !== "host" && (
          <form onSubmit={submit} autoComplete="off" className="max-w-md space-y-3">
            <fieldset disabled={busy} className="space-y-3">
              {!syncing && <>
                <TextField label="Host HTTPS address" name="host" type="url" placeholder="https://books.example.com" required />
                <TextField label="Device name" name="deviceName" maxLength={80} required />
              </>}
              <TextField label="Host username" name="username" autoComplete="off" required />
              <TextField label="Host password" name="password" type="password" autoComplete="off" required />
              <Button type="submit">{busy ? "Syncing…" : syncing ? "Sync now" : "Connect and sync"}</Button>
            </fieldset>
          </form>
        )}
        {message && <p role="status">{message}</p>}
        {error && <p role="alert" className="text-danger">{error}</p>}
      </div>
    </Panel>
  );
}
