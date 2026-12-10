import { CircleDollarSign, Inbox, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AMOUNT_MASK_LABEL } from "@/lib/plans";
import { formatUsd } from "@/lib/money";

export function CollectionsKpiCard({
  overdueCents,
  overdueCount,
  overdueAmountsVisible,
  activitiesToday,
  activitiesLast7Days,
}: {
  overdueCents: number;
  overdueCount: number;
  overdueAmountsVisible: boolean;
  activitiesToday: number;
  activitiesLast7Days: number;
}) {
  const figures = [
    {
      label: "Overdue balance",
      value: overdueAmountsVisible ? formatUsd(overdueCents) : AMOUNT_MASK_LABEL,
      hint: "Across all overdue invoices",
      icon: CircleDollarSign,
      tone: "danger" as const,
    },
    {
      label: "Overdue invoices",
      value: String(overdueCount),
      hint: "Open past due",
      icon: Inbox,
      tone: "danger" as const,
    },
    {
      label: "Activity today",
      value: String(activitiesToday),
      hint: "Notes, nudges, and payments",
      icon: Activity,
      tone: "indigo" as const,
    },
    {
      label: "Activity, 7 days",
      value: String(activitiesLast7Days),
      hint: "Ending today",
      icon: Activity,
      tone: "indigo" as const,
    },
  ];

  return (
    <Card className="gap-3 py-5">
      <CardHeader>
        <CardTitle>Collections</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {figures.map((figure) => {
            const Icon = figure.icon;
            return (
              <div key={figure.label} className="space-y-2">
                <dt className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <span
                    className={
                      figure.tone === "danger"
                        ? "flex size-8 items-center justify-center rounded-lg bg-danger-soft text-danger"
                        : "flex size-8 items-center justify-center rounded-lg bg-indigo-soft text-indigo"
                    }
                  >
                    <Icon className="size-4" />
                  </span>
                  {figure.label}
                </dt>
                <dd className="text-[26px] leading-none font-semibold tracking-tight">{figure.value}</dd>
                <p className="text-xs text-muted-foreground">{figure.hint}</p>
              </div>
            );
          })}
        </dl>
      </CardContent>
    </Card>
  );
}
