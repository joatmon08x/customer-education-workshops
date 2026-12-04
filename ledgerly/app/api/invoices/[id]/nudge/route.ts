import { NextResponse } from "next/server";
import { getInvoice } from "@/lib/data";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const invoice = await getInvoice(id);
  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  const payload = {
    ticket_id: invoice.number,
    action: "nudge",
    customer: invoice.customer,
  };
  const nudgeUrl = new URL("/api/mock/nudge", request.url);
  const downstream = await fetch(nudgeUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const ack = (await downstream.json()) as { request_id?: string; status?: string };
  return NextResponse.json({
    ok: downstream.ok,
    requestId: ack.request_id ?? null,
    status: ack.status ?? "unknown",
  });
}
