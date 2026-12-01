import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { circulationApi } from "@/lib/api";
import { SessionContext } from "@/lib/session";
import { CirculationPage } from "./CirculationPage";

afterEach(() => vi.restoreAllMocks());
it("opens the exact notified reservation including a closed hold", async () => {
  const list = vi.spyOn(circulationApi, "listReservations").mockResolvedValue({ page: 1, pageSize: 25, total: 1, rows: [{ id: 71, title: "Matilda", memberName: "Alan", memberNumber: "M101", barcode: "B101", status: "cancelled", expiresAt: null }] });
  render(<QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={["/circulation?view=reservations&hold=71"]}><SessionContext.Provider value={{ session: { userId: 1, username: "admin", displayName: "Admin", role: "administrator", permissions: ["circulation.issue"] }, signOut: async () => {} }}><CirculationPage /></SessionContext.Provider></MemoryRouter></QueryClientProvider>);
  expect(await screen.findByText("Matilda")).toBeInTheDocument();
  expect(list).toHaveBeenCalledWith(1, 71);
  expect(screen.getByText("cancelled")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /Cancel reservation for/ })).not.toBeInTheDocument();
});
