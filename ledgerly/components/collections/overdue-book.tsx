import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { NudgeButton } from "@/components/collections/nudge-button";
import { formatDate } from "@/lib/dates";
import { displayAmount } from "@/lib/plans";

export type OverdueRow = {
  id: string;
  number: string;
  issuedOn: Date;
  dueOn: Date;
  daysPastDue: number;
  outstandingCents: number;
  openDisputeId: string | null;
};

export function OverdueBook({
  rows,
  plan,
  lastActivity,
}: {
  rows: OverdueRow[];
  plan: string;
  lastActivity: Date | null;
}) {
  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">No overdue invoices on this account.</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Invoice date</TableHead>
          <TableHead>Due</TableHead>
          <TableHead className="text-right">Days past due</TableHead>
          <TableHead className="text-right">Outstanding</TableHead>
          <TableHead>Last activity</TableHead>
          <TableHead>Dispute</TableHead>
          <TableHead className="text-right">Nudge</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell>
              <Link href={`/invoices/${row.id}`} className="font-mono text-xs text-indigo hover:underline">
                {row.number}
              </Link>
            </TableCell>
            <TableCell>{formatDate(row.issuedOn)}</TableCell>
            <TableCell>{formatDate(row.dueOn)}</TableCell>
            <TableCell className="text-right">{row.daysPastDue}</TableCell>
            <TableCell className="text-right font-medium">
              {displayAmount(row.outstandingCents, plan)}
            </TableCell>
            <TableCell>{lastActivity ? formatDate(lastActivity) : "—"}</TableCell>
            <TableCell>
              {row.openDisputeId ? (
                <Link href={`/disputes/${row.openDisputeId}`}>
                  <Badge variant="danger">Open dispute</Badge>
                </Link>
              ) : (
                "—"
              )}
            </TableCell>
            <TableCell className="text-right">
              <NudgeButton invoiceId={row.id} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
