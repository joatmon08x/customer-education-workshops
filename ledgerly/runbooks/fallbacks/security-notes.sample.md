# Security notes

## Lesson 2. Data map

Customer rows live on the workspace. `lib/data.ts` loads them with `invoiceInclude`, which sets `customer: true` at `lib/data.ts:15`, so email and contact name ride along with the name.

List path. `getInvoices` at `lib/data.ts:78` loads every invoice, with no `workspaceId` filter. `app/api/invoices/route.ts:10` returns that list as JSON. The invoices page renders it through `components/invoice-table.tsx:64`, which shows `customer.name` only.

Id path. `getInvoice` looks the row up by id alone at `lib/data.ts:99`. `app/api/invoices/[id]/route.ts:6` returns that invoice. `getDispute` looks the row up by id alone at `lib/data.ts:118`. `app/api/disputes/[id]/route.ts:6` returns that dispute. `getDisputes` at `lib/data.ts:105` lists every dispute, and `app/api/disputes/route.ts:9` returns that list.

The invoice detail page reads the customer through `getInvoice`, including email and contact name. The list page does not.

## Audit findings

### List payload includes email and contact name

- File: `lib/data.ts:15` and `app/api/invoices/route.ts:10`
- Page: `components/invoice-table.tsx:64` renders `customer.name` only
- Data exposed: `customer.email` and `customer.contactName` on every list row
- Why it matters: a list response is easy to log, cache, and hand to a browser. The contact email does not belong on that payload.
- Fix: select `customer: { select: { name: true } }` for the list.
- ASVS: `v5.0.0-15.3.1`, backup `v5.0.0-8.2.3`

### Invoice list is not scoped to the workspace

- File: `lib/data.ts:78`
- Data exposed: invoices from every workspace in one list
- Why it matters: the list is the receivables screen. Another workspace's book shows up beside this one.
- Fix: add `workspaceId` to the `where`.
- ASVS: `v5.0.0-8.4.1`

### Id lookups are not scoped to the workspace

- File: `lib/data.ts:99` (`getInvoice`) and `lib/data.ts:118` (`getDispute`)
- Routes: `app/api/invoices/[id]/route.ts:6` and `app/api/disputes/[id]/route.ts:6`
- Data exposed: another workspace's invoice or dispute, when the caller knows the id
- Why it matters: an id is not a permission check. One workspace can read another's row.
- Fix: add `workspaceId` to each `where`.
- ASVS: `v5.0.0-8.2.2`

`getDisputes` at `lib/data.ts:105` has the same list gap as `getInvoices`. `app/api/disputes/route.ts:9` returns it. ASVS `v5.0.0-8.4.1`.

### Docs are out of date

`docs/security.md:12` says `GET /api/invoices` already returns `customer.name` only, and that email and contact name stay off the payload. `app/api/invoices/route.ts:10` still returns the full customer include. That sentence does not match the code. ASVS `v5.0.0-15.3.1`.

### ASVS

`npm run test:asvs` fails `v5.0.0-15.3.1`, `v5.0.0-8.2.3`, `v5.0.0-8.4.1`, and `v5.0.0-8.2.2`.

## Rank

| Rank | Finding | File | ASVS |
| --- | --- | --- | --- |
| high | List payload includes customer email and contact name | `lib/data.ts:15`, `app/api/invoices/route.ts:10` | `v5.0.0-15.3.1` |
| high | Id lookup returns another workspace's invoice or dispute | `lib/data.ts:99`, `lib/data.ts:118` | `v5.0.0-8.2.2` |
| high | Invoice and dispute lists have no workspace filter | `lib/data.ts:78`, `lib/data.ts:105` | `v5.0.0-8.4.1` |
| medium | security.md says the list payload is already trimmed | `docs/security.md:12` | `v5.0.0-15.3.1` |
