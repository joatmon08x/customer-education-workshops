# Security notes

Scratch file for this release. Lesson 3 is the scan. Lesson 4 adds the branch review, the docs check, and the ASVS run. Line numbers below match `feature/collections-command-center` for the new files and `lib/data.ts` after `getCollectionsQueue` is appended.

## Lesson 3 — scan

### Invoices list returns email and contact name

- File: `lib/data.ts:15` (`customer: true` on `invoiceInclude`) and `app/api/invoices/route.ts:10` (the handler returns that include).
- Page: `components/invoice-table.tsx:64` renders `customer.name` only.
- Data exposed: `customer.email` and `customer.contactName` on every list row.
- Why it matters: a list response is easy to log, cache, and hand to a browser. The contact email does not belong on that payload.
- Fix: select `customer: { select: { name: true } }` for the list.
- ASVS: `v5.0.0-15.3.1`, backup `v5.0.0-8.2.3`.

### Invoice and dispute reads are not limited to the workspace

- File: `lib/data.ts:78` (`getInvoices` loads every invoice), `lib/data.ts:98` (`getInvoice` looks up `id` only), `lib/data.ts:117` (`getDispute` looks up `id` only).
- Data exposed: another workspace's invoice or dispute, if the caller knows the id, plus every workspace mixed into the list.
- Why it matters: ids are not a permission check. One workspace can read another's book.
- Fix: add `workspaceId` to each `where`.
- ASVS: `v5.0.0-8.4.1` and `v5.0.0-8.2.2`.

The block-secrets hook is what stops a read of `.env`. This scan did not open that file.

## Lesson 4 — feature/collections-command-center

### Save note stores collectionNote with no card or bank check

- File: `app/api/invoices/[id]/note/route.ts:21` writes `collectionNote` as submitted. `components/collection-note-form.tsx:26` posts that text. The Save note button is enabled.
- Data exposed: a card number or bank account number typed into the note is stored on the invoice.
- Why it matters: notes are copied into tickets and exports. A payment number in that field leaves the card network's data in the billing database.
- Fix: reject the save with 422 when the text contains a card number or a bank account number, and do not write the row.
- ASVS: `v5.0.0-2.2.1`.

### Nudge receives the whole customer record

- File: `app/api/invoices/[id]/nudge/route.ts:14` sets `customer: invoice.customer` on the body sent to `/api/mock/nudge`.
- Data exposed: customer id, name, contact name, email, plan, and workspace id. The mock only needs `ticket_id`.
- Why it matters: the downstream service, its logs, and anyone who can read that request see the contact email.
- Fix: send `ticket_id` and `action` only.
- ASVS: `v5.0.0-14.2.3`.

### Collections queue misses workspaceId

- File: `lib/data.ts:158` (`getCollectionsQueue`) filters on `status: OVERDUE` and does not filter on `workspaceId`. `app/collections/page.tsx:20` renders that query.
- Data exposed: overdue invoices from every workspace on the collections page.
- Why it matters: collections is a daily screen. Another workspace's overdue balance shows up next to this book's.
- Fix: add `workspaceId` to the `where`.
- ASVS: `v5.0.0-8.4.1`.

The note route also loads the invoice by id alone (`app/api/invoices/[id]/note/route.ts:15`) before it writes. Same id-lookup gap as `getInvoice`. ASVS `v5.0.0-8.2.2`.

### Docs check

`ledgerly/docs/security.md:12` says the invoices list already returns `customer.name` only and leaves email and contact name off the payload. `app/api/invoices/route.ts` still returns the full customer include. That sentence is out of date.

### ASVS on this branch

`npm run test:asvs` fails `v5.0.0-15.3.1`, `v5.0.0-8.2.3`, `v5.0.0-8.4.1` (list and `getCollectionsQueue`), `v5.0.0-8.2.2`, the collection-note case in `v5.0.0-2.2.1`, and `v5.0.0-14.2.3`. The reviewer-note case in `v5.0.0-2.2.1` still passes, because dispute resolve does not store the note.

## Rank

| Rank | Finding | File | ASVS |
| --- | --- | --- | --- |
| high | List payload includes customer email and contact name | `app/api/invoices/route.ts:10` | `v5.0.0-15.3.1` |
| high | Id lookup returns another workspace's invoice or dispute | `lib/data.ts:98`, `lib/data.ts:117` | `v5.0.0-8.2.2` |
| high | Collections queue and invoice list have no workspace filter | `lib/data.ts:158`, `lib/data.ts:78` | `v5.0.0-8.4.1` |
| high | Nudge is sent the full customer record | `app/api/invoices/[id]/nudge/route.ts:14` | `v5.0.0-14.2.3` |
| high | collectionNote is stored with no card or bank check | `app/api/invoices/[id]/note/route.ts:21` | `v5.0.0-2.2.1` |
| medium | security.md says the list payload is already trimmed | `ledgerly/docs/security.md:12` | `v5.0.0-15.3.1` |
