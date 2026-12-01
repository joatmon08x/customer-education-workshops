import { Badge } from "@/components/ui/badge";
import { NoteEditor } from "@/components/collections/note-editor";
import { DEMO_OPERATOR } from "@/lib/demo-session";
import { formatDate } from "@/lib/dates";
import { PAYMENT_METHOD_LABELS, type PaymentMethod } from "@/lib/collections";
import { displayAmount } from "@/lib/plans";

export type FeedActivity = {
  id: string;
  type: string;
  status: string;
  actorName: string;
  method: string | null;
  amountCents: number | null;
  detail: string | null;
  occurredOn: Date;
  createdAt: Date;
  invoice: { number: string } | null;
  note: { id: string; body: string } | null;
};

function methodLabel(method: string | null) {
  return method && method in PAYMENT_METHOD_LABELS ? PAYMENT_METHOD_LABELS[method as PaymentMethod] : method;
}

export function ActivityFeed({ activities, plan }: { activities: FeedActivity[]; plan: string }) {
  if (activities.length === 0) {
    return <p className="text-sm text-muted-foreground">No collection activity yet.</p>;
  }

  return (
    <ol className="space-y-4">
      {activities.map((activity) => (
        <li key={activity.id} className="space-y-1.5 border-l-2 border-border pl-4">
          <FeedItemBody activity={activity} plan={plan} />
          <p className="text-xs text-muted-foreground">
            {activity.actorName} · {formatDate(activity.occurredOn)}
            {activity.invoice ? ` · ${activity.invoice.number}` : ""}
          </p>
        </li>
      ))}
    </ol>
  );
}

function FeedItemBody({ activity, plan }: { activity: FeedActivity; plan: string }) {
  if (activity.type === "NOTE_ADDED" && activity.note) {
    const note = activity.note;
    return (
      <div className="space-y-1">
        <p className="text-sm font-medium">Note added</p>
        {activity.actorName === DEMO_OPERATOR.name ? (
          <NoteEditor noteId={note.id} body={note.body} />
        ) : (
          <p className="text-sm whitespace-pre-wrap">{note.body}</p>
        )}
      </div>
    );
  }

  if (activity.type === "NUDGE_SENT") {
    const failed = activity.status === "failed";
    return (
      <div className="space-y-1">
        <p className="flex items-center gap-2 text-sm font-medium">
          Nudge {failed ? "failed" : "sent"}
          {failed ? <Badge variant="danger">Failed</Badge> : null}
        </p>
        {activity.detail ? <p className="text-sm text-muted-foreground">{activity.detail}</p> : null}
      </div>
    );
  }

  if (activity.type === "PAYMENT_RECORDED") {
    return (
      <div className="space-y-1">
        <p className="text-sm font-medium">
          Payment recorded
          {activity.amountCents !== null ? ` · ${displayAmount(activity.amountCents, plan)}` : ""}
        </p>
        {activity.method ? <p className="text-sm text-muted-foreground">{methodLabel(activity.method)}</p> : null}
      </div>
    );
  }

  return <p className="text-sm font-medium">{activity.type}</p>;
}
