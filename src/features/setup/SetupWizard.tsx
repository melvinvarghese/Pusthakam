import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BrandMark } from "@/components/BrandMark";
import { Button } from "@/components/ui/Button";
import { CheckField, SelectField, TextField } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { DesktopLibraryPicker } from "@/features/auth/DesktopLibraryPicker";
import { RecoveryCodeDetails } from "@/features/staff/RecoveryCodeDialog";
import { StaffDialog } from "@/features/staff/StaffPage";
import { ApiError, authApi, backupApi, isDesktop, staffApi } from "@/lib/api";
import { staffHttpConfig } from "@/lib/api/staffHttp";
import type { ProfileCode, Session, SetupInput } from "@/lib/api/types";
import { parseMinor } from "@/lib/money";
import { useTranslation } from "@/lib/translations";
import { cn } from "@/lib/utils";

const PROFILES: { code: ProfileCode; label: string; hint: string }[] = [
  { code: "school", label: "School library", hint: "Students, teachers and staff." },
  { code: "college", label: "College library", hint: "Students, faculty and staff." },
  { code: "university", label: "University library", hint: "Undergraduates, postgraduates, researchers and faculty." },
  { code: "public", label: "Public library", hint: "Adults and children." },
  { code: "special", label: "Special library", hint: "A company, hospital, museum or similar organisation." },
  { code: "research", label: "Research library", hint: "Researchers and staff." },
  { code: "institutional", label: "Institutional library", hint: "Staff and guests of an institution." },
  { code: "private", label: "Personal library", hint: "For your own books or a collection you share with family and friends." },
  { code: "other", label: "Other", hint: "Members and staff." },
];

const STEPS = ["Your library", "Loan rules", "Backups", "Administrator"] as const;
const ADMIN_STEP = STEPS.indexOf("Administrator");

interface Form {
  name: string;
  profile: ProfileCode;
  address: string;
  currency: string;
  applyDefaults: boolean;
  fine: string;
  backupFolder: string;
  displayName: string;
  username: string;
  password: string;
  confirm: string;
}

const INITIAL: Form = {
  name: "", profile: "school", address: "", currency: "INR", applyDefaults: true, fine: "0", backupFolder: "",
  displayName: "", username: "", password: "", confirm: "",
};

/** Returns an error message per field for one step, or an empty object when the step is complete. */
export function validateStep(step: number, f: Form): Partial<Record<keyof Form, string>> {
  const e: Partial<Record<keyof Form, string>> = {};
  if (step === 0) {
    if (!f.name.trim()) e.name = "Enter your library's name.";
    if (!/^[A-Za-z]{3}$/.test(f.currency.trim())) e.currency = "Use a 3-letter currency code, such as INR or USD.";
  } else if (step === 1) {
    if (parseMinor(f.fine) === null) e.fine = "Enter an amount such as 0, 1 or 2.50.";
  } else if (step === ADMIN_STEP) {
    // The backup folder step has nothing to check here: Pusthakam checks the folder itself
    // when the library is created, and an empty folder means the data folder.
    if (!f.displayName.trim()) e.displayName = "Enter your name.";
    if (!/^[A-Za-z0-9._-]{3,40}$/.test(f.username.trim())) {
      e.username = "3 to 40 characters: letters, digits, '.', '_' or '-'.";
    }
    if (f.password.length < 10) e.password = "Use at least 10 characters.";
    if (f.confirm !== f.password) e.confirm = "The passwords do not match.";
  }
  return e;
}

export function SetupWizard() {
  const { t } = useTranslation();
  const translatedError = (text?: string) => text ? t(text) : undefined;
  const qc = useQueryClient();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Form>(INITIAL);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [created, setCreated] = useState<{ session: Session; code: string; offerSecondAdmin: boolean }>();
  const [recoveryStep, setRecoveryStep] = useState<"save" | "skip" | "second-admin" | "add-admin">("save");
  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));
  const personal = form.profile === "private";

  const finish = async (session: Session) => {
    setCreated(undefined);
    qc.setQueryData(["session"], session);
    await qc.invalidateQueries({ queryKey: ["setup-status"] });
  };
  const create = useMutation({
    gcTime: 0,
    mutationFn: async () => {
      const input: SetupInput = {
        library: {
          name: form.name, profile: form.profile, address: form.address || null, contact: null,
          currency: form.currency, locale: "en",
        },
        admin: { username: form.username, displayName: form.displayName, password: form.password },
        applyProfileDefaults: personal || form.applyDefaults,
        finePerDayMinor: personal ? 0 : (parseMinor(form.fine) ?? 0),
        ...(form.backupFolder.trim() ? { backupFolder: form.backupFolder.trim() } : {}),
      };
      const session = await authApi.completeSetup(input);
      if (!isDesktop()) return { session };
      const offerSecondAdmin = input.library.profile === "school" || input.library.profile === "public";
      try {
        const code = await staffApi.generateRecoveryCode(input.admin.password);
        return { session, code, offerSecondAdmin };
      } catch {
        // Setup has already committed. Let the administrator create a code from Staff & Permissions.
        return { session, code: "", offerSecondAdmin };
      }
    },
    onSuccess: async ({ session, code, offerSecondAdmin }) => {
      setForm((value) => ({ ...value, password: "", confirm: "" }));
      if (code === undefined) await finish(session);
      else setCreated({ session, code, offerSecondAdmin });
    },
  });
  const finishRecovery = () => {
    if (!created) return;
    create.reset();
    if (created.offerSecondAdmin) {
      setCreated({ ...created, code: "" });
      setRecoveryStep("second-admin");
    } else {
      void finish(created.session);
    }
  };
  // The folder dialog opens on the computer running Pusthakam, so a browser gets no Browse button.
  const canBrowse = staffHttpConfig() === null;
  const browse = useMutation({
    mutationFn: backupApi.pickFolder,
    onSuccess: (folder) => { if (folder) set("backupFolder", folder); },
  });

  const next = (e: FormEvent) => {
    e.preventDefault();
    const found = validateStep(step, form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    if (step < STEPS.length - 1) setStep(personal && step === 0 ? 2 : step + 1);
    else if (!create.isPending && !created) create.mutate();
  };

  const profile = PROFILES.find((p) => p.code === form.profile);

  return (
    <div className="grid min-h-dvh grid-cols-[280px_minmax(0,1fr)]">
      <aside className="flex flex-col gap-8 bg-ink p-6 text-rail-text">
        <div className="flex items-center gap-3 text-white">
          <BrandMark />
          <div className="text-[15px] font-bold">Pusthakam</div>
        </div>
        <div>
          <h1 className="text-xl font-bold leading-7 text-white">{t("Set up your library")}</h1>
          <p className="mt-1 text-rail-mute">{t("This takes about two minutes. You can change everything later.")}</p>
        </div>
        <ol className="space-y-1" aria-label={t("Setup steps")}>
          {STEPS.map((label, i) => personal && i === 1 ? null : (
            <li
              key={label}
              aria-current={i === step ? "step" : undefined}
              className={cn("rounded-md px-3 py-1.5", i === step ? "bg-ink-2 font-semibold text-white" : "text-rail-mute")}
            >
              {i + (personal && i > 1 ? 0 : 1)}. {t(label)}
            </li>
          ))}
        </ol>
      </aside>

      <main className="flex items-start justify-center overflow-auto bg-bg p-10">
        <form onSubmit={next} className="w-[min(32rem,100%)] space-y-5" noValidate>
          <h2 className="text-lg font-bold leading-7 tracking-tight">{t(STEPS[step] ?? STEPS[0])}</h2>

          {step === 0 && (
            <>
              <TextField label={t("Library name")} value={form.name} onChange={(e) => set("name", e.target.value)} error={translatedError(errors.name)} autoFocus />
              <SelectField
                label={t("Type of library")}
                value={form.profile}
                onChange={(e) => set("profile", e.target.value as ProfileCode)}
                hint={profile ? t(profile.hint) : undefined}
              >
                {PROFILES.map((p) => <option key={p.code} value={p.code}>{t(p.label)}</option>)}
              </SelectField>
              <TextField label={t("Address (optional)")} value={form.address} onChange={(e) => set("address", e.target.value)} />
              <TextField
                label={t("Currency")}
                value={form.currency}
                onChange={(e) => set("currency", e.target.value.toUpperCase())}
                error={translatedError(errors.currency)}
                hint={t(personal ? "Used for book prices." : "Used for fines and purchase prices.")}
                maxLength={3}
                className="w-28"
              />
            </>
          )}

          {step === 1 && (
            <>
              <CheckField
                label={t("Start with typical member categories and loan rules")}
                hint={`Creates the usual categories, collections and loan periods for a ${profile?.label.toLowerCase()}. You can edit all of it in Library Settings.`}
                checked={form.applyDefaults}
                onChange={(e) => set("applyDefaults", e.target.checked)}
              />
              <TextField
                label={`Late fine per day (${form.currency || t("Currency")})`}
                value={form.fine}
                onChange={(e) => set("fine", e.target.value)}
                error={translatedError(errors.fine)}
                hint={t("Enter 0 if you do not charge fines. This applies to every starting loan rule.")}
                inputMode="decimal"
                className="w-32"
              />
            </>
          )}

          {step === 2 && (
            <>
              <p className="text-muted">{t("Pusthakam backs up your library the first time it opens each day and keeps the last 7 days.")}</p>
              <p className="text-muted">{t("Choose a folder on a different drive or a USB drive. If this computer's disk fails, your backups are still safe there.")}</p>
              <TextField
                label={t("Backup folder (optional)")}
                value={form.backupFolder}
                onChange={(e) => set("backupFolder", e.target.value)}
                hint={t("Leave empty to keep backups in Pusthakam's own data folder. You can change this later under Database Backups.")}
                placeholder="E:\Pusthakam Backups"
                spellCheck={false}
              />
              {canBrowse && (
                <Button variant="secondary" disabled={browse.isPending} onClick={() => browse.mutate()}>
                  {t(browse.isPending ? "Choosing folder." : "Choose folder…")}
                </Button>
              )}
              {browse.isError && (
                <p role="alert" className="text-xs text-danger">
                  {browse.error instanceof ApiError ? browse.error.message : t("The folder dialog could not open. Type the folder path instead.")}
                </p>
              )}
            </>
          )}

          {step === ADMIN_STEP && (
            <>
              <p className="text-muted">{t("You will use this account to sign in. It has full access to everything.")}</p>
              <p className="text-sm text-muted">Save your username and password somewhere private, such as your password manager.</p>
              <TextField label={t("Your name")} value={form.displayName} onChange={(e) => set("displayName", e.target.value)} error={translatedError(errors.displayName)} autoFocus />
              <TextField label={t("Username")} value={form.username} onChange={(e) => set("username", e.target.value)} error={translatedError(errors.username)} autoComplete="username" />
              <TextField
                label={t("Password")}
                type="password"
                value={form.password}
                onChange={(e) => set("password", e.target.value)}
                error={translatedError(errors.password)}
                hint={t("At least 10 characters. A short phrase you can remember works well.")}
                autoComplete="new-password"
              />
              <TextField label={t("Repeat password")} type="password" value={form.confirm} onChange={(e) => set("confirm", e.target.value)} error={translatedError(errors.confirm)} autoComplete="new-password" />
            </>
          )}

          {create.isError && (
            <p role="alert" className="text-xs text-danger">
              {create.error instanceof ApiError ? create.error.message : t("Setup could not be completed.")}
            </p>
          )}

          <div className="flex justify-between pt-2">
            {step === 0 && isDesktop() ? <div><DesktopLibraryPicker setup /></div> : <Button variant="secondary" size="lg" disabled={step === 0 || create.isPending} onClick={() => { setErrors({}); setStep(personal && step === 2 ? 0 : step - 1); }}>
              {t("Back")}
            </Button>}
            <Button type="submit" variant="primary" size="lg" disabled={create.isPending}>
              {t(step < STEPS.length - 1 ? "Continue" : create.isPending ? "Creating." : "Create library")}
            </Button>
          </div>
        </form>
      </main>
      {created && recoveryStep === "save" && (
        <Modal title="Save your administrator recovery code" onClose={() => undefined}>
          {created.code
            ? <RecoveryCodeDetails code={created.code} username={created.session.username} />
            : <p role="alert">Your library is ready. A recovery code could not be generated during setup. Create one in Staff &amp; Permissions before signing out.</p>}
          <div className="flex flex-wrap justify-end gap-2">
            {created.code ? <>
              <Button onClick={() => setRecoveryStep("skip")}>Continue without recovery</Button>
              <Button variant="primary" onClick={finishRecovery}>I saved the code</Button>
            </> : <Button variant="primary" onClick={finishRecovery}>Continue setup</Button>}
          </div>
        </Modal>
      )}
      {created && recoveryStep === "skip" && (
        <Modal title="Continue without saving recovery?" onClose={() => setRecoveryStep("save")}>
          <p className="text-sm">If you lose your password and this code, another administrator would need to reset your password. If you are the only administrator, you could lose access to this library.</p>
          <div className="flex flex-wrap justify-end gap-2">
            <Button onClick={finishRecovery}>Continue without saving</Button>
            <Button variant="primary" onClick={() => setRecoveryStep("save")}>Back to recovery code</Button>
          </div>
        </Modal>
      )}
      {created && recoveryStep === "second-admin" && (
        <Modal title="Add a second administrator?" onClose={() => undefined}>
          <p className="text-sm">A second administrator can help recover access if you lose your credentials. Only give this role to someone you trust with full access to the library.</p>
          <div className="flex flex-wrap justify-end gap-2">
            <Button onClick={() => void finish(created.session)}>Skip for now</Button>
            <Button variant="primary" onClick={() => setRecoveryStep("add-admin")}>Add second administrator</Button>
          </div>
        </Modal>
      )}
      {created && recoveryStep === "add-admin" && (
        <StaffDialog selection={{ kind: "create" }}
          roles={[{ code: "administrator", name: "Administrator" }]}
          onClose={() => setRecoveryStep("second-admin")}
          onSaved={() => finish(created.session)} />
      )}
    </div>
  );
}
