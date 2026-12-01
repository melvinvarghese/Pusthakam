import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { invoke } from "@tauri-apps/api/core";
import { afterEach, expect, it, vi } from "vitest";
import { OnlineCoversPanel } from "./OnlineCoversPanel";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));
afterEach(() => { vi.unstubAllGlobals(); vi.mocked(invoke).mockReset(); });

function mount(canEdit = true) {
  vi.stubGlobal("__TAURI_INTERNALS__", {});
  render(<QueryClientProvider client={new QueryClient()}><OnlineCoversPanel canEdit={canEdit} /></QueryClientProvider>);
}

it("defaults on and saves off/on as a shared library preference", async () => {
  vi.mocked(invoke).mockResolvedValue(null);
  mount();
  const checkbox = await screen.findByRole("checkbox", { name: "Look up book covers online using ISBN" });
  await waitFor(() => expect(checkbox).toBeEnabled());
  expect(checkbox).toBeChecked();
  await userEvent.click(checkbox);
  await waitFor(() => expect(checkbox).not.toBeChecked());
  expect(invoke).toHaveBeenCalledWith("set_setting", { key: "covers.online_enabled", value: "false" });
  await userEvent.click(checkbox);
  await waitFor(() => expect(checkbox).toBeChecked());
  expect(invoke).toHaveBeenCalledWith("set_setting", { key: "covers.online_enabled", value: "true" });
});

it("is read-only without settings permission", async () => {
  vi.mocked(invoke).mockResolvedValue("true");
  mount(false);
  const checkbox = await screen.findByRole("checkbox");
  await waitFor(() => expect(checkbox).toBeChecked());
  expect(checkbox).toBeDisabled();
});

it("retains the saved state when updating the preference fails", async () => {
  vi.mocked(invoke).mockImplementation(async command => {
    if (command === "get_setting") return "true";
    throw new Error("Could not save");
  });
  mount();
  const checkbox = screen.getByRole("checkbox");
  await waitFor(() => expect(checkbox).toBeEnabled());
  await userEvent.click(checkbox);
  await screen.findByRole("alert");
  expect(checkbox).toBeChecked();
});
