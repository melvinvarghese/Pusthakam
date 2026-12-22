import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { catalogueApi, toApiError } from "@/lib/api";
import type { BulkCopyEdit, ConfigOverview, CopyPlacement, CopyPlacementChange } from "@/lib/api/types";

function placementText(placement: CopyPlacement) {
  const shelf = [placement.location, placement.shelf].filter(Boolean).join(" / ");
  return `${placement.collection ?? "No collection"} · ${shelf || "No location or shelf"}`;
}

export function BulkCopyEditDialog({ ids, config, onClose, onSaved }: {
  ids: number[];
  config: ConfigOverview;
  onClose: () => void;
  onSaved: (count: number) => Promise<void>;
}) {
  const [collectionId, setCollectionId] = useState<number | null>(null);
  const [shelfId, setShelfId] = useState<number | null>(null);
  const preview = useMutation({ mutationFn: catalogueApi.previewBulkCopyEdit });
  const save = useMutation({
    mutationFn: ({ input, reviewed }: { input: BulkCopyEdit; reviewed: CopyPlacementChange[] }) =>
      catalogueApi.applyBulkCopyEdit(input, reviewed),
    onSuccess: onSaved,
  });
  const changes = preview.data;
  const busy = preview.isPending || save.isPending;
  const locations = new Map(config.locations.filter((location) => !location.archived).map((location) => [location.id, location.name]));
  const error = save.error ?? preview.error;

  return (
    <Modal title={`Edit ${ids.length} selected copies`} wide onClose={() => { if (!busy) onClose(); }}>
      {changes ? (
        <>
          {changes.length === 0 ? <p role="status">The selected copies already have these settings.</p> : (
            <table className="w-full text-left text-sm [&_td]:p-2 [&_th]:p-2">
              <caption className="mb-2 text-left">{changes.length} copies will change.</caption>
              <thead><tr><th scope="col">Copy</th><th scope="col">Before</th><th scope="col">After</th></tr></thead>
              <tbody>
                {changes.map((change) => (
                  <tr key={change.id} className="border-t border-line">
                    <th scope="row">{change.accessionNo}<span className="block font-normal">{change.title}</span></th>
                    <td>{placementText(change.before)}</td>
                    <td>{placementText(change.after)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <div className="flex justify-end gap-2">
            <Button disabled={busy} onClick={() => { preview.reset(); save.reset(); }}>Back to changes</Button>
            <Button variant="primary" disabled={busy || !changes.length || save.isError}
              onClick={() => { if (preview.variables) save.mutate({ input: preview.variables, reviewed: changes }); }}>
              {save.isPending ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="text-sm text-muted">Choose a collection, a shelf, or both. Choosing a shelf also sets its location.</p>
          <SelectField label="Collection" value={collectionId ?? ""} disabled={busy} onChange={(event) => setCollectionId(Number(event.target.value) || null)}>
            <option value="">Keep current collection</option>
            {config.collections.filter((collection) => !collection.archived).map((collection) => <option key={collection.id} value={collection.id}>{collection.name}</option>)}
          </SelectField>
          <SelectField label="Shelf location" value={shelfId ?? ""} disabled={busy} onChange={(event) => setShelfId(Number(event.target.value) || null)}>
            <option value="">Keep current shelf and location</option>
            {config.shelves.filter((shelf) => !shelf.archived && locations.has(shelf.locationId)).map((shelf) => (
              <option key={shelf.id} value={shelf.id}>{locations.get(shelf.locationId)} / {shelf.code}</option>
            ))}
          </SelectField>
          <div className="flex justify-end gap-2">
            <Button disabled={busy} onClick={onClose}>Cancel</Button>
            <Button variant="primary" disabled={busy || (collectionId === null && shelfId === null)}
              onClick={() => preview.mutate({ ids, collectionId, shelfId })}>
              {preview.isPending ? "Loading preview…" : "Preview changes"}
            </Button>
          </div>
        </>
      )}
      {error && <p role="alert" className="text-sm text-danger">{toApiError(error).message}</p>}
    </Modal>
  );
}
