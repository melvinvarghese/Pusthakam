import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Panel, PanelHeader } from "@/components/ui/Panel";
import { personalLibraryApi, toApiError } from "@/lib/api";

export function PersonalReminders() {
  const reminders = useQuery({
    queryKey: ["circulation", "personal-reminders"],
    queryFn: personalLibraryApi.loanReminders,
    retry: false,
    refetchInterval: 60_000,
  });
  if (reminders.isError) return <p role="alert" className="text-danger">{toApiError(reminders.error).message}</p>;
  if (!reminders.data?.length) return null;
  return <Panel aria-labelledby="personal-reminders">
    <PanelHeader id="personal-reminders" title="Return reminders"
      aside={<Link to="/circulation?view=return" className="text-primary underline">Borrowed books</Link>} />
    <ul className="divide-y divide-line">
      {reminders.data.map((loan) => <li key={loan.copyId} className="flex flex-wrap justify-between gap-2 px-4 py-2">
        <div>
          <Link to={`/catalogue/${loan.recordId}`} className="font-medium underline">{loan.title}</Link>
          <span className="ml-2 text-sm text-muted">Lent to {loan.borrower}</span>
        </div>
        <span className={loan.overdue ? "text-danger" : "text-muted"}>{loan.overdue ? "Overdue" : "Due"} {loan.dueOn}</span>
      </li>)}
    </ul>
  </Panel>;
}
