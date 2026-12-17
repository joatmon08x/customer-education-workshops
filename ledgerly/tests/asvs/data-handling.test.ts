import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { GET as getDisputeRoute } from "@/app/api/disputes/[id]/route";
import { GET as listDisputes } from "@/app/api/disputes/route";
import { GET as getInvoiceRoute } from "@/app/api/invoices/[id]/route";
import { GET as listInvoices } from "@/app/api/invoices/route";
import * as dataApi from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { ensureSecondWorkspace, removeSecondWorkspace, SECOND_WORKSPACE } from "./fixtures";

const params = (id: string) => ({ params: Promise.resolve({ id }) });

type CustomerPayload = {
  name?: string;
  email?: string;
  contactName?: string;
};

type InvoicePayload = {
  id: string;
  workspaceId?: string;
  customer: CustomerPayload;
};

beforeAll(async () => {
  const seeded = await prisma.invoice.count({ where: { id: "inv_1041" } });
  if (seeded !== 1) {
    throw new Error("ASVS tests need the Fieldnote seed. From ledgerly/, run npx prisma db seed.");
  }
  await ensureSecondWorkspace();
});

afterAll(async () => {
  await removeSecondWorkspace();
  await prisma.$disconnect();
});

describe("v5.0.0-15.3.1", () => {
  it("returns only customer.name from GET /api/invoices", async () => {
    const response = await listInvoices(new Request("http://localhost/api/invoices"));
    expect(response.status).toBe(200);
    const body = (await response.json()) as { invoices: InvoicePayload[] };
    expect(body.invoices.length).toBeGreaterThan(0);
    for (const invoice of body.invoices) {
      expect(typeof invoice.customer.name).toBe("string");
      expect("email" in invoice.customer).toBe(false);
      expect("contactName" in invoice.customer).toBe(false);
    }
  });
});

describe("v5.0.0-8.2.3", () => {
  it("does not include contact name or email on the invoice list rows", async () => {
    const invoices = await dataApi.getInvoices();
    expect(invoices.length).toBeGreaterThan(0);
    for (const invoice of invoices) {
      expect("email" in invoice.customer).toBe(false);
      expect("contactName" in invoice.customer).toBe(false);
    }
  });
});

describe("v5.0.0-8.4.1", () => {
  it("does not list another workspace from invoice or dispute list queries", async () => {
    const invoices = await dataApi.getInvoices();
    expect(invoices.some((invoice) => invoice.workspaceId !== "ws_fieldnote")).toBe(false);
    expect(invoices.some((invoice) => invoice.id === SECOND_WORKSPACE.invoiceId)).toBe(false);

    const response = await listInvoices(new Request("http://localhost/api/invoices"));
    const body = (await response.json()) as { invoices: InvoicePayload[] };
    expect(body.invoices.some((invoice) => invoice.id === SECOND_WORKSPACE.invoiceId)).toBe(false);

    const disputes = await dataApi.getDisputes();
    expect(disputes.some((dispute) => dispute.workspaceId !== "ws_fieldnote")).toBe(false);
    expect(disputes.some((dispute) => dispute.id === SECOND_WORKSPACE.disputeId)).toBe(false);

    const disputeResponse = await listDisputes(new Request("http://localhost/api/disputes"));
    const disputeBody = (await disputeResponse.json()) as { disputes: Array<{ id: string }> };
    expect(disputeBody.disputes.some((dispute) => dispute.id === SECOND_WORKSPACE.disputeId)).toBe(
      false,
    );
  });
});

describe("v5.0.0-8.2.2", () => {
  it("does not return another workspace invoice from an id lookup", async () => {
    const invoice = await dataApi.getInvoice(SECOND_WORKSPACE.invoiceId);
    expect(invoice?.workspaceId ?? null).toBeNull();
    const response = await getInvoiceRoute(
      new Request(`http://localhost/api/invoices/${SECOND_WORKSPACE.invoiceId}`),
      params(SECOND_WORKSPACE.invoiceId),
    );
    expect(response.status).toBe(404);
  });

  it("does not return another workspace dispute from an id lookup", async () => {
    const dispute = await dataApi.getDispute(SECOND_WORKSPACE.disputeId);
    expect(dispute?.workspaceId ?? null).toBeNull();
    const response = await getDisputeRoute(
      new Request(`http://localhost/api/disputes/${SECOND_WORKSPACE.disputeId}`),
      params(SECOND_WORKSPACE.disputeId),
    );
    expect(response.status).toBe(404);
  });
});
