import { NextResponse } from "next/server";
import { updateCollectionNote } from "@/lib/collection-actions";
import { collectionsErrorResponse, readJsonBody } from "@/lib/api-json";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await readJsonBody(request);

  try {
    const note = await updateCollectionNote(id, body.body);
    return NextResponse.json({ note });
  } catch (error) {
    return collectionsErrorResponse(error);
  }
}
