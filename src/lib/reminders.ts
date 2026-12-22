import type { OverdueLoan } from "@/lib/api/types";

export function buildOverdueReminderMessage(loan: OverdueLoan, libraryName?: string): string {
  const lib = libraryName?.trim() || "the library";
  const days = loan.daysOverdue === 1 ? "1 day" : `${loan.daysOverdue} days`;
  return `Hello ${loan.memberName}, this is a reminder from ${lib} that "${loan.title}" (Copy ${loan.barcode}) was due on ${loan.dueOn} (${days} overdue). Please return or renew it when you visit next. Thank you!`;
}

export function buildGroupedOverdueNotice(loans: [OverdueLoan, ...OverdueLoan[]], libraryName?: string): string {
  if (loans.length === 1) return buildOverdueReminderMessage(loans[0], libraryName);
  const lib = libraryName?.trim() || "the library";
  const items = loans.map((loan) => `• "${loan.title}" (Copy ${loan.barcode}), due ${loan.dueOn}`).join("\n");
  return `Hello ${loans[0].memberName}, this is a reminder from ${lib} about your overdue loans:\n\n${items}\n\nPlease return or renew them when you visit next. Thank you!`;
}

export function buildMailtoUrl(loan: OverdueLoan, libraryName?: string, message?: string): string | null {
  const email = loan.memberEmail?.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  const subject = encodeURIComponent(message ? "Library overdue reminder" : `Library overdue reminder: ${loan.title}`);
  const body = encodeURIComponent(message ?? buildOverdueReminderMessage(loan, libraryName));
  return `mailto:${email}?subject=${subject}&body=${body}`;
}

export function buildWhatsAppUrl(loan: OverdueLoan, libraryName?: string, message?: string): string | null {
  const digits = (loan.memberPhone ?? "").replace(/\D/g, "");
  if (digits.length < 7) return null;
  const text = encodeURIComponent(message ?? buildOverdueReminderMessage(loan, libraryName));
  return `https://wa.me/${digits}?text=${text}`;
}
