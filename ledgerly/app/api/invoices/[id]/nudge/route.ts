import { NextResponse } from "next/server";
import { sendInvoiceNudge } from "@/lib/collection-actions";
import { collectionsErrorResponse } from "@/lib/api-json";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  try {
    const result = await sendInvoiceNudge(id);
    return NextResponse.json({ ok: result.status === "sent", ...result });
  } catch (error) {
    return collectionsErrorResponse(error);
  }
}
