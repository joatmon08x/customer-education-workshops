import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FilterPills } from "@/components/filter-pills";
import { getDisputes, getInvoices } from "@/lib/data";

type Pill = { label: string; href: string; active: boolean };

const INVOICE_FILTERS = [
  { id: "ALL", label: "All" },
  { id: "OPEN", label: "Open" },
  { id: "OVERDUE", label: "Overdue" },
  { id: "PAID", label: "Paid" },
  { id: "DRAFT", label: "Draft" },
  { id: "VOID", label: "Void" },
];

const DISPUTE_FILTERS = [
  { id: "ALL", label: "All" },
  { id: "NEEDS_REVIEW", label: "Needs review" },
  { id: "OPEN", label: "Open" },
  { id: "ACCEPTED", label: "Accepted" },
  { id: "DECLINED", label: "Declined" },
];

function renderPills(
  pathname: string,
  value: string,
  items: { id: string; label: string }[],
  extra?: Record<string, string | undefined>,
): Pill[] {
  const html = renderToStaticMarkup(createElement(FilterPills, { pathname, value, items, extra }));
  return [...html.matchAll(/<a\b([^>]*)>([^<]*)<\/a>/g)].map(([, attrs, label]) => {
    const href = /href="([^"]*)"/.exec(attrs)?.[1] ?? "";
    const className = /class="([^"]*)"/.exec(attrs)?.[1] ?? "";
    return { label, href: href.replaceAll("&amp;", "&"), active: /\bbg-indigo\b/.test(className) };
  });
}

function clickPill(pills: Pill[], label: string) {
  const pill = pills.find((entry) => entry.label === label);
  if (!pill) throw new Error(`No "${label}" pill rendered`);
  const url = new URL(pill.href, "http://ledgerly.test");
  return { path: url.pathname, query: url.searchParams, status: url.searchParams.get("status") ?? "ALL" };
}

describe("filter pills", () => {
  it("Overdue on /invoices lists only OVERDUE invoices and highlights only that pill", async () => {
    const clicked = clickPill(renderPills("/invoices", "ALL", INVOICE_FILTERS), "Overdue");
    expect(clicked.path).toBe("/invoices");
    expect(clicked.query.get("status")).toBe("OVERDUE");
    expect(clicked.query.has("state")).toBe(false);

    const invoices = await getInvoices({ status: clicked.status });
    expect(invoices.length).toBeGreaterThan(0);
    expect(invoices.every((invoice) => invoice.status === "OVERDUE")).toBe(true);

    const active = renderPills("/invoices", clicked.status, INVOICE_FILTERS).filter((p) => p.active);
    expect(active.map((pill) => pill.label)).toEqual(["Overdue"]);
  });

  it("Needs review on /disputes lists only NEEDS_REVIEW disputes and highlights only that pill", async () => {
    const clicked = clickPill(renderPills("/disputes", "ALL", DISPUTE_FILTERS), "Needs review");
    expect(clicked.path).toBe("/disputes");
    expect(clicked.query.get("status")).toBe("NEEDS_REVIEW");

    const disputes = await getDisputes({ status: clicked.status });
    expect(disputes.length).toBeGreaterThan(0);
    expect(disputes.every((dispute) => dispute.status === "NEEDS_REVIEW")).toBe(true);

    const active = renderPills("/disputes", clicked.status, DISPUTE_FILTERS).filter((p) => p.active);
    expect(active.map((pill) => pill.label)).toEqual(["Needs review"]);
  });

  it("All keeps the full book, and a search query rides along with the active filter", async () => {
    const all = clickPill(renderPills("/invoices", "OVERDUE", INVOICE_FILTERS), "All");
    expect(all.query.has("status")).toBe(false);
    expect(all.status).toBe("ALL");
    const everything = await getInvoices({ status: all.status });
    const overdue = await getInvoices({ status: "OVERDUE" });
    expect(everything.length).toBeGreaterThan(overdue.length);

    const withSearch = clickPill(
      renderPills("/invoices", "ALL", INVOICE_FILTERS, { q: "riverstone" }),
      "Overdue",
    );
    expect(withSearch.query.get("status")).toBe("OVERDUE");
    expect(withSearch.query.get("q")).toBe("riverstone");
  });
});
