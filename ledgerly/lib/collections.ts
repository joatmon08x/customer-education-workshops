import { daysBetween } from "@/lib/dates";
import { sumCents } from "@/lib/money";
import { amountsVisible } from "@/lib/plans";

export const PAYMENT_METHODS = ["check", "ach", "card_on_file", "cash"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  check: "Check",
  ach: "ACH",
  card_on_file: "Card on file",
  cash: "Cash",
};

export function isPaymentMethod(value: unknown): value is PaymentMethod {
  return typeof value === "string" && (PAYMENT_METHODS as readonly string[]).includes(value);
}

export const NOTE_EDIT_WINDOW_MS = 15 * 60 * 1000;

const DAY_MS = 86_400_000;

export type PaymentLike = { amountCents: number };

export type BookInvoice = {
  id: string;
  number: string;
  status: string;
  issuedOn: Date;
  dueOn: Date;
  totalCents: number;
  plan: string;
  customerId: string;
  payments: PaymentLike[];
  disputes?: { id: string; status: string }[];
};

export type ActivityLike = { occurredOn: Date };

export function outstandingCents(invoice: { totalCents: number; payments: PaymentLike[] }): number {
  return Math.max(0, invoice.totalCents - sumCents(invoice.payments.map((payment) => payment.amountCents)));
}

export function daysPastDue(dueOn: Date, asOf: Date): number {
  return Math.max(0, daysBetween(asOf, dueOn));
}

export function isOpenDispute(status: string): boolean {
  return status === "OPEN" || status === "NEEDS_REVIEW";
}

export function hasOpenDispute(invoice: { disputes?: { status: string }[] }): boolean {
  return (invoice.disputes ?? []).some((dispute) => isOpenDispute(dispute.status));
}

export function overdueInvoices<T extends { status: string }>(invoices: T[]): T[] {
  return invoices.filter((invoice) => invoice.status === "OVERDUE");
}

/** Oldest days past due first; ties break on outstanding balance, then invoice number. */
export function sortOverdueBook<T extends BookInvoice>(invoices: T[], asOf: Date): T[] {
  return overdueInvoices(invoices).sort((a, b) => {
    const byAge = daysPastDue(b.dueOn, asOf) - daysPastDue(a.dueOn, asOf);
    if (byAge !== 0) return byAge;
    const byBalance = outstandingCents(b) - outstandingCents(a);
    if (byBalance !== 0) return byBalance;
    return a.number.localeCompare(b.number);
  });
}

export function mostPastDueInvoice<T extends BookInvoice>(invoices: T[], asOf: Date): T | null {
  return sortOverdueBook(invoices, asOf)[0] ?? null;
}

export function accountRollup<T extends BookInvoice>(invoices: T[], asOf: Date) {
  const overdue = overdueInvoices(invoices);
  return {
    overdueCount: overdue.length,
    overdueCents: sumCents(overdue.map(outstandingCents)),
    oldestDaysPastDue: overdue.length
      ? Math.max(...overdue.map((invoice) => daysPastDue(invoice.dueOn, asOf)))
      : 0,
  };
}

export function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function collectionsKpi<T extends BookInvoice>(invoices: T[], activities: ActivityLike[], asOf: Date) {
  const today = dayKey(asOf);
  const weekStart = dayKey(new Date(asOf.getTime() - 6 * DAY_MS));
  const overdue = overdueInvoices(invoices);
  const keys = activities.map((activity) => dayKey(activity.occurredOn));
  return {
    overdueCents: sumCents(overdue.map(outstandingCents)),
    overdueCount: overdue.length,
    overdueAmountsVisible: overdue.every((invoice) => amountsVisible(invoice.plan)),
    activitiesToday: keys.filter((key) => key === today).length,
    activitiesLast7Days: keys.filter((key) => key >= weekStart && key <= today).length,
  };
}

export function noteEditBlockReason(
  note: { authorName: string; createdAt: Date },
  actorName: string,
  now: Date,
): string | null {
  if (note.authorName !== actorName) return "Only the author can edit this note.";
  if (now.getTime() - note.createdAt.getTime() > NOTE_EDIT_WINDOW_MS) {
    return "Notes can be edited for 15 minutes after they are saved.";
  }
  return null;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isDeliverableEmail(email: string | null | undefined): boolean {
  return typeof email === "string" && EMAIL_PATTERN.test(email.trim());
}

export function nudgeMessage(input: { invoiceNumber: string; balance: string; dueDate: string }): string {
  return `Reminder: invoice ${input.invoiceNumber} has ${input.balance} outstanding. It was due ${input.dueDate}.`;
}
