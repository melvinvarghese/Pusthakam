import { useTranslation } from "@/lib/translations";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Panel } from "@/components/ui/Panel";
import { backupApi, toApiError } from "@/lib/api";
import { can, useSession } from "@/lib/session";
import { staffHttpConfig } from "@/lib/api/staffHttp";
import type { BackupList } from "@/lib/api/types";

/** Where dated daily backups go. Set on the computer that runs Pusthakam, not from a browser. */
function DailyFolder({ list, browserStaff }: { list: BackupList; browserStaff: boolean }) {
  const { t } = useTranslation();
  const client = useQueryClient();
  const [editing, setEditing] = useState(false);
  const save = useMutation({
    mutationFn: backupApi.setDailyFolder,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["database-backups"] });
      setEditing(false);
    },
  });
  return (
    <div className="mb-4 space-y-2">
      <p className="text-sm font-medium">Daily backup folder</p>
      <p className="break-all font-mono text-xs text-muted">{list.dailyFolder ?? "Pusthakam data folder (same disk as the library database)"}</p>
      {!list.dailyFolderAvailable && (
        <p role="alert" className="text-sm text-danger">This folder cannot be reached right now. Daily backups are saved in the Pusthakam data folder until it is connected again.</p>
      )}
      <p className="text-sm text-muted">A different drive or a USB drive is safest: if this computer&apos;s disk fails, the backups survive.</p>
      {!browserStaff && !editing && (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => { save.reset(); setEditing(true); }}>Change folder</Button>
          {list.dailyFolder && <Button size="sm" disabled={save.isPending} onClick={() => save.mutate("")}>Use Pusthakam data folder</Button>}
        </div>
      )}
      {editing && (
        <form className="space-y-2" onSubmit={(event) => {
          event.preventDefault();
          save.mutate(String(new FormData(event.currentTarget).get("dailyFolder") ?? ""));
        }}>
          <TextField label="Folder for daily backups" name="dailyFolder" required disabled={save.isPending}
            defaultValue={list.dailyFolder ?? ""} />
          <div className="flex gap-2">
            <Button type="submit" size="sm" variant="primary" disabled={save.isPending}>{save.isPending ? t("Saving…") : "Save folder"}</Button>
            <Button size="sm" disabled={save.isPending} onClick={() => setEditing(false)}>{t("Cancel")}</Button>
          </div>
        </form>
      )}
      {save.isError && <p role="alert" className="text-sm text-danger">{toApiError(save.error).message}</p>}
    </div>
  );
}

export function BackupPage() {
  const { t } = useTranslation();
  const { session } = useSession();
  const allowed = can(session, "admin.backup");
  const browserStaff = staffHttpConfig() !== null;
  const client = useQueryClient();
  const [restoreTarget, setRestoreTarget] = useState<string | null>(null);
  const [copyTarget, setCopyTarget] = useState<string | null>(null);
  const list = useQuery({ queryKey: ["database-backups"], queryFn: backupApi.list, enabled: allowed, refetchInterval: 60_000 });
  const create = useMutation({
    mutationFn: backupApi.create,
    onSuccess: () => client.invalidateQueries({ queryKey: ["database-backups"] }),
  });
  const schedule = useMutation({
    mutationFn: backupApi.setDaily,
    onSuccess: () => client.invalidateQueries({ queryKey: ["database-backups"] }),
  });
  const verify = useMutation({ mutationFn: backupApi.verify });
  const copy = useMutation({
    mutationFn: ({ name, folder }: { name: string; folder: string }) => backupApi.copyToFolder(name, folder),
    onSuccess: () => setCopyTarget(null),
  });
  const restore = useMutation({
    mutationFn: backupApi.requestRestore,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["database-backups"] });
      setRestoreTarget(null);
    },
  });
  const cancelRestore = useMutation({
    mutationFn: backupApi.cancelRestore,
    onSuccess: () => client.invalidateQueries({ queryKey: ["database-backups"] }),
  });
  if (!allowed) return <p className="p-6" role="alert">{t("You do not have permission to manage backups.")}</p>;

  return (
    <div className="mx-auto max-w-[1040px] space-y-5 p-6">
      <PageHeader title="Database Backups" description={t("Save a checked snapshot of the library database.")}
        actions={<Button variant="primary" disabled={create.isPending} onClick={() => create.mutate()}>
          {create.isPending ? t("Creating backup…") : t("Create backup")}
        </Button>} />
      {create.isError && <p role="alert" className="text-danger">{toApiError(create.error).message}</p>}
      {create.data && <p role="status">{t("Backup saved and checked.")}{" "}<span className="font-mono">{create.data.name}</span></p>}
      {copy.data && <p role="status">{t("Backup copy saved and checked.")}{" "}<span className="font-mono">{copy.data.name}</span></p>}
      {list.isPending && <p role="status" className="text-muted">{t("Loading backups.")}</p>}
      {list.isError && <p role="alert" className="text-danger">{toApiError(list.error).message}</p>}
      {list.data && (
        <Panel className="p-4">
          {list.data.lastRestore && <p className="mb-4" role="status">{list.data.lastRestore}</p>}
          {list.data.pendingRestore && (
            <div className="mb-4 space-y-2 rounded border border-line p-3">
              <p role="status">Restore queued for <span className="font-mono">{list.data.pendingRestore}</span>.</p>
              <p className="text-sm">{browserStaff ? t("Ask the host operator to restart Pusthakam to apply the restore. Closing this browser does not restart the host. The current database will be backed up first.") : t("Close every copy of Pusthakam, then reopen it to restore. The current database will be backed up first.")}</p>
              <Button size="sm" disabled={cancelRestore.isPending} onClick={() => cancelRestore.mutate()}>{t("Cancel queued restore")}</Button>
              {cancelRestore.isError && <p role="alert" className="text-danger">{toApiError(cancelRestore.error).message}</p>}
            </div>
          )}
          <label className="mb-4 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={list.data.dailyEnabled} disabled={schedule.isPending}
              onChange={(event) => schedule.mutate(event.target.checked)} />
            {t("Back up on first launch each day or when the date changes while Pusthakam is open")}</label>
          <p className="mb-4 text-sm text-muted">Daily backups are named with the date. The last {list.data.dailyKeep} are kept and the oldest is deleted when a new one is made. Manual backups and backups queued for restore are kept.</p>
          {schedule.isError && <p role="alert" className="mb-4 text-danger">{toApiError(schedule.error).message}</p>}
          <DailyFolder list={list.data} browserStaff={browserStaff} />
          {list.data.lastDaily && <p className="mb-4 text-sm" role="status">{list.data.lastDaily}</p>}
          <p className="text-sm font-medium">Pusthakam data folder</p>
          <p className="mb-4 break-all font-mono text-xs text-muted">{list.data.folder}</p>
          {list.data.files.length === 0 ? <p className="text-muted">{t("No database backups yet.")}</p> : (
            <ul aria-label={t("Saved backups")} className="divide-y divide-line">
              {list.data.files.map((file) => (
                <li key={file.name} className="flex flex-wrap items-baseline justify-between gap-2 py-3 text-sm">
                  <span className="break-all">
                    <span className="font-mono">{file.name}</span>
                    {file.folder !== list.data.folder && <span className="block text-xs text-muted">In the daily backup folder</span>}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-muted">{file.sizeBytes.toLocaleString()} bytes</span>
                    <Button size="sm" disabled={verify.isPending} onClick={() => verify.mutate(file.name)} aria-label={`Verify ${file.name}`}>
                      {verify.isPending && verify.variables === file.name ? "Checking…" : "Verify"}
                    </Button>
                    {browserStaff ? <a className="inline-flex min-h-9 items-center rounded border border-line px-3" href={`/api/staff/backups/${encodeURIComponent(file.name)}`} download={file.name} target="_blank" rel="noopener noreferrer">{t("Download backup")}</a> :
                      <Button size="sm" onClick={() => { copy.reset(); setCopyTarget(file.name); }} aria-label={`Copy ${file.name} to folder`}>{t("Copy to folder")}</Button>}
                    <Button size="sm" disabled={list.data.pendingRestore !== null} aria-label={`Restore ${file.name}`}
                      onClick={() => { restore.reset(); setRestoreTarget(file.name); }}>{t("Restore…")}</Button>
                  </div>
                  {verify.variables === file.name && verify.isSuccess && (
                    <p className="w-full" role="status">Integrity check passed. Database schema version {verify.data}.</p>
                  )}
                  {verify.variables === file.name && verify.isError && (
                    <p className="w-full text-danger" role="alert">{t("Could not verify this backup.")}{" "}{toApiError(verify.error).message}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      )}
      {copyTarget && (
        <Modal title={t("Copy backup to folder")} onClose={() => { if (!copy.isPending) setCopyTarget(null); }}>
          <form className="space-y-3" onSubmit={(event) => {
            event.preventDefault();
            const folder = String(new FormData(event.currentTarget).get("folder") ?? "");
            copy.mutate({ name: copyTarget, folder });
          }}>
            <p className="break-all font-mono">{copyTarget}</p>
            <TextField label={t("Destination folder")} name="folder" required disabled={copy.isPending} />
            {copy.isError && <p role="alert" className="text-danger">{toApiError(copy.error).message}</p>}
            <Button type="submit" variant="primary" disabled={copy.isPending}>{copy.isPending ? "Copying…" : t("Save copy")}</Button>
          </form>
        </Modal>
      )}
      {restoreTarget && (
        <Modal title={t("Restore database on next launch")} onClose={() => { if (!restore.isPending) setRestoreTarget(null); }}
          footer={<>
            <Button disabled={restore.isPending} onClick={() => setRestoreTarget(null)}>{t("Cancel")}</Button>
            <Button variant="primary" disabled={restore.isPending} onClick={() => restore.mutate(restoreTarget)}>
              {restore.isPending ? t("Checking backup…") : t("Queue restore")}
            </Button>
          </>}>
          <p className="break-all font-mono">{restoreTarget}</p>
          <p className="text-sm">{t("Restoring replaces the library database, including staff accounts and changes made since this backup. Pusthakam saves a recovery copy before replacing it.")}</p>
          {restore.isError && <p role="alert" className="text-danger">{toApiError(restore.error).message}</p>}
        </Modal>
      )}
    </div>
  );
}
