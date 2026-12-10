import Link from "next/link";
import { notFound } from "next/navigation";
import { ActivityFeed } from "@/components/collections/activity-feed";
import { NoteComposer } from "@/components/collections/note-composer";
import { NudgeButton } from "@/components/collections/nudge-button";
import { OverdueBook } from "@/components/collections/overdue-book";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  accountRollup,
  daysPastDue,
  isOpenDispute,
  mostPastDueInvoice,
  outstandingCents,
  sortOverdueBook,
} from "@/lib/collections";
import { DEMO_AS_OF } from "@/lib/clock";
import { getCustomerAccount } from "@/lib/data";
import { displayAmount, planDisplayName } from "@/lib/plans";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const customer = await getCustomerAccount(id);
  return { title: customer ? customer.name : "Customer" };
}

export default async function CustomerAccountPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const customer = await getCustomerAccount(id);
  if (!customer) notFound();

  const rollup = accountRollup(customer.invoices, DEMO_AS_OF);
  const overdue = sortOverdueBook(customer.invoices, DEMO_AS_OF);
  const mostPastDue = mostPastDueInvoice(customer.invoices, DEMO_AS_OF);
  const lastActivity = customer.activities[0]?.occurredOn ?? null;

  const overdueRows = overdue.map((invoice) => ({
    id: invoice.id,
    number: invoice.number,
    issuedOn: invoice.issuedOn,
    dueOn: invoice.dueOn,
    daysPastDue: daysPastDue(invoice.dueOn, DEMO_AS_OF),
    outstandingCents: outstandingCents(invoice),
    openDisputeId: invoice.disputes.find((dispute) => isOpenDispute(dispute.status))?.id ?? null,
  }));

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <PageHeader
        eyebrow={planDisplayName(customer.plan)}
        title={customer.name}
        description={`${customer.contactName} · ${customer.email}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href="/customers">Back to customers</Link>
            </Button>
            <NudgeButton
              invoiceId={mostPastDue?.id ?? ""}
              label="Nudge most past due"
              disabled={!mostPastDue}
            />
          </div>
        }
      />

      <Card className="overflow-hidden py-0">
        <CardHeader className="px-5 pt-5">
          <CardTitle>Overdue book</CardTitle>
          <CardDescription>
            {rollup.overdueCount} overdue {rollup.overdueCount === 1 ? "invoice" : "invoices"} ·{" "}
            {displayAmount(rollup.overdueCents, customer.plan)}
          </CardDescription>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <OverdueBook rows={overdueRows} plan={customer.plan} lastActivity={lastActivity} />
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Add a collection note</CardTitle>
            <CardDescription>Saved to the account activity feed as Avery Quinn.</CardDescription>
          </CardHeader>
          <CardContent>
            <NoteComposer
              customerId={customer.id}
              invoices={customer.invoices.map((invoice) => ({ id: invoice.id, number: invoice.number }))}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Activity</CardTitle>
            <CardDescription>Notes, nudges, and payments, newest first.</CardDescription>
          </CardHeader>
          <CardContent>
            <ActivityFeed activities={customer.activities} plan={customer.plan} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
