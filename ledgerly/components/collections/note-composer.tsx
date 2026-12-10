"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function NoteComposer({
  customerId,
  invoices,
}: {
  customerId: string;
  invoices: { id: string; number: string }[];
}) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [invoiceId, setInvoiceId] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setPending(true);
    setError(null);
    const response = await fetch(`/api/customers/${customerId}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body, invoiceId: invoiceId || undefined }),
    });
    setPending(false);
    if (!response.ok) {
      const payload = (await response.json().catch(() => ({}))) as { error?: string };
      setError(payload.error ?? "Note could not be saved.");
      return;
    }
    setBody("");
    setInvoiceId("");
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="collection-note-body">Collection note</Label>
        <Textarea
          id="collection-note-body"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          rows={3}
          placeholder="Promise to pay, dispute context, or the next step."
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="collection-note-invoice">Linked invoice</Label>
        <select
          id="collection-note-invoice"
          value={invoiceId}
          onChange={(event) => setInvoiceId(event.target.value)}
          className="h-9 w-full rounded-md border border-border bg-card px-3 text-sm"
        >
          <option value="">Whole account</option>
          {invoices.map((invoice) => (
            <option key={invoice.id} value={invoice.id}>
              {invoice.number}
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-center gap-3">
        <Button type="button" onClick={save} disabled={pending || !body.trim()}>
          {pending ? "Saving…" : "Save note"}
        </Button>
        {error ? (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
