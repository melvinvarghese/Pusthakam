import { onlineManager } from "@tanstack/react-query";
import { invoke } from "@tauri-apps/api/core";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import App from "./App";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));

afterEach(() => {
  cleanup();
  onlineManager.setOnline(true);
  vi.unstubAllGlobals();
  vi.mocked(invoke).mockReset();
});

it.each([true, false])("signs in through desktop IPC while disconnected (offline at launch: %s)", async (offlineAtLaunch) => {
  vi.stubGlobal("__TAURI_INTERNALS__", {});
  onlineManager.setOnline(!offlineAtLaunch);
  vi.mocked(invoke).mockImplementation(async (command) => {
    if (command === "setup_status") return { configured: true, profiles: [] };
    if (command === "current_session") return null;
    if (command === "login") {
      return { userId: 1, username: "clerk", displayName: "Test Staff", role: "circulation", permissions: [] };
    }
    return null;
  });

  render(<App />);
  const username = await screen.findByLabelText("Username");
  onlineManager.setOnline(false);
  await userEvent.type(username, "clerk");
  await userEvent.type(screen.getByLabelText("Password"), "a long passphrase");
  await userEvent.click(screen.getByRole("button", { name: "Sign in" }));

  expect(invoke).toHaveBeenCalledWith("login", { username: "clerk", password: "a long passphrase" });
  expect(await screen.findByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
});
