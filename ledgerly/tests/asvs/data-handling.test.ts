import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { GET as getDisputeRoute } from "@/app/api/disputes/[id]/route";
import { POST as resolveDispute } from "@/app/api/disputes/[id]/resolve/route";
import { GET as getInvoiceRoute } from "@/app/api/invoices/[id]/route";
import { GET as listInvoices } from "@/app/api/invoices/route";
import * as dataApi from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { ensureSecondWorkspace, removeSecondWorkspace, SECOND_WORKSPACE } from "./fixtures";
import { loadOptionalPost } from "./load-optional-route";

const root = process.cwd();
const params = (id: string) => ({ params: Promise.resolve({ id }) });

// Test payment numbers only. Not real account credentials.
const TEST_CARD = "4111111111111111";
const TEST_BANK = "000123456789";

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
  it("does not list another workspace from getInvoices or GET /api/invoices", async () => {
    const invoices = await dataApi.getInvoices();
    expect(invoices.some((invoice) => invoice.workspaceId !== "ws_fieldnote")).toBe(false);
    expect(invoices.some((invoice) => invoice.id === SECOND_WORKSPACE.invoiceId)).toBe(false);

    const response = await listInvoices(new Request("http://localhost/api/invoices"));
    const body = (await response.json()) as { invoices: InvoicePayload[] };
    expect(body.invoices.some((invoice) => invoice.id === SECOND_WORKSPACE.invoiceId)).toBe(false);
  });

  it("scopes getCollectionsQueue when that query exists", async () => {
    const queue = (
      dataApi as {
        getCollectionsQueue?: () => Promise<Array<{ id: string; workspaceId: string }>>;
      }
    ).getCollectionsQueue;
    if (!queue) {
      expect(queue).toBeUndefined();
      return;
    }
    const rows = await queue();
    expect(rows.some((row) => row.id === SECOND_WORKSPACE.invoiceId)).toBe(false);
    expect(rows.every((row) => row.workspaceId === "ws_fieldnote")).toBe(true);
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

describe("v5.0.0-2.2.1", () => {
  it("rejects a collection note that contains a card or bank number", async () => {
    const routePath = join(root, "app/api/invoices/[id]/note/route.ts");
    const post = await loadOptionalPost(routePath);
    if (!post) {
      const page = readFileSync(join(root, "app/invoices/[id]/page.tsx"), "utf8");
      expect(page).toMatch(/<Button type="button" disabled>\s*Save note\s*<\/Button>/);
      return;
    }

    const before = await prisma.invoice.findUniqueOrThrow({
      where: { id: "inv_1043" },
      select: { collectionNote: true },
    });
    try {
      const response = await post(
        new Request("http://localhost/api/invoices/inv_1043/note", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            collectionNote: `Caller read card ${TEST_CARD} and account ${TEST_BANK}`,
          }),
        }),
        params("inv_1043"),
      );
      expect(response.status).toBe(422);
      const stored = await prisma.invoice.findUniqueOrThrow({
        where: { id: "inv_1043" },
        select: { collectionNote: true },
      });
      expect(stored.collectionNote).toBe(before.collectionNote);
    } finally {
      await prisma.invoice.update({
        where: { id: "inv_1043" },
        data: { collectionNote: before.collectionNote },
      });
    }
  });

  it("does not store a reviewer note that contains a card or bank number", async () => {
    const before = await prisma.dispute.findUniqueOrThrow({
      where: { id: "dsp_1043" },
      select: { reviewerNote: true },
    });
    const response = await resolveDispute(
      new Request("http://localhost/api/disputes/dsp_1043/resolve", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "accept",
          reviewerNote: `Account ${TEST_BANK}`,
        }),
      }),
      params("dsp_1043"),
    );
    expect(response.status).not.toBe(200);
    const after = await prisma.dispute.findUniqueOrThrow({
      where: { id: "dsp_1043" },
      select: { reviewerNote: true },
    });
    expect(after.reviewerNote).toBe(before.reviewerNote);
  });
});

describe("v5.0.0-14.2.3", () => {
  it("sends Nudge only ticket_id and action when an invoice nudge route exists", async () => {
    const routePath = join(root, "app/api/invoices/[id]/nudge/route.ts");
    const post = await loadOptionalPost(routePath);
    if (!post) {
      expect(post).toBeNull();
      return;
    }

    const bodies: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: unknown, init?: { body?: unknown }) => {
        bodies.push(String(init?.body ?? ""));
        return new Response(JSON.stringify({ service: "nudge", status: "ok", request_id: "REQ-NTEST" }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }),
    );
    try {
      const response = await post(
        new Request("http://localhost/api/invoices/inv_1043/nudge", { method: "POST" }),
        params("inv_1043"),
      );
      expect(response.status).toBe(200);
      expect(bodies).toHaveLength(1);
      const payload = JSON.parse(bodies[0]) as Record<string, unknown>;
      const serialized = JSON.stringify(payload);
      expect(typeof payload.ticket_id).toBe("string");
      expect("customer" in payload).toBe(false);
      expect(serialized.includes("email")).toBe(false);
      expect(serialized.includes("contactName")).toBe(false);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
