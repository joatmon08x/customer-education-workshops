"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PAYMENT_METHOD_LABELS, PAYMENT_METHODS, type PaymentMethod } from "@/lib/collections";
import { formatUsd } from "@/lib/money";

export function RecordPayment({
  invoiceId,
  invoiceNumber,
  amountCents,
  disputeId,
}: {
  invoiceId: string;
  invoiceNumber: string;
  amountCents: number;
  disputeId: string | null;
}) {
  const router = useRouter();
  const [method, setMethod] = useState<PaymentMethod>("check");
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    setPending(true);
    setError(null);
    const response = await fetch(`/api/invoices/${invoiceId}/payments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ method, amountCents }),
    });
    setPending(false);
    if (!response.ok) {
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      setError(body.error ?? "Payment could not be recorded.");
      return;
    }
    setConfirming(false);
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="payment-method">Payment method</Label>
        <select
          id="payment-method"
          value={method}
          onChange={(event) => setMethod(event.target.value as PaymentMethod)}
          className="h-9 w-full rounded-md border border-border bg-card px-3 text-sm"
        >
          {PAYMENT_METHODS.map((option) => (
            <option key={option} value={option}>
              {PAYMENT_METHOD_LABELS[option]}
            </option>
          ))}
        </select>
      </div>

      {confirming ? (
        <div role="group" aria-label="Confirm payment" className="space-y-3 rounded-lg border border-border p-3">
          <p className="text-sm font-medium">
            Record {formatUsd(amountCents)} payment against {invoiceNumber}?
          </p>
          {disputeId ? (
            <p className="text-sm text-muted-foreground">
              Open dispute on this invoice:{" "}
              <Link href={`/disputes/${disputeId}`} className="text-indigo hover:underline">
                {disputeId}
              </Link>
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={confirm} disabled={pending}>
              {pending ? "Recording…" : "Confirm payment"}
            </Button>
            <Button type="button" variant="outline" onClick={() => setConfirming(false)} disabled={pending}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <Button type="button" onClick={() => setConfirming(true)}>
          Record payment
        </Button>
      )}

      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
