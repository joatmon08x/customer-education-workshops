import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { accountRollup } from "@/lib/collections";
import { DEMO_AS_OF } from "@/lib/clock";
import { getCustomersWithBook } from "@/lib/data";
import { displayAmount, planDisplayName } from "@/lib/plans";

export const metadata = {
  title: "Customers",
};

export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  const customers = await getCustomersWithBook();
  const rows = customers
    .map((customer) => ({ customer, rollup: accountRollup(customer.invoices, DEMO_AS_OF) }))
    .sort((a, b) => b.rollup.overdueCents - a.rollup.overdueCents || a.customer.name.localeCompare(b.customer.name));

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <PageHeader
        eyebrow="Accounts"
        title="Customers"
        description="Seeded accounts with overdue invoices. Open an account to work its overdue book."
      />

      <Card className="overflow-hidden py-0">
        <CardContent className="px-0 pb-2">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead className="text-right">Overdue invoices</TableHead>
                <TableHead className="text-right">Overdue balance</TableHead>
                <TableHead className="text-right">Oldest days past due</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map(({ customer, rollup }) => (
                <TableRow key={customer.id}>
                  <TableCell>
                    <Link href={`/customers/${customer.id}`} className="font-medium text-indigo hover:underline">
                      {customer.name}
                    </Link>
                  </TableCell>
                  <TableCell>{planDisplayName(customer.plan)}</TableCell>
                  <TableCell className="text-right">{rollup.overdueCount}</TableCell>
                  <TableCell className="text-right font-medium">
                    {displayAmount(rollup.overdueCents, customer.plan)}
                  </TableCell>
                  <TableCell className="text-right">{rollup.overdueCount ? rollup.oldestDaysPastDue : "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
