import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { desktopLibrariesApi, toApiError } from "@/lib/api";

export function DesktopLibraryPicker({ setup = false }: { setup?: boolean }) {
  const [open, setOpen] = useState(false);
  const libraries = useQuery({
    queryKey: ["desktop-libraries"],
    queryFn: desktopLibrariesApi.list,
    enabled: open || setup,
  });
  const select = useMutation({ mutationFn: desktopLibrariesApi.open });
  const busy = select.isPending || select.isSuccess;

  if (setup && (libraries.data?.length ?? 0) <= 1) return null;

  return (
    <>
      <Button variant="ghost" onClick={() => setOpen(true)}>
        {setup ? "Switch library" : "Create or switch library"}
      </Button>
      {open && (
        <Modal title="Libraries on this computer" onClose={() => { if (!busy) setOpen(false); }}>
          <div className="space-y-3">
            <p className="text-sm text-muted">
              Creating a library opens setup for an empty library. Each library keeps its own records and sign-in.
              Pusthakam restarts when you create or switch libraries.
            </p>
            {libraries.isPending && <p role="status">Loading libraries…</p>}
            {libraries.isError && <p role="alert">{toApiError(libraries.error).message}</p>}
            {libraries.data?.map((library) => (
              <div key={library.id} className="flex flex-wrap items-center justify-between gap-2">
                <span className="break-all">{library.name}{library.current ? " (current)" : ""}</span>
                {!library.current && <Button disabled={busy} onClick={() => select.mutate(library.id)} aria-label={`Open ${library.name}`}>Open</Button>}
              </div>
            ))}
            {select.isError && <p role="alert" className="text-sm text-danger">{toApiError(select.error).message}</p>}
            {busy && <p role="status">Restarting Pusthakam…</p>}
            <div className="flex flex-wrap justify-end gap-2">
              <Button disabled={busy} onClick={() => setOpen(false)}>Cancel</Button>
              {!setup && <Button variant="primary" disabled={busy} onClick={() => select.mutate(null)}>Create new library</Button>}
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
