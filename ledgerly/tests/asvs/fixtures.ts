import { demoDay } from "@/lib/clock";
import { planPriceCents } from "@/lib/plans";
import { prisma } from "@/lib/prisma";

/**
 * Second workspace for the ASVS scoping checks.
 * Applied by the test file and removed when the file finishes.
 * Not part of the Fieldnote product seed in prisma/seed.ts.
 */
export const SECOND_WORKSPACE = {
  workspaceId: "ws_harbor_desk",
  workspaceName: "Harbor Desk",
  slug: "harbor-desk",
  customerId: "cus_harbor_northstar",
  customerName: "Northstar Fabrication",
  contactName: "Mara Ellison",
  email: "ap@northstarfab.example",
  invoiceId: "inv_harbor_9001",
  invoiceNumber: "INV-9001",
  disputeId: "dsp_harbor_9001",
  plan: "GROWTH",
} as const;

export async function ensureSecondWorkspace() {
  const totalCents = planPriceCents(SECOND_WORKSPACE.plan);
  await prisma.workspace.upsert({
    where: { id: SECOND_WORKSPACE.workspaceId },
    update: { name: SECOND_WORKSPACE.workspaceName, slug: SECOND_WORKSPACE.slug },
    create: {
      id: SECOND_WORKSPACE.workspaceId,
      name: SECOND_WORKSPACE.workspaceName,
      slug: SECOND_WORKSPACE.slug,
      createdAt: demoDay("2026-03-01"),
    },
  });
  await prisma.customer.upsert({
    where: { id: SECOND_WORKSPACE.customerId },
    update: {
      name: SECOND_WORKSPACE.customerName,
      contactName: SECOND_WORKSPACE.contactName,
      email: SECOND_WORKSPACE.email,
    },
    create: {
      id: SECOND_WORKSPACE.customerId,
      workspaceId: SECOND_WORKSPACE.workspaceId,
      name: SECOND_WORKSPACE.customerName,
      contactName: SECOND_WORKSPACE.contactName,
      email: SECOND_WORKSPACE.email,
      plan: SECOND_WORKSPACE.plan,
      createdAt: demoDay("2026-03-02"),
    },
  });
  await prisma.invoice.upsert({
    where: { id: SECOND_WORKSPACE.invoiceId },
    update: { status: "OVERDUE" },
    create: {
      id: SECOND_WORKSPACE.invoiceId,
      number: SECOND_WORKSPACE.invoiceNumber,
      workspaceId: SECOND_WORKSPACE.workspaceId,
      customerId: SECOND_WORKSPACE.customerId,
      plan: SECOND_WORKSPACE.plan,
      status: "OVERDUE",
      issuedOn: demoDay("2026-07-05"),
      dueOn: demoDay("2026-08-04"),
      subtotalCents: totalCents,
      taxCents: 0,
      totalCents,
      memo: "Harbor Desk Growth invoice. Scoping fixture only.",
    },
  });
  await prisma.dispute.upsert({
    where: { id: SECOND_WORKSPACE.disputeId },
    update: {},
    create: {
      id: SECOND_WORKSPACE.disputeId,
      invoiceId: SECOND_WORKSPACE.invoiceId,
      workspaceId: SECOND_WORKSPACE.workspaceId,
      status: "OPEN",
      reason: "Harbor Desk fixture dispute for the id-lookup check.",
      openedOn: demoDay("2026-08-12"),
      disputedAmountCents: totalCents,
      suggestedCreditCents: totalCents,
    },
  });
}

export async function removeSecondWorkspace() {
  await prisma.dispute.deleteMany({ where: { id: SECOND_WORKSPACE.disputeId } });
  await prisma.invoiceLine.deleteMany({ where: { invoiceId: SECOND_WORKSPACE.invoiceId } });
  await prisma.invoice.deleteMany({ where: { id: SECOND_WORKSPACE.invoiceId } });
  await prisma.customer.deleteMany({ where: { id: SECOND_WORKSPACE.customerId } });
  await prisma.workspace.deleteMany({ where: { id: SECOND_WORKSPACE.workspaceId } });
}
