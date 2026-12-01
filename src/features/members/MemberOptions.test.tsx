import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { membersApi } from "@/lib/api";
import type { Member } from "@/lib/api/types";
import { MemberCard } from "./MemberCard";
import { MemberProfileDialog } from "./MemberProfileDialog";

const member = { id: 1, name: "Alan James", memberNumber: "M101", categoryId: 1, categoryName: "Member", expiresOn: "2027-01-01", email: null, phone: null } as Member;
afterEach(() => vi.restoreAllMocks());
function wrap(child: React.ReactNode) {
  return render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{child}</QueryClientProvider>);
}

it("can omit a saved photo from the printed card without removing it", async () => {
  vi.spyOn(membersApi, "getPhoto").mockResolvedValue("cGhvdG8=");
  const save = vi.spyOn(membersApi, "setPhoto");
  const print = vi.spyOn(window, "print").mockImplementation(() => {});
  const view = wrap(<MemberCard member={member} libraryName="Library" onClose={() => {}} />);
  const checkbox = await screen.findByRole("checkbox", { name: "Include photo" });
  expect(view.container.querySelector(".print-area img")).not.toBeNull();
  fireEvent.click(checkbox);
  expect(view.container.querySelector(".print-area img")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Print card" }));
  expect(print).toHaveBeenCalledOnce();
  expect(save).not.toHaveBeenCalled();
  fireEvent.click(checkbox);
  expect(view.container.querySelector(".print-area img")).not.toBeNull();
});

it("prints members without a photo", async () => {
  vi.spyOn(membersApi, "getPhoto").mockResolvedValue(null);
  wrap(<MemberCard member={member} libraryName="Library" onClose={() => {}} />);
  await waitFor(() => expect(screen.getByRole("button", { name: "Print card" })).toBeEnabled());
  expect(screen.queryByRole("checkbox", { name: "Include photo" })).not.toBeInTheDocument();
});

it("only renews membership after confirming a selected date and preserves cancellation", async () => {
  vi.spyOn(membersApi, "getPhoto").mockResolvedValue(null);
  vi.spyOn(membersApi, "summary").mockResolvedValue({ activeLoans: 0, overdueLoans: 0, totalLoans: 0, activeHolds: 0, maxLoansLimit: 5, membershipDays: 365, eligibleToBorrow: true, unpaidFines: [] });
  const renew = vi.spyOn(membersApi, "renew").mockResolvedValue("2028-06-30");
  wrap(<MemberProfileDialog member={member} canEdit hasLibrary onClose={() => {}} onLoans={() => {}} onFines={() => {}} onCard={() => {}} onEdit={() => {}} />);
  fireEvent.click(screen.getByRole("button", { name: "Renew Membership" }));
  const input = screen.getByLabelText("New membership end date");
  expect(input).toHaveAttribute("type", "date");
  fireEvent.change(input, { target: { value: "2028-06-30" } });
  fireEvent.click(screen.getByRole("button", { name: "Cancel renewal" }));
  expect(renew).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Renew Membership" }));
  fireEvent.change(screen.getByLabelText("New membership end date"), { target: { value: "2028-06-30" } });
  fireEvent.click(screen.getByRole("button", { name: "Confirm renewal" }));
  await waitFor(() => expect(renew).toHaveBeenCalledWith(1, "2028-06-30"));
  expect(await screen.findByRole("status")).toHaveTextContent("2028-06-30");
});
