import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { Panel } from "@/components/ui/Panel";
import { circulationApi, toApiError } from "@/lib/api";
import type { CirculationPlanningChange, CourseReserve } from "@/lib/api/types";
import { localDate } from "@/lib/dates";

function CourseForm({ course, busy, save, close }: {
  course?: CourseReserve;
  busy: boolean;
  save: (input: CirculationPlanningChange) => Promise<void>;
  close: () => void;
}) {
  return <form className="flex flex-wrap items-end gap-3" onSubmit={event => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    void save({ action: "saveCourse", id: course?.id ?? null,
      name: String(fields.get("name")), loanDays: Number(fields.get("days")),
    }).then(close, () => {});
  }}>
    <TextField label="Course name" name="name" maxLength={120} defaultValue={course?.name} required />
    <TextField label="Maximum loan days" name="days" type="number" min={1} max={30} defaultValue={course?.loanDays ?? 3} required />
    <Button type="submit" variant="primary" disabled={busy}>Save course</Button>
    <Button disabled={busy} onClick={close}>Cancel</Button>
  </form>;
}

export function CourseReserves({ canEdit }: { canEdit: boolean }) {
  const client = useQueryClient();
  const key = ["circulation", "course-reserves"];
  const result = useQuery({ queryKey: key, queryFn: circulationApi.courses, retry: false });
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const change = useMutation({
    mutationFn: circulationApi.changePlanning,
    onSuccess: () => client.invalidateQueries({ queryKey: key }),
  });
  return <Panel className="space-y-4 p-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-semibold">Course reserves</h2>
      {canEdit && <Button disabled={change.isPending} onClick={() => setEditing("new")}>Add course</Button>}
    </div>
    {editing === "new" && <CourseForm busy={change.isPending} save={change.mutateAsync} close={() => setEditing(null)} />}
    {result.isPending && <p role="status">Loading courses…</p>}
    {result.data?.length === 0 && <p className="text-muted">No course reading lists yet.</p>}
    {(change.error || result.error) && <p role="alert" className="text-danger">{toApiError(change.error ?? result.error).message}</p>}
    {result.data?.map(course => <section className="space-y-3 border-t border-line pt-3" key={course.id}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-medium">{course.name}</h3>
          <p className="text-sm text-muted">{course.archived ? "Archived" : `Up to ${course.loanDays} loan days · No renewals`}</p>
        </div>
        {canEdit && <div className="flex gap-2">
          <Button size="sm" disabled={change.isPending} onClick={() => setEditing(course.id)}>Edit course</Button>
          <Button size="sm" disabled={change.isPending} onClick={() =>
            change.mutate({ action: "archiveCourse", id: course.id, archived: !course.archived })}>
            {course.archived ? "Reactivate course" : "Archive course"}
          </Button>
        </div>}
      </div>
      {editing === course.id && <CourseForm course={course} busy={change.isPending}
        save={change.mutateAsync} close={() => setEditing(null)} />}
      {course.copies.length > 0 && <ul className="space-y-1">
        {course.copies.map(copy => <li key={copy.itemId} className="flex flex-wrap items-center gap-2 text-sm">
          <span>{copy.title} <span className="font-mono text-muted">{copy.barcode}</span></span>
          {canEdit && <Button size="sm" variant="ghost" disabled={change.isPending} aria-label={`Remove copy ${copy.barcode} from ${course.name}`}
            onClick={() => change.mutate({ action: "removeCopy", courseId: course.id, itemId: copy.itemId })}>Remove</Button>}
        </li>)}
      </ul>}
      {canEdit && !course.archived && <form className="flex flex-wrap items-end gap-2" onSubmit={event => {
        event.preventDefault();
        const form = event.currentTarget;
        void change.mutateAsync({ action: "addCopy", courseId: course.id, barcode: String(new FormData(form).get("barcode")) })
          .then(() => form.reset(), () => {});
      }}>
        <TextField label={`Barcode or accession number for ${course.name}`} name="barcode" required />
        <Button type="submit" disabled={change.isPending}>Add copy</Button>
      </form>}
    </section>)}
  </Panel>;
}

export function AdvanceBookings() {
  const client = useQueryClient();
  const key = ["circulation", "bookings"];
  const result = useQuery({ queryKey: key, queryFn: circulationApi.bookings, retry: false });
  const [cancelId, setCancelId] = useState<number | null>(null);
  const today = localDate();
  const change = useMutation({
    mutationFn: circulationApi.changePlanning,
    onSuccess: async () => {
      setCancelId(null);
      await client.invalidateQueries({ queryKey: ["circulation"] });
    },
  });
  return <Panel className="space-y-4 p-4">
    <h2 className="font-semibold">Advance bookings</h2>
    <form className="flex flex-wrap items-end gap-3" onSubmit={event => {
      event.preventDefault();
      const form = event.currentTarget;
      const fields = new FormData(form);
      void change.mutateAsync({ action: "book", barcode: String(fields.get("barcode")),
        memberNumber: String(fields.get("member")), startsOn: String(fields.get("start")), endsOn: String(fields.get("end")),
      }).then(() => form.reset(), () => {});
    }}>
      <TextField label="Barcode or accession number" name="barcode" required />
      <TextField label="Member number" name="member" required />
      <TextField label="Start date" name="start" type="date" min={today} required />
      <TextField label="End date" name="end" type="date" min={today} required />
      <Button variant="primary" type="submit" disabled={change.isPending}>Book copy</Button>
    </form>
    {result.isPending && <p role="status">Loading bookings…</p>}
    {result.data?.length === 0 && <p className="text-muted">No current or upcoming bookings.</p>}
    {(change.error || result.error) && <p role="alert" className="text-danger">{toApiError(change.error ?? result.error).message}</p>}
    {result.data?.map(booking => <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3" key={booking.id}>
      <div>
        <p className="font-medium">{booking.title} <span className="font-mono text-sm text-muted">{booking.barcode}</span></p>
        <p className="text-sm text-muted">{booking.member} · {booking.startsOn} to {booking.endsOn}</p>
      </div>
      {cancelId === booking.id ? <div className="flex gap-2">
        <Button disabled={change.isPending} onClick={() => change.mutate({ action: "cancelBooking", id: booking.id })}>Confirm cancellation</Button>
        <Button disabled={change.isPending} onClick={() => setCancelId(null)}>Keep booking</Button>
      </div> : <Button size="sm" disabled={change.isPending} onClick={() => setCancelId(booking.id)}>Cancel booking</Button>}
    </div>)}
  </Panel>;
}
