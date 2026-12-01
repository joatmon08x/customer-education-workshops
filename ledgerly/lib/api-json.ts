import { NextResponse } from "next/server";
import { CollectionsError } from "@/lib/collection-actions";

export async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const body: unknown = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function collectionsErrorResponse(error: unknown): NextResponse {
  if (error instanceof CollectionsError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  throw error;
}
