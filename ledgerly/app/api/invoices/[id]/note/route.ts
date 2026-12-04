import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let body: { collectionNote?: unknown };
  try {
    body = (await request.json()) as { collectionNote?: unknown };
  } catch {
    return NextResponse.json({ error: "body must be JSON" }, { status: 400 });
  }
  if (typeof body.collectionNote !== "string") {
    return NextResponse.json({ error: "collectionNote must be a string" }, { status: 400 });
  }
  const invoice = await prisma.invoice.findUnique({ where: { id } });
  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }
  const saved = await prisma.invoice.update({
    where: { id },
    data: { collectionNote: body.collectionNote },
  });
  return NextResponse.json({ id: saved.id, collectionNote: saved.collectionNote });
}
