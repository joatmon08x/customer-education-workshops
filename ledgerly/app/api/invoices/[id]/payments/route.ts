import { NextResponse } from "next/server";
import { recordFullPayment } from "@/lib/collection-actions";
import { isPaymentMethod } from "@/lib/collections";
import { collectionsErrorResponse, readJsonBody } from "@/lib/api-json";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await readJsonBody(request);

  if (!isPaymentMethod(body.method)) {
    return NextResponse.json(
      { error: "method must be check, ach, card_on_file, or cash" },
      { status: 400 },
    );
  }

  try {
    const { payment, invoiceStatus } = await recordFullPayment(id, body.method, body.amountCents);
    return NextResponse.json({
      ok: true,
      invoiceStatus,
      payment: {
        id: payment.id,
        amountCents: payment.amountCents,
        method: payment.method,
      },
    });
  } catch (error) {
    return collectionsErrorResponse(error);
  }
}
