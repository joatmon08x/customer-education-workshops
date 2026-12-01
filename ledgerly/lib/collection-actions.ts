import { randomUUID } from "node:crypto";
import { DEMO_AS_OF } from "@/lib/clock";
import {
  isDeliverableEmail,
  nudgeMessage,
  noteEditBlockReason,
  outstandingCents,
  type PaymentMethod,
} from "@/lib/collections";
import { DEMO_OPERATOR } from "@/lib/demo-session";
import { formatDate } from "@/lib/dates";
import { formatUsd } from "@/lib/money";
import { prisma } from "@/lib/prisma";
import { amountsVisible } from "@/lib/plans";

export class CollectionsError extends Error {
  constructor(
    message: string,
    readonly status: 400 | 403 | 404 | 409,
  ) {
    super(message);
  }
}

const newId = (prefix: string) => `${prefix}_${randomUUID()}`;

export function cleanText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function recordFullPayment(
  invoiceId: string,
  method: PaymentMethod,
  requestedAmountCents: unknown,
) {
  return prisma.$transaction(async (tx) => {
    const invoice = await tx.invoice.findUnique({ where: { id: invoiceId }, include: { payments: true } });
    if (!invoice) throw new CollectionsError("Invoice not found", 404);
    if (invoice.status !== "OVERDUE") {
      throw new CollectionsError("Only OVERDUE invoices can take a payment.", 400);
    }
    const amountCents = outstandingCents(invoice);
    if (amountCents <= 0) throw new CollectionsError("Invoice has no outstanding balance.", 400);
    if (requestedAmountCents !== undefined && requestedAmountCents !== amountCents) {
      throw new CollectionsError("amountCents must equal the outstanding balance.", 400);
    }

    const claimed = await tx.invoice.updateMany({
      where: { id: invoiceId, status: "OVERDUE" },
      data: { status: "PAID", paidOn: DEMO_AS_OF },
    });
    if (claimed.count !== 1) throw new CollectionsError("Invoice was already settled.", 409);

    const payment = await tx.payment.create({
      data: {
        id: newId("pay"),
        invoiceId,
        amountCents,
        method,
        recordedBy: DEMO_OPERATOR.name,
        recordedOn: DEMO_AS_OF,
      },
    });
    await tx.activity.create({
      data: {
        id: newId("act"),
        customerId: invoice.customerId,
        invoiceId,
        type: "PAYMENT_RECORDED",
        status: "recorded",
        actorName: DEMO_OPERATOR.name,
        method,
        amountCents,
        occurredOn: DEMO_AS_OF,
      },
    });
    return { payment, invoiceStatus: "PAID" as const };
  });
}

export async function createCollectionNote(customerId: string, body: unknown, invoiceId: unknown) {
  const text = cleanText(body);
  if (!text) throw new CollectionsError("body is required", 400);

  const customer = await prisma.customer.findUnique({ where: { id: customerId } });
  if (!customer) throw new CollectionsError("Customer not found", 404);

  let linkedInvoiceId: string | null = null;
  if (invoiceId !== undefined && invoiceId !== null && invoiceId !== "") {
    if (typeof invoiceId !== "string") throw new CollectionsError("invoiceId must be a string", 400);
    const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
    if (!invoice || invoice.customerId !== customerId) {
      throw new CollectionsError("invoiceId must belong to this customer", 400);
    }
    linkedInvoiceId = invoice.id;
  }

  return prisma.$transaction(async (tx) => {
    const note = await tx.collectionNote.create({
      data: {
        id: newId("note"),
        customerId,
        invoiceId: linkedInvoiceId,
        authorName: DEMO_OPERATOR.name,
        body: text,
      },
    });
    await tx.activity.create({
      data: {
        id: newId("act"),
        customerId,
        invoiceId: linkedInvoiceId,
        noteId: note.id,
        type: "NOTE_ADDED",
        status: "recorded",
        actorName: DEMO_OPERATOR.name,
        occurredOn: DEMO_AS_OF,
      },
    });
    return note;
  });
}

export async function updateCollectionNote(noteId: string, body: unknown, now: Date = new Date()) {
  const note = await prisma.collectionNote.findUnique({ where: { id: noteId } });
  if (!note) throw new CollectionsError("Note not found", 404);

  const blocked = noteEditBlockReason(note, DEMO_OPERATOR.name, now);
  if (blocked) throw new CollectionsError(blocked, 403);

  const text = cleanText(body);
  if (!text) throw new CollectionsError("body is required", 400);

  return prisma.collectionNote.update({ where: { id: noteId }, data: { body: text } });
}

export async function sendInvoiceNudge(invoiceId: string) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: { customer: true, payments: true },
  });
  if (!invoice) throw new CollectionsError("Invoice not found", 404);
  if (invoice.status !== "OVERDUE") throw new CollectionsError("Nudges go to OVERDUE invoices.", 400);

  const deliverable = isDeliverableEmail(invoice.customer.email);
  const balance = amountsVisible(invoice.plan)
    ? formatUsd(outstandingCents(invoice))
    : "an outstanding balance";
  const message = nudgeMessage({
    invoiceNumber: invoice.number,
    balance,
    dueDate: formatDate(invoice.dueOn),
  });
  const status = deliverable ? "sent" : "failed";
  const detail = deliverable ? message : "Customer email is missing or not an email address.";

  const activity = await prisma.activity.create({
    data: {
      id: newId("act"),
      customerId: invoice.customerId,
      invoiceId,
      type: "NUDGE_SENT",
      status,
      actorName: DEMO_OPERATOR.name,
      channel: "email",
      detail,
      occurredOn: DEMO_AS_OF,
    },
  });
  return { status, detail, activityId: activity.id };
}
