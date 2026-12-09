import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { personalLibraryApi, toApiError } from "@/lib/api";

export function ShareBooksDialog({ ids, onClose }: { ids: number[]; onClose: () => void }) {
  const client = useQueryClient();
  const queryKey = ["personal", "sharing"];
  const links = useQuery({ queryKey, queryFn: personalLibraryApi.shareList, retry: false });
  const [confirm, setConfirm] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const create = useMutation({
    mutationFn: (label: string) => personalLibraryApi.shareCreate(label, ids),
    onSuccess: () => client.invalidateQueries({ queryKey }),
  });
  const revoke = useMutation({
    mutationFn: personalLibraryApi.shareRevoke,
    onSuccess: () => { setConfirm(null); return client.invalidateQueries({ queryKey }); },
  });
  const busy = create.isPending || revoke.isPending;
  const error = create.error ?? revoke.error ?? links.error;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCopied(false);
    create.mutate(String(new FormData(event.currentTarget).get("label") ?? ""));
  }
  return <Modal title="Share books" onClose={() => { if (!busy) onClose(); }} wide>
    <div className="space-y-4">
      <p>Anyone with the link can see the selected titles, authors and publishers.</p>
      {ids.length > 0 ? <form className="space-y-3" onSubmit={submit}>
        <TextField label="Link name" name="label" required maxLength={100} />
        <Button type="submit" disabled={busy}>Create link for {ids.length} selected {ids.length === 1 ? "book" : "books"}</Button>
      </form> : <p className="text-sm text-muted">Select books in My books to create a link.</p>}
      {create.data && <div className="space-y-2">
        <TextField label="Public link" value={create.data.url} readOnly onFocus={(e) => e.currentTarget.select()} />
        <p className="text-sm text-muted">Copy the link before closing this dialog.</p>
        {typeof navigator.clipboard?.writeText === "function" && <Button onClick={async () => {
          try { await navigator.clipboard.writeText(create.data.url); setCopied(true); } catch { setCopied(false); }
        }}>Copy link</Button>}
        {copied && <p role="status">Copied.</p>}
      </div>}
      <h2 className="font-semibold">Active links</h2>
      {links.isPending && <p role="status">Loading links…</p>}
      {links.data?.length === 0 && <p className="text-sm text-muted">No active links.</p>}
      <ul className="divide-y divide-line">
        {links.data?.map((link) => <li key={link.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
          <span>{link.label} · {link.books} {link.books === 1 ? "book" : "books"}</span>
          {confirm === link.id ? <div className="flex gap-2">
            <Button disabled={busy} onClick={() => revoke.mutate(link.id)}>Confirm revoke</Button>
            <Button variant="ghost" disabled={busy} onClick={() => setConfirm(null)}>Cancel</Button>
          </div> : <Button variant="ghost" disabled={busy} aria-label={`Revoke ${link.label}`} onClick={() => setConfirm(link.id)}>Revoke</Button>}
        </li>)}
      </ul>
      {error && <p role="alert" className="text-danger">{toApiError(error).message}</p>}
    </div>
  </Modal>;
}
