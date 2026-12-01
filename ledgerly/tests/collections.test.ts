import { describe, expect, it } from "vitest";
import {
  accountRollup,
  collectionsKpi,
  daysPastDue,
  isDeliverableEmail,
  isPaymentMethod,
  noteEditBlockReason,
  nudgeMessage,
  outstandingCents,
  sortOverdueBook,
  type BookInvoice,
} from "@/lib/collections";

const AS_OF = new Date("2026-08-23T12:00:00.000Z");

function invoice(overrides: Partial<BookInvoice> & { number: string }): BookInvoice {
  return {
    id: `inv_${overrides.number}`,
    status: "OVERDUE",
    issuedOn: new Date("2026-07-01T12:00:00.000Z"),
    dueOn: new Date("2026-08-09T12:00:00.000Z"),
    totalCents: 24900,
    plan: "SCALE",
    customerId: "cus_test",
    payments: [],
    disputes: [],
    ...overrides,
  };
}

describe("outstandingCents", () => {
  it("is the total less recorded payments, never below zero", () => {
    expect(outstandingCents({ totalCents: 24900, payments: [] })).toBe(24900);
    expect(outstandingCents({ totalCents: 24900, payments: [{ amountCents: 24900 }] })).toBe(0);
    expect(outstandingCents({ totalCents: 9900, payments: [{ amountCents: 10000 }] })).toBe(0);
  });
});

describe("daysPastDue", () => {
  it("counts days from the due date to the demo clock and floors at zero", () => {
    expect(daysPastDue(new Date("2026-08-09T12:00:00.000Z"), AS_OF)).toBe(14);
    expect(daysPastDue(new Date("2026-09-01T12:00:00.000Z"), AS_OF)).toBe(0);
  });
});

describe("sortOverdueBook", () => {
  it("orders oldest days past due first, then balance, and skips non-overdue invoices", () => {
    const rows = sortOverdueBook(
      [
        invoice({ number: "INV-2", dueOn: new Date("2026-08-12T12:00:00.000Z"), totalCents: 9900 }),
        invoice({ number: "INV-1", dueOn: new Date("2026-08-04T12:00:00.000Z") }),
        invoice({ number: "INV-3", status: "OPEN", dueOn: new Date("2026-07-01T12:00:00.000Z") }),
        invoice({ number: "INV-4", dueOn: new Date("2026-08-04T12:00:00.000Z"), totalCents: 9900 }),
      ],
      AS_OF,
    );
    expect(rows.map((row) => row.number)).toEqual(["INV-1", "INV-4", "INV-2"]);
  });
});

describe("accountRollup", () => {
  it("sums overdue balance and reports the oldest days past due", () => {
    const rollup = accountRollup(
      [
        invoice({ number: "INV-1", dueOn: new Date("2026-08-04T12:00:00.000Z") }),
        invoice({ number: "INV-2", dueOn: new Date("2026-08-12T12:00:00.000Z"), totalCents: 9900 }),
        invoice({ number: "INV-3", status: "PAID", payments: [] }),
      ],
      AS_OF,
    );
    expect(rollup).toEqual({ overdueCount: 2, overdueCents: 24900 + 9900, oldestDaysPastDue: 19 });
  });

  it("returns zeros when nothing is overdue", () => {
    expect(accountRollup([invoice({ number: "INV-9", status: "OPEN" })], AS_OF)).toEqual({
      overdueCount: 0,
      overdueCents: 0,
      oldestDaysPastDue: 0,
    });
  });
});

describe("collectionsKpi", () => {
  const activity = (day: string) => ({ occurredOn: new Date(`${day}T12:00:00.000Z`) });

  it("counts activities on the demo day and in the seven days ending that day", () => {
    const kpi = collectionsKpi(
      [invoice({ number: "INV-1" }), invoice({ number: "INV-2", totalCents: 9900 })],
      [activity("2026-08-23"), activity("2026-08-17"), activity("2026-08-16"), activity("2026-08-24")],
      AS_OF,
    );
    expect(kpi.overdueCount).toBe(2);
    expect(kpi.overdueCents).toBe(24900 + 9900);
    expect(kpi.activitiesToday).toBe(1);
    expect(kpi.activitiesLast7Days).toBe(2);
  });

  it("is zero for an empty book", () => {
    expect(collectionsKpi([], [], AS_OF)).toMatchObject({
      overdueCents: 0,
      overdueCount: 0,
      overdueAmountsVisible: true,
      activitiesToday: 0,
      activitiesLast7Days: 0,
    });
  });

  it("hides the overdue amount when any overdue invoice is on a non-catalog plan", () => {
    const kpi = collectionsKpi([invoice({ number: "INV-1", plan: "FREE" })], [], AS_OF);
    expect(kpi.overdueAmountsVisible).toBe(false);
  });
});

describe("noteEditBlockReason", () => {
  const note = { authorName: "Avery Quinn", createdAt: new Date("2026-08-23T12:00:00.000Z") };

  it("allows the author inside the 15-minute window", () => {
    expect(noteEditBlockReason(note, "Avery Quinn", new Date("2026-08-23T12:15:00.000Z"))).toBeNull();
  });

  it("blocks edits after 15 minutes", () => {
    expect(noteEditBlockReason(note, "Avery Quinn", new Date("2026-08-23T12:15:01.000Z"))).toMatch(/15 minutes/);
  });

  it("blocks anyone other than the author", () => {
    expect(noteEditBlockReason(note, "Jordan Hale", new Date("2026-08-23T12:01:00.000Z"))).toMatch(/author/);
  });
});

describe("isDeliverableEmail", () => {
  it("accepts an address and rejects missing or malformed values", () => {
    expect(isDeliverableEmail("accounts@cobaltgoods.example")).toBe(true);
    expect(isDeliverableEmail("")).toBe(false);
    expect(isDeliverableEmail(null)).toBe(false);
    expect(isDeliverableEmail("not-an-email")).toBe(false);
  });
});

describe("payment methods and nudge copy", () => {
  it("allows only the four catalog payment methods", () => {
    expect(["check", "ach", "card_on_file", "cash"].every(isPaymentMethod)).toBe(true);
    expect(isPaymentMethod("wire")).toBe(false);
    expect(isPaymentMethod(undefined)).toBe(false);
  });

  it("names the invoice, balance, and due date in the fixed template", () => {
    expect(
      nudgeMessage({ invoiceNumber: "INV-1043", balance: "$249.00", dueDate: "Aug 9, 2026" }),
    ).toBe("Reminder: invoice INV-1043 has $249.00 outstanding. It was due Aug 9, 2026.");
  });
});
