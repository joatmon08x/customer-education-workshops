# PRD: Collections Command Center

**Status:** Draft
**Owner:** [Product Manager name]
**Last updated:** November 30, 2026
**Tier availability:** All current plans (Starter, Growth, Scale). See §7 for how amount gating is handled in v1.

---

## 1. Summary

Collections Command Center gives collections reps (e.g., "Avery") one workspace to work an overdue book. Avery opens **Collections**, sees every customer with overdue invoices and how much each owes, then drills into one customer to log a note, send a reminder, and record a payment. A collections KPI on the main dashboard gives managers a real-time view of how the book is being worked, and links straight into the overdue book.

## 2. Problem

Today, collections activity is scattered:

- Overdue invoices appear on the existing Collections page as a flat list of invoices. The page has no customer rollup, no notes, no reminders, and no payment action.
- Notes about promises-to-pay or disputes live in email, spreadsheets, or a separate CRM.
- Reminders sent to customers are not tied back to the invoice or the customer's timeline.
- Payments taken over the phone or recorded manually require a separate flow, and reps cannot always tell whether an invoice is now fully settled.
- Ledgerly has no customer detail view, so a rep cannot see one customer's overdue invoices, history, and open disputes in one place.

Reps lose time context-switching, notes get lost, and managers have no aggregate view of collections health.

## 3. Goals

- Answer "what is overdue right now" in one view, ordered by how late each customer is.
- Let a rep go from the overdue book to "logged note, reminder sent, payment recorded" for one customer in one continuous flow.
- Make every collections touch (note, nudge, payment) part of the customer's permanent activity history.
- Surface a collections KPI on the dashboard so managers can track overdue exposure and rep activity at a glance, and open the overdue book from it.
- Show dollar amounts consistently with existing plan entitlements (see §7).

## 4. Non-goals

- Automated dunning sequences / multi-step cadences (future phase).
- Payment plan / installment scheduling.
- Collections agency hand-off or legal escalation workflows.
- SMS/voice reminder channels (Nudge is in-app/email only for v1).
- Custom KPI configuration (v1 ships one fixed collections KPI card).
- A general Customers list page. v1 adds Customer Detail, reached from the overdue book, not a browsable customer directory.
- Resolving disputes. Disputes stay in the Disputes module; this feature only shows them and links to them.

## 5. Primary user & scenario

**Persona:** Avery, Collections Specialist.

**Scenario (happy path):**

1. Avery opens **Collections** and sees every customer with overdue invoices, oldest first, with a summary of total overdue, overdue invoice count, and activities logged today.
2. Avery selects **Cobalt Goods**. The **Customer Detail** view opens with that customer's overdue invoices, notes, and activity timeline.
3. Avery reviews context, including any open dispute on the invoice, and adds a **collection note** (free text, timestamped, attributed to Avery).
4. Avery sends a **Nudge**, a reminder to the customer, which is automatically **logged as an activity** on the customer's timeline.
5. The customer pays over the phone. From the invoice detail, Avery records a **full catalog payment** against the invoice and confirms it.
6. The invoice status moves to **PAID** automatically once the recorded payment equals the outstanding balance, and the invoice leaves the overdue book.
7. Back on **Collections** and the **Dashboard**, the totals reflect the new overdue total and today's activity count.

## 6. Scope & functional requirements

Requirement numbers are stable across revisions. Subsections are not numbered in FR order.

### 6.1 Collections: Overdue Book and Customer Detail

#### 6.1.1 Overdue Book (portfolio view)

- FR-1: The main navigation includes **Collections**, which opens the Overdue Book. The Overdue Book lists every customer with at least one invoice in status `OVERDUE`, one row per customer.
- FR-2: Rows are sorted by oldest days past due, descending by default. Ties break on total overdue, descending.
- FR-25: Each customer row shows: customer name, plan, count of overdue invoices, total overdue (see §7), oldest days past due, last activity date, and an open-dispute indicator when any overdue invoice has an open dispute.
- FR-26: A summary strip at the top of the Overdue Book shows the same three figures as the Dashboard KPI (FR-19): total overdue, count of overdue invoices, and collections activities logged today.
- FR-27: When no customer has an overdue invoice, the Overdue Book shows an empty state that links to the invoice list. A loading state is shown while the book loads.
- FR-28: Selecting a customer row opens that customer's Customer Detail view (§6.1.2).

#### 6.1.2 Customer Detail (net-new)

Customer Detail does not exist in Ledgerly today. It is part of this feature's scope.

- FR-29: Customer Detail shows a header with the customer name, plan, and the contact name and email on file, plus a link back to the Overdue Book.
- FR-3: Customer Detail lists the customer's invoices with status `OVERDUE`, oldest first. Each row shows: invoice #, invoice date, due date, days past due, outstanding balance (see §7), last activity date, and an open-dispute indicator.
- FR-4: Selecting an invoice row opens the existing invoice detail with full line items and payment history.
- FR-30: Scope rules. Collection notes and Nudges can target the customer or one specific invoice. Recording a payment targets exactly one invoice, from the invoice detail view.

### 6.2 Collection Notes

- FR-5: From Customer Detail or an invoice, a rep can add a **Collection Note**: free-text field with a visible Save action, saved with author, timestamp, and (optionally) a linked invoice.
- FR-6: Saved notes appear in reverse-chronological order in the customer's Activity feed.
- FR-7: Notes are editable by their author within [X minutes] of creation; not deletable (audit trail).

### 6.3 Nudge (reminder)

- FR-8: A rep can trigger a **Nudge** from Customer Detail or a specific invoice. It is a reminder sent to the customer's on-file contact (email in v1).
- FR-9: Sending a Nudge automatically creates an **Activity** record: type `NUDGE_SENT`, timestamp, sender, channel, and linked invoice (if applicable).
- FR-10: Nudge content is a system-default reminder template in v1 (no custom composition). The template references invoice #, balance due, and due date, and is previewed before sending.
- FR-11: Nudge send failures surface as a failed-activity state, not a silent failure. In v1 a failure is any non-success response from the Nudge service.

### 6.4 Payments

- FR-12: A rep can record a **payment** against an invoice from the invoice detail view.
- FR-13: v1 supports a **full catalog payment**: the entire outstanding balance of the invoice, using a payment method picked from the product's payment catalog (see open question 1).
- FR-14: Partial payments are out of scope for this PRD (see §4/§10 open question) unless already supported elsewhere. If entered, the system must not incorrectly mark the invoice `PAID`.
- FR-15: Recording a full payment that equals the outstanding balance automatically transitions the invoice status to `PAID` and removes it from the Overdue Book. A customer with no remaining overdue invoices leaves the Overdue Book.
- FR-16: Recording a payment creates an Activity record: type `PAYMENT_RECORDED`, amount, method, timestamp, and recorder.
- FR-17: Payment recording requires confirmation (e.g., "Record $X payment against Invoice #Y?") before committing, to prevent misfires.

### 6.5 Customer Activity Timeline

- FR-18: All actions in §6.2 to §6.4 (notes, nudges, payments) write to a single, chronological **Activity** feed on the customer, so a rep can reconstruct the full collections history at a glance.

### 6.6 Dashboard Collections KPI

- FR-19: The main Dashboard displays a **Collections KPI** card showing, at minimum: total overdue balance across customers, count of overdue invoices, and count of collections activities logged (e.g., today / this week).
- FR-20: KPI updates in near-real-time (or on next dashboard load) after a note, nudge, or payment is recorded.
- FR-21: KPI is visible to all users with dashboard access. The amount figures within it follow §7.
- FR-32: The KPI card links to the Overdue Book (§6.1.1).

### 6.7 Disputes

- FR-33: An invoice with an open dispute shows an open-dispute indicator in the Overdue Book (FR-25), in Customer Detail (FR-3), and in the Record Payment confirmation (FR-17), with a link to the dispute.
- FR-34: In v1 an open dispute warns the rep but does not block a Nudge, a note, or a payment. Whether it should block payment is an open question (see §10, question 7).

## 7. Plan gating (Starter / Growth / Scale)

Today the app tags customers and invoices with Starter, Growth, or Scale, and the workspace record has no plan tier. There is no plan entitlement the feature can check at runtime, and no tier below Starter exists to gate against.

- FR-22: In v1, all **dollar-amount displays** introduced by this feature display normally: customer total overdue, invoice balance, payment amount, and the KPI's overdue total.
- FR-23: The masked-amount treatment is a design requirement for any future tier that gets amounts hidden: non-monetary functionality (overdue list, notes, Nudge, activity log, invoice status) stays available, and amount fields are replaced with a lock icon or an "Upgrade to view amounts" affordance. It is not built in v1.
- FR-24: Recording a payment still requires an amount internally (to correctly mark `PAID`) even if a future tier masks other amounts. Confirm with design whether the payment-entry screen itself should also mask amounts or is exempt as a data-entry surface (see open questions).

## 8. Data model (indicative)

| Entity         | Status in app today | Key fields                                                                                                                      |
| -------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Customer       | Exists              | id, name, contact_name, email, plan (Starter / Growth / Scale)                                                                  |
| Invoice        | Exists              | id, number, customer_id, plan, status (this feature reads `OVERDUE` and writes `PAID`), issued_on, due_on, paid_on, total      |
| Dispute        | Exists              | id, invoice_id, status (`OPEN` and `NEEDS_REVIEW` count as open), reason, opened_on                                             |
| CollectionNote | Net-new             | id, customer_id, invoice_id (nullable), author_id, body, created_at                                                             |
| Activity       | Net-new             | id, customer_id, invoice_id (nullable), type (`NOTE_ADDED`/`NUDGE_SENT`/`PAYMENT_RECORDED`), actor_id, payload, created_at     |
| Payment        | Net-new             | id, invoice_id, amount, method, recorded_by, recorded_at                                                                        |

Notes:

- The PRD previously called Customer "Account". The app uses Customer, and so does this document.
- `Invoice.collectionNote` (a single text field today) is superseded for this feature by CollectionNote. Existing values are not migrated in v1.
- v1 Nudge uses Ledgerly's mock Nudge service (`/api/mock/nudge`), which returns a deterministic acknowledgement and stores nothing. The `NUDGE_SENT` Activity record is therefore written by Ledgerly's own tables, not by the service.

### 8.1 Reference dataset (demo seed)

Days past due are measured on the frozen demo clock, 23 Aug 2026.

| Customer              | Plan   | Invoice  | Due         | Days past due | Amount | Open dispute |
| --------------------- | ------ | -------- | ----------- | ------------- | ------ | ------------ |
| Alder BioSystems      | Scale  | INV-2003 | Aug 4, 2026 | 19            | $249   | No           |
| Blue Harbor Bank      | Scale  | INV-2009 | Aug 4, 2026 | 19            | $249   | No           |
| Cobalt Goods          | Scale  | INV-1043 | Aug 9, 2026 | 14            | $249   | Yes          |
| Silverpine Outfitters | Growth | INV-1047 | Aug 12, 2026 | 11           | $99    | Yes          |

Totals: 4 overdue invoices across 4 customers, $846 overdue. The seed has no collection notes, nudges, or payments, so activities logged today starts at 0. Designs and demos use this dataset so the KPI, the summary strip, and the list reconcile.

## 9. Acceptance criteria

- [ ] Given at least one customer with an overdue invoice, Avery can open Collections and see one row per customer, sorted by oldest days past due, with correct totals, counts, and days past due.
- [ ] Given the reference dataset in §8.1, the summary strip and the Dashboard KPI show $846 overdue, 4 overdue invoices, and 0 activities today, and match the sum of the rows.
- [ ] Selecting a customer row opens Customer Detail with that customer's overdue invoices and a back link to the Overdue Book.
- [ ] Given an overdue invoice, Avery can save a collection note and it appears immediately in the customer's activity feed.
- [ ] Given a customer or invoice, sending a Nudge creates a `NUDGE_SENT` activity record with correct timestamp and channel, and a failed send shows a failed-activity state.
- [ ] Given an overdue invoice, recording a full payment equal to the outstanding balance, after confirmation, sets the invoice status to `PAID` and removes it from the Overdue Book.
- [ ] Given a `PAID` transition, a `PAYMENT_RECORDED` activity is created.
- [ ] Given an invoice with an open dispute, the dispute indicator shows in the Overdue Book, Customer Detail, and the Record Payment confirmation, and none of those actions are blocked.
- [ ] The Dashboard Collections KPI reflects the updated overdue total and activity counts after each of the actions above, on the next refresh, and links to the Overdue Book.
- [ ] On Starter, Growth, and Scale customers, all amount fields display normally.

## 10. Open questions

1. Does "full catalog payment" imply payment method must be chosen from an existing, already-defined method list? Ledgerly has no payment method catalog today. Confirm which methods belong in it (e.g., check, ACH, card-on-file, cash).
2. Should partial payments be explicitly blocked in v1, or just not built (with backend validation preventing an incorrect `PAID` transition if entered via API)?
3. Is the payment-entry screen itself exempt from amount masking (since the rep must see the balance to take a correct payment)? This matters only once a tier masks amounts.
4. Where should the workspace plan tier live, and what is the exact tier name for anything below Starter (e.g., Free/Trial)? Until this exists, v1 shows amounts on every plan (§7).
5. Nudge channel: email only for v1. Confirm no SMS requirement from sales/CS.
6. Retention/audit requirements for collection notes (edit window, immutability).
7. Should an open dispute block recording a payment or sending a Nudge, or only warn? v1 recommendation: warn only (FR-34).
8. Customer Detail route: confirm `/customers/[id]` as the path, and whether other places in the app (e.g., an invoice page) should link to it.
9. Customers with several overdue invoices: should the Overdue Book row sort on oldest days past due (as written in FR-2) or on total overdue?

## 11. Success metrics

- Reduction in average days-sales-outstanding (DSO) for customers touched by Collections Command Center vs. control.
- % of overdue invoices with at least one logged activity within 7 days of becoming overdue.
- Time-to-payment after first Nudge sent.
- Rep adoption: % of collections reps using the note/nudge/payment flow weekly.

## 12. Rollout

- Phase 1: Ship to internal collections team (dogfood) on Growth/Scale test accounts.
- Phase 2: GA to all Starter/Growth/Scale customers.
- Amount masking for tiers outside Starter/Growth/Scale ships only if such a tier is introduced, after QA validates §7.
