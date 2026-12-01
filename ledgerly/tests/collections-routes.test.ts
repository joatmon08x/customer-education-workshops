import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { POST as recordPayment } from "@/app/api/invoices/[id]/payments/route";
import { POST as sendNudge } from "@/app/api/invoices/[id]/nudge/route";
import { POST as addNote } from "@/app/api/customers/[id]/notes/route";
import { PATCH as editNote } from "@/app/api/notes/[id]/route";
import { prisma } from "@/lib/prisma";
import { DEMO_AS_OF } from "@/lib/clock";

const CUSTOMER_ID = "cus_ccc_route_test";
const BAD_EMAIL_CUSTOMER_ID = "cus_ccc_route_test_bad_email";
const OTHER_CUSTOMER_ID = "cus_ccc_route_test_other";
const INVOICE_ID = "inv_ccc_route_test";
const NUDGE_INVOICE_ID = "inv_ccc_route_test_nudge";
const BAD_EMAIL_INVOICE_ID = "inv_ccc_route_test_bad_email";
const OTHER_INVOICE_ID = "inv_ccc_route_test_other";
const CUSTOMER_IDS = [CUSTOMER_ID, BAD_EMAIL_CUSTOMER_ID, OTHER_CUSTOMER_ID];

function json(body: unknown) {
  return new Request("http://localhost/test", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

const withId = (id: string) => ({ params: Promise.resolve({ id }) });

async function cleanup() {
  await prisma.activity.deleteMany({ where: { customerId: { in: CUSTOMER_IDS } } });
  await prisma.payment.deleteMany({
    where: { invoiceId: { in: [INVOICE_ID, NUDGE_INVOICE_ID, BAD_EMAIL_INVOICE_ID, OTHER_INVOICE_ID] } },
  });
  await prisma.collectionNote.deleteMany({ where: { customerId: { in: CUSTOMER_IDS } } });
  await prisma.invoice.deleteMany({
    where: { id: { in: [INVOICE_ID, NUDGE_INVOICE_ID, BAD_EMAIL_INVOICE_ID, OTHER_INVOICE_ID] } },
  });
  await prisma.customer.deleteMany({ where: { id: { in: CUSTOMER_IDS } } });
}

async function seedInvoice(id: string, customerId: string, number: string, status = "OVERDUE") {
  await prisma.invoice.create({
    data: {
      id,
      number,
      workspaceId: "ws_fieldnote",
      customerId,
      plan: "SCALE",
      status,
      issuedOn: new Date("2026-07-01T12:00:00.000Z"),
      dueOn: new Date("2026-08-09T12:00:00.000Z"),
      subtotalCents: 24900,
      taxCents: 0,
      totalCents: 24900,
    },
  });
}

beforeAll(async () => {
  await cleanup();
  await prisma.customer.createMany({
    data: [
      {
        id: CUSTOMER_ID,
        workspaceId: "ws_fieldnote",
        name: "Route Test Co",
        contactName: "Test Contact",
        email: "billing@routetest.example",
        plan: "SCALE",
      },
      {
        id: BAD_EMAIL_CUSTOMER_ID,
        workspaceId: "ws_fieldnote",
        name: "Route Test Bad Email",
        contactName: "Test Contact",
        email: "not-an-email",
        plan: "SCALE",
      },
      {
        id: OTHER_CUSTOMER_ID,
        workspaceId: "ws_fieldnote",
        name: "Route Test Other",
        contactName: "Other Contact",
        email: "other@routetest.example",
        plan: "GROWTH",
      },
    ],
  });
  await seedInvoice(INVOICE_ID, CUSTOMER_ID, "INV-CCC-ROUTE-1");
  await seedInvoice(NUDGE_INVOICE_ID, CUSTOMER_ID, "INV-CCC-ROUTE-2");
  await seedInvoice(BAD_EMAIL_INVOICE_ID, BAD_EMAIL_CUSTOMER_ID, "INV-CCC-ROUTE-3");
  await seedInvoice(OTHER_INVOICE_ID, OTHER_CUSTOMER_ID, "INV-CCC-ROUTE-4", "OPEN");
});

afterAll(cleanup);

describe("POST /api/invoices/[id]/payments", () => {
  it("rejects an unknown payment method", async () => {
    const response = await recordPayment(json({ method: "wire" }), withId(INVOICE_ID));
    expect(response.status).toBe(400);
  });

  it("rejects an amount that differs from the outstanding balance and stores nothing", async () => {
    const response = await recordPayment(json({ method: "check", amountCents: 100 }), withId(INVOICE_ID));
    expect(response.status).toBe(400);

    const invoice = await prisma.invoice.findUniqueOrThrow({ where: { id: INVOICE_ID } });
    expect(invoice.status).toBe("OVERDUE");
    expect(await prisma.payment.count({ where: { invoiceId: INVOICE_ID } })).toBe(0);
  });

  it("records the full balance, marks the invoice paid, and writes a PAYMENT_RECORDED activity", async () => {
    const response = await recordPayment(json({ method: "ach" }), withId(INVOICE_ID));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toMatchObject({ ok: true, invoiceStatus: "PAID", payment: { amountCents: 24900, method: "ach" } });

    const invoice = await prisma.invoice.findUniqueOrThrow({ where: { id: INVOICE_ID } });
    expect(invoice.status).toBe("PAID");
    expect(invoice.paidOn?.toISOString()).toBe(DEMO_AS_OF.toISOString());

    const activity = await prisma.activity.findFirstOrThrow({
      where: { invoiceId: INVOICE_ID, type: "PAYMENT_RECORDED" },
    });
    expect(activity).toMatchObject({ status: "recorded", method: "ach", amountCents: 24900, actorName: "Avery Quinn" });
  });

  it("rejects a second payment once the balance is zero", async () => {
    const response = await recordPayment(json({ method: "check" }), withId(INVOICE_ID));
    expect(response.status).toBe(400);
    expect(await prisma.payment.count({ where: { invoiceId: INVOICE_ID } })).toBe(1);
  });
});

describe("POST /api/customers/[id]/notes", () => {
  it("rejects a blank body", async () => {
    const response = await addNote(json({ body: "   " }), withId(CUSTOMER_ID));
    expect(response.status).toBe(400);
  });

  it("rejects a linked invoice that belongs to another customer", async () => {
    const response = await addNote(json({ body: "Promise to pay", invoiceId: OTHER_INVOICE_ID }), withId(CUSTOMER_ID));
    expect(response.status).toBe(400);
  });

  it("saves the note with a NOTE_ADDED activity linked to the invoice", async () => {
    const response = await addNote(json({ body: "Promised payment on Friday.", invoiceId: NUDGE_INVOICE_ID }), withId(CUSTOMER_ID));
    expect(response.status).toBe(201);
    const { note } = await response.json();
    expect(note).toMatchObject({ body: "Promised payment on Friday.", authorName: "Avery Quinn", invoiceId: NUDGE_INVOICE_ID });

    const activity = await prisma.activity.findFirstOrThrow({ where: { noteId: note.id } });
    expect(activity.type).toBe("NOTE_ADDED");
  });
});

describe("PATCH /api/notes/[id]", () => {
  it("lets the author edit the body inside the 15-minute window", async () => {
    const created = await addNote(json({ body: "First draft" }), withId(CUSTOMER_ID));
    const { note } = await created.json();
    const response = await editNote(json({ body: "Corrected draft" }), withId(note.id));
    expect(response.status).toBe(200);
    expect((await response.json()).note.body).toBe("Corrected draft");
  });

  it("returns 403 once the note is older than 15 minutes", async () => {
    const created = await addNote(json({ body: "Old note" }), withId(CUSTOMER_ID));
    const { note } = await created.json();
    await prisma.collectionNote.update({
      where: { id: note.id },
      data: { createdAt: new Date(Date.now() - 16 * 60 * 1000) },
    });
    const response = await editNote(json({ body: "Too late" }), withId(note.id));
    expect(response.status).toBe(403);
    expect((await prisma.collectionNote.findUniqueOrThrow({ where: { id: note.id } })).body).toBe("Old note");
  });

  it("returns 403 for a note written by someone other than Avery Quinn", async () => {
    const note = await prisma.collectionNote.create({
      data: {
        id: "note_ccc_route_test_other",
        customerId: CUSTOMER_ID,
        authorName: "Jordan Hale",
        body: "Left by someone else",
      },
    });
    const response = await editNote(json({ body: "Overwrite" }), withId(note.id));
    expect(response.status).toBe(403);
  });
});

describe("POST /api/invoices/[id]/nudge", () => {
  it("logs a sent NUDGE_SENT activity for an overdue invoice with a valid email", async () => {
    const response = await sendNudge(json({}), withId(NUDGE_INVOICE_ID));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toMatchObject({ ok: true, status: "sent" });
    expect(body.detail).toContain("INV-CCC-ROUTE-2");

    const activity = await prisma.activity.findUniqueOrThrow({ where: { id: body.activityId } });
    expect(activity).toMatchObject({ type: "NUDGE_SENT", status: "sent", channel: "email", actorName: "Avery Quinn" });
  });

  it("logs a failed NUDGE_SENT activity when the customer email is not an address", async () => {
    const response = await sendNudge(json({}), withId(BAD_EMAIL_INVOICE_ID));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toMatchObject({ ok: false, status: "failed" });

    const activity = await prisma.activity.findUniqueOrThrow({ where: { id: body.activityId } });
    expect(activity.status).toBe("failed");
  });

  it("rejects a nudge for an invoice that is not overdue", async () => {
    const response = await sendNudge(json({}), withId(OTHER_INVOICE_ID));
    expect(response.status).toBe(400);
  });
});
