import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import type { FormEvent } from "react";
import { usePersonalLibrary } from "@/app/nav";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import { personalLibraryApi, toApiError } from "@/lib/api";
import { can, useSession } from "@/lib/session";

export function WishListPage() {
  const personal = usePersonalLibrary();
  const { session } = useSession();
  const canRead = personal && can(session, "catalogue.read");
  const canWrite = can(session, "catalogue.write");
  const client = useQueryClient();
  const navigate = useNavigate();
  const queryKey = ["personal", "wish-list"];
  const wishes = useQuery({ queryKey, queryFn: personalLibraryApi.wishList, enabled: canRead, retry: false });
  const add = useMutation({
    mutationFn: personalLibraryApi.wishAdd,
    onSuccess: () => client.invalidateQueries({ queryKey }),
  });
  const archive = useMutation({
    mutationFn: personalLibraryApi.wishArchive,
    onSuccess: () => client.invalidateQueries({ queryKey }),
  });
  const acquire = useMutation({
    mutationFn: personalLibraryApi.wishAcquire,
    onSuccess: async (id) => {
      await Promise.all([
        client.invalidateQueries({ queryKey }),
        client.invalidateQueries({ queryKey: ["catalogue"] }),
      ]);
      navigate(`/catalogue/${id}`);
    },
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const value = (name: string) => String(fields.get(name) ?? "").trim();
    add.mutate({ title: value("title"), author: value("author") || null, isbn: value("isbn") || null }, {
      onSuccess: () => form.reset(),
    });
  }

  if (!canRead) return <p role="alert" className="p-6">The wish list is unavailable for this library or account.</p>;
  const busy = add.isPending || archive.isPending || acquire.isPending;
  const error = add.error ?? archive.error ?? acquire.error ?? wishes.error;
  return (
    <div className="mx-auto max-w-[850px] space-y-5 p-6">
      <PageHeader title="Wish list" description="Books you want to add to My books." />
      {canWrite && <Panel className="p-4">
        <form onSubmit={submit} className="space-y-3">
          <fieldset disabled={busy} className="grid gap-3 sm:grid-cols-3">
            <TextField label="Book title" name="title" required maxLength={300} />
            <TextField label="Author (optional)" name="author" maxLength={200} />
            <TextField label="ISBN (optional)" name="isbn" maxLength={40} />
            <Button type="submit" className="justify-self-start">Add to wish list</Button>
          </fieldset>
        </form>
      </Panel>}
      {error && <p role="alert" className="text-danger">{toApiError(error).message}</p>}
      {wishes.isPending && <p role="status">Loading wish list…</p>}
      {wishes.data?.length === 0 && <p className="text-muted">Your wish list is empty.</p>}
      {!!wishes.data?.length && <Panel>
        <ul className="divide-y divide-line">
          {wishes.data.map((wish) => <li key={wish.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <p className="break-words font-semibold">{wish.title}</p>
              {(wish.author || wish.isbn) && <p className="text-sm text-muted">{[wish.author, wish.isbn].filter(Boolean).join(" · ")}</p>}
            </div>
            {canWrite && <div className="flex flex-wrap gap-2">
              <Button disabled={busy} onClick={() => { archive.reset(); add.reset(); acquire.mutate(wish.id); }}>Move to My books</Button>
              <Button variant="ghost" disabled={busy} aria-label={`Remove ${wish.title} from wish list`} onClick={() => { acquire.reset(); add.reset(); archive.mutate(wish.id); }}>Remove</Button>
            </div>}
          </li>)}
        </ul>
      </Panel>}
      <Link to="/catalogue" className="text-primary underline">Back to My books</Link>
    </div>
  );
}
