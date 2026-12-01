"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function NudgeButton({
  invoiceId,
  label = "Send nudge",
  disabled = false,
}: {
  invoiceId: string;
  label?: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ tone: "success" | "danger"; text: string } | null>(null);

  async function send() {
    setPending(true);
    setResult(null);
    const response = await fetch(`/api/invoices/${invoiceId}/nudge`, { method: "POST" });
    const body = (await response.json().catch(() => ({}))) as { error?: string; status?: string; detail?: string };
    setPending(false);

    if (!response.ok) {
      setResult({ tone: "danger", text: body.error ?? "Nudge could not be sent." });
      return;
    }
    if (body.status === "failed") {
      setResult({ tone: "danger", text: `Nudge failed. ${body.detail ?? ""}`.trim() });
    } else {
      setResult({ tone: "success", text: "Nudge sent." });
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button type="button" variant="outline" size="sm" onClick={send} disabled={disabled || pending}>
        {pending ? "Sending…" : label}
      </Button>
      {result ? (
        <p role="status" className={result.tone === "danger" ? "text-xs text-danger" : "text-xs text-success"}>
          {result.text}
        </p>
      ) : null}
    </div>
  );
}
