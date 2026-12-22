import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({ completeSetup: vi.fn() }));
const backup = vi.hoisted(() => ({ pickFolder: vi.fn() }));
const staff = vi.hoisted(() => ({ generateRecoveryCode: vi.fn(), create: vi.fn() }));
vi.mock("@/lib/api", async (orig) => ({
  ...(await orig<typeof import("@/lib/api")>()), authApi: api, backupApi: backup, staffApi: staff,
  desktopLibrariesApi: { list: async () => [] },
}));

import { ApiError } from "@/lib/api";
import { SetupWizard, validateStep } from "./SetupWizard";

const FORM = {
  name: "Demo Library", profile: "school" as const, address: "", currency: "INR", applyDefaults: true, fine: "0", backupFolder: "",
  displayName: "Head Librarian", username: "admin", password: "a long passphrase", confirm: "a long passphrase",
};

function renderWizard() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}><SetupWizard /></QueryClientProvider>);
}

// Braces matter: returning the mock from beforeEach would make Vitest call it again as "cleanup".
beforeEach(() => {
  api.completeSetup.mockReset();
  backup.pickFolder.mockReset();
  staff.generateRecoveryCode.mockReset();
  staff.create.mockReset();
});
afterEach(() => { vi.unstubAllGlobals(); });

describe("validateStep", () => {
  it("accepts a complete form on every step", () => {
    for (const step of [0, 1, 2, 3]) expect(validateStep(step, FORM)).toEqual({});
  });

  it("flags each problem on its own field", () => {
    expect(validateStep(0, { ...FORM, name: " ", currency: "RS" })).toEqual({
      name: expect.any(String), currency: expect.any(String),
    });
    expect(validateStep(1, { ...FORM, fine: "1,5" })).toHaveProperty("fine");
    expect(validateStep(2, { ...FORM, backupFolder: "" })).toEqual({});
    const e = validateStep(3, { ...FORM, displayName: "", username: "a b", password: "short", confirm: "other" });
    expect(Object.keys(e).sort()).toEqual(["confirm", "displayName", "password", "username"]);
  });
});

describe("SetupWizard", () => {
  it("sets up a personal library with no fines and skips the loan rules in both directions", async () => {
    api.completeSetup.mockResolvedValue({});
    renderWizard();
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Library name"), "Our books");
    await user.selectOptions(screen.getByLabelText("Type of library"), "private");
    expect(screen.getByRole("option", { name: "Personal library" })).toHaveValue("private");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByRole("heading", { name: "Backups" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("heading", { name: "Your library" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.type(screen.getByLabelText("Your name"), "Anu");
    await user.type(screen.getByLabelText("Username"), "anu");
    await user.type(screen.getByLabelText("Password"), "a long passphrase");
    await user.type(screen.getByLabelText("Repeat password"), "a long passphrase");
    await user.click(screen.getByRole("button", { name: "Create library" }));
    expect(api.completeSetup).toHaveBeenCalledWith(expect.objectContaining({
      library: expect.objectContaining({ profile: "private" }),
      applyProfileDefaults: true,
      finePerDayMinor: 0,
    }));
  });

  it("keeps Other selected and submits its stable profile code", async () => {
    api.completeSetup.mockResolvedValue({});
    renderWizard();
    await userEvent.type(screen.getByLabelText("Library name"), "Community Library");
    await userEvent.selectOptions(screen.getByLabelText("Type of library"), "other");
    expect(screen.getByLabelText("Type of library")).toHaveValue("other");
    expect(screen.getByRole("option", { name: "Other" })).toHaveValue("other");
    expect(screen.getByText("Members and staff.")).toBeInTheDocument();
    for (let step = 0; step < 3; step++) await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    await userEvent.type(screen.getByLabelText("Your name"), "Librarian");
    await userEvent.type(screen.getByLabelText("Username"), "admin");
    await userEvent.type(screen.getByLabelText("Password"), "a long passphrase");
    await userEvent.type(screen.getByLabelText("Repeat password"), "a long passphrase");
    await userEvent.click(screen.getByRole("button", { name: "Create library" }));
    expect(api.completeSetup).toHaveBeenCalledWith(expect.objectContaining({
      library: expect.objectContaining({ name: "Community Library", profile: "other", locale: "en" }),
      applyProfileDefaults: true,
    }));
  });

  it("uses English setup with a previously saved language preference", async () => {
    localStorage.setItem("pusthakam.language", "ml");
    renderWizard();
    expect(screen.queryByRole("combobox", { name: "Language" })).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Library name"), "പൊതുഗ്രന്ഥശാല");
    expect(screen.getByLabelText("Library name")).toHaveValue("പൊതുഗ്രന്ഥശാല");
  });

  it("will not move on without a library name", async () => {
    renderWizard();
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByText("Enter your library's name.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Your library" })).toBeInTheDocument();
  });

  it.each(["college", "school", "public"])("walks through desktop setup and recovery for a %s library", async (profile) => {
    vi.stubGlobal("__TAURI_INTERNALS__", {});
    api.completeSetup.mockResolvedValue({ userId: 1, username: "admin", displayName: "Head Librarian", role: "administrator", permissions: [] });
    staff.generateRecoveryCode.mockResolvedValue("1".repeat(64));
    staff.create.mockResolvedValue(2);
    renderWizard();

    await userEvent.type(screen.getByLabelText("Library name"), "Demo Library");
    await userEvent.selectOptions(screen.getByLabelText("Type of library"), profile);
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));

    const fine = screen.getByLabelText(/Late fine per day/);
    await userEvent.clear(fine);
    await userEvent.type(fine, "2.50");
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    // Backups step: leaving the folder empty keeps backups in the data folder.
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));

    await userEvent.type(screen.getByLabelText("Your name"), "Head Librarian");
    await userEvent.type(screen.getByLabelText("Username"), "admin");
    await userEvent.type(screen.getByLabelText("Password"), "a long passphrase");
    await userEvent.type(screen.getByLabelText("Repeat password"), "a long passphrase");
    await userEvent.click(screen.getByRole("button", { name: "Create library" }));

    expect(api.completeSetup).toHaveBeenCalledTimes(1);
    expect(api.completeSetup.mock.calls[0]?.[0]).toEqual({
      library: { name: "Demo Library", profile, address: null, contact: null, currency: "INR", locale: "en" },
      admin: { username: "admin", displayName: "Head Librarian", password: "a long passphrase" },
      applyProfileDefaults: true,
      finePerDayMinor: 250,
    });
    const recovery = await screen.findByRole("dialog", { name: "Save your administrator recovery code" });
    expect(recovery).toHaveTextContent("1".repeat(64));
    expect(recovery).toHaveTextContent("Username admin");
    expect(staff.generateRecoveryCode).toHaveBeenCalledWith("a long passphrase");
    expect(screen.getByRole("button", { name: "Download recovery code (.txt)" })).toBeInTheDocument();
    if (profile === "school") {
      await userEvent.click(screen.getByRole("button", { name: "Continue without recovery" }));
      expect(screen.getByRole("dialog")).toHaveTextContent("you could lose access");
      await userEvent.click(screen.getByRole("button", { name: "Continue without saving" }));
      await userEvent.click(screen.getByRole("button", { name: "Skip for now" }));
      expect(staff.create).not.toHaveBeenCalled();
    } else {
      await userEvent.click(screen.getByRole("button", { name: "I saved the code" }));
      if (profile === "public") {
        await userEvent.click(screen.getByRole("button", { name: "Add second administrator" }));
        const dialog = screen.getByRole("dialog", { name: "Add staff account" });
        const fields = within(dialog);
        await userEvent.type(fields.getByLabelText("Username", { exact: true }), "backup-admin");
        await userEvent.type(fields.getByLabelText("Display name"), "Backup Librarian");
        await userEvent.type(fields.getByLabelText("New password", { exact: true }), "separate passphrase");
        await userEvent.type(fields.getByLabelText("Confirm new password", { exact: true }), "separate passphrase");
        await userEvent.click(fields.getByRole("button", { name: "Add staff account" }));
        expect(staff.create).toHaveBeenCalledWith({ username: "backup-admin", displayName: "Backup Librarian", role: "administrator", password: "separate passphrase" });
      }
    }
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("asks for the daily backup folder during setup and sends the chosen folder", async () => {
    api.completeSetup.mockResolvedValue({});
    backup.pickFolder.mockResolvedValueOnce(null).mockResolvedValueOnce("E:\\Library Backups");
    renderWizard();
    await userEvent.type(screen.getByLabelText("Library name"), "Demo");
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByRole("heading", { name: "Backups" })).toBeInTheDocument();
    const folder = screen.getByLabelText("Backup folder (optional)");
    // Cancelling the dialog leaves the field as it was; choosing a folder fills it in.
    await userEvent.click(screen.getByRole("button", { name: "Choose folder…" }));
    expect(folder).toHaveValue("");
    await userEvent.click(screen.getByRole("button", { name: "Choose folder…" }));
    expect(folder).toHaveValue("E:\\Library Backups");
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    await userEvent.type(screen.getByLabelText("Your name"), "A B");
    await userEvent.type(screen.getByLabelText("Username"), "admin");
    await userEvent.type(screen.getByLabelText("Password"), "a long passphrase");
    await userEvent.type(screen.getByLabelText("Repeat password"), "a long passphrase");
    await userEvent.click(screen.getByRole("button", { name: "Create library" }));
    expect(api.completeSetup.mock.calls[0]?.[0]).toMatchObject({ backupFolder: "E:\\Library Backups" });
  });

  it("does not send mismatched passwords", async () => {
    renderWizard();
    await userEvent.type(screen.getByLabelText("Library name"), "Demo");
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    await userEvent.type(screen.getByLabelText("Your name"), "A B");
    await userEvent.type(screen.getByLabelText("Username"), "admin");
    await userEvent.type(screen.getByLabelText("Password"), "a long passphrase");
    await userEvent.type(screen.getByLabelText("Repeat password"), "different one!!");
    await userEvent.click(screen.getByRole("button", { name: "Create library" }));
    expect(screen.getByText("The passwords do not match.")).toBeInTheDocument();
    expect(api.completeSetup).not.toHaveBeenCalled();
  });

  it("shows the backend's message if setup fails", async () => {
    api.completeSetup.mockImplementation(async () => {
      throw new ApiError({ code: "CONFLICT", message: "This library has already been set up." });
    });
    renderWizard();
    await userEvent.type(screen.getByLabelText("Library name"), "Demo");
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    await userEvent.type(screen.getByLabelText("Your name"), "A B");
    await userEvent.type(screen.getByLabelText("Username"), "admin");
    await userEvent.type(screen.getByLabelText("Password"), "a long passphrase");
    await userEvent.type(screen.getByLabelText("Repeat password"), "a long passphrase");
    await userEvent.click(screen.getByRole("button", { name: "Create library" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("already been set up");
  });

  it("can go back without losing what was typed", async () => {
    renderWizard();
    await userEvent.type(screen.getByLabelText("Library name"), "Demo");
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    await userEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByLabelText("Library name")).toHaveValue("Demo");
  });
});
