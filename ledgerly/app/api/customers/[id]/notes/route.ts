import { NextResponse } from "next/server";
import { createCollectionNote } from "@/lib/collection-actions";
import { collectionsErrorResponse, readJsonBody } from "@/lib/api-json";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await readJsonBody(request);

  try {
    const note = await createCollectionNote(id, body.body, body.invoiceId);
    return NextResponse.json({ note }, { status: 201 });
  } catch (error) {
    return collectionsErrorResponse(error);
  }
}
