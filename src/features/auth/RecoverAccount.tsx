import { useTranslation } from "@/lib/translations";
import { useState, type FormEvent } from "react";
import { AuthLayout } from "./AuthLayout";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { isDesktop, staffApi, toApiError } from "@/lib/api";

export function RecoverAccount({ onCancel, onRecovered }: { onCancel: () => void; onRecovered: (username: string) => void }) {
  const { t } = useTranslation();
  const desktop = isDesktop();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password") ?? "");
    if (password !== data.get("confirmPassword")) {
      setError("The new passwords do not match.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const code = String(data.get("code") ?? "");
      let username = String(data.get("username") ?? "").trim();
      if (desktop) username = await staffApi.recoverWithCode(code, password);
      else await staffApi.recover(username, code, password);
      onRecovered(username);
    } catch (error) {
      setError(toApiError(error).message);
    } finally {
      setSaving(false);
    }
  }
  return (
    <AuthLayout>
      <form onSubmit={(event) => void submit(event)} className="w-[min(24rem,100%)] space-y-4 rounded-lg border border-line bg-surface p-6 text-fg">
        <h1 className="text-xl font-bold">{t("Recover administrator account")}</h1>
        <p className="text-sm text-muted">
          {t("Use the recovery code you saved for this library. The code works once.")}
        </p>
        <fieldset disabled={saving} className="space-y-3">
          {!desktop && <TextField label={t("Administrator username")} name="username" autoComplete="username" required autoFocus />}
          <TextField label={t("Recovery code")} name="code" type="password" autoComplete="off" required maxLength={64} autoFocus={desktop} />
          <TextField label={t("New password")} name="password" type="password" autoComplete="new-password" required maxLength={200} />
          <TextField label={t("Confirm new password")} name="confirmPassword" type="password" autoComplete="new-password" required maxLength={200} />
        </fieldset>
        {error && <p role="alert" className="text-sm text-danger">{t(error)}</p>}
        <p className="text-sm text-muted">{t("If you no longer have the code, check your password manager or ask another administrator for help.")}</p>
        <div className="flex flex-wrap justify-end gap-2">
          <Button disabled={saving} onClick={onCancel}>{t("Back to sign in")}</Button>
          <Button type="submit" variant="primary" disabled={saving}>{t(saving ? "Resetting…" : "Reset password")}</Button>
        </div>
      </form>
    </AuthLayout>
  );
}
