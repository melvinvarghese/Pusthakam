import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { appApi } from "@/lib/api";
import { HoldNotifications } from "./HoldNotifications";

afterEach(() => vi.restoreAllMocks());
it("shows member and book details, links to the selected hold and acknowledges only on request", async () => {
  const row = { reservationId: 71, title: "Matilda", memberName: "Alan James", memberNumber: "M101", createdAt: "2026-12-01T03:00:00Z", status: "ready" };
  vi.spyOn(appApi, "holdNotifications").mockResolvedValueOnce([row]).mockResolvedValue([]);
  const read = vi.spyOn(appApi, "readHoldNotification").mockResolvedValue(undefined);
  render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><HoldNotifications userId={1} /></MemoryRouter></QueryClientProvider>);
  expect(await screen.findByText("Alan James (M101)")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Matilda" })).toHaveAttribute("href", "/circulation?view=reservations&hold=71");
  expect(read).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Mark as read" }));
  await waitFor(() => expect(read).toHaveBeenCalledWith(71, expect.anything()));
  expect(await screen.findByText("No unread OPAC holds.")).toBeInTheDocument();
});
