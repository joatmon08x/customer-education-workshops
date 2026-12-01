import { PAYMENT_METHOD_LABELS, type PaymentMethod } from "@/lib/collections";
import { formatDate } from "@/lib/dates";
import { displayAmount } from "@/lib/plans";

export function PaymentHistory({
  payments,
  plan,
}: {
  payments: { id: string; amountCents: number; method: string; recordedBy: string; recordedOn: Date }[];
  plan: string;
}) {
  if (payments.length === 0) {
    return <p className="text-sm text-muted-foreground">No payments recorded.</p>;
  }

  return (
    <ul className="space-y-2 text-sm">
      {payments.map((payment) => (
        <li key={payment.id} className="flex items-center justify-between gap-2">
          <span>
            {formatDate(payment.recordedOn)} · {PAYMENT_METHOD_LABELS[payment.method as PaymentMethod] ?? payment.method}
          </span>
          <span className="font-medium">{displayAmount(payment.amountCents, plan)}</span>
        </li>
      ))}
    </ul>
  );
}
