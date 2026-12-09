import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { personalSyncApi } from "@/lib/api";
import { PersonalSyncPanel } from "./PersonalSyncPanel";

it("connects to the configured HTTPS host and clears the entered password", async () => {
  const status = vi.spyOn(personalSyncApi, "status").mockResolvedValue({
    mode: "unlinked", hostOrigin: null, pendingBooks: 0,
  });
  const connect = vi.spyOn(personalSyncApi, "connect").mockImplementation(async () => {
    status.mockResolvedValue({ mode: "replica", hostOrigin: "https://books.example", pendingBooks: 0 });
    return { updatedThrough: 2, pendingBooks: 0, moreChanges: false };
  });
  const sync = vi.spyOn(personalSyncApi, "syncNow").mockResolvedValue({
    updatedThrough: 3, pendingBooks: 1, moreChanges: false,
  });
  try {
    render(<QueryClientProvider client={new QueryClient()}><PersonalSyncPanel /></QueryClientProvider>);
    const user = userEvent.setup();
    fireEvent.input(await screen.findByLabelText("Host HTTPS address"), { target: { value: "https://books.example" } });
    fireEvent.input(screen.getByLabelText("Device name"), { target: { value: "Laptop" } });
    fireEvent.input(screen.getByLabelText("Host username"), { target: { value: "admin" } });
    fireEvent.input(screen.getByLabelText("Host password"), { target: { value: "a test passphrase" } });
    await user.click(screen.getByRole("button", { name: "Connect and sync" }));
    expect(await screen.findByText("New books are up to date.")).toBeInTheDocument();
    expect(connect).toHaveBeenCalledWith({
      host: "https://books.example", deviceName: "Laptop", username: "admin", password: "a test passphrase",
    });
    expect(screen.getByLabelText("Host password")).toHaveValue("");
    expect(screen.queryByLabelText("Host HTTPS address")).not.toBeInTheDocument();
    fireEvent.input(screen.getByLabelText("Host password"), { target: { value: "a test passphrase" } });
    await user.click(screen.getByRole("button", { name: "Sync now" }));
    expect(await screen.findByText("Some changes are still waiting. Run sync again to continue.")).toBeInTheDocument();
    expect(sync).toHaveBeenCalledWith({ username: "admin", password: "a test passphrase" });
  } finally {
    vi.restoreAllMocks();
  }
});
