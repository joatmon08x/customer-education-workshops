# Customer Data Flow Map (`ledgerly`)

## 1. Data Model (`prisma/schema.prisma`)

`Customer` stores:
- `id`, `workspaceId`
- `name` (company name)
- `contactName` (person name)
- `email` (customer contact email)
- `plan`, `createdAt`

Linked via `Invoice.customerId -> Customer.id`, and indirectly from `Dispute.invoiceId -> Invoice.id -> Customer`.

---

## 2. Query Layer (`lib/data.ts`)

All Prisma queries live in `lib/data.ts`. Two shared `include` objects fetch the **full `Customer` record** (`customer: true`, including `email` and `contactName`):

- `invoiceInclude`: `{ customer: true, lines: true, disputes: true }`
- `disputeInclude`: `{ invoice: { include: { customer: true, lines: true } } }`

| Query function | Prisma call | Customer fields fetched | Customer fields returned |
| --- | --- | --- | --- |
| `getDashboard()` | `invoice.findMany({ include: invoiceInclude })`, `dispute.findMany({ include: disputeInclude })`, `customer.findMany()` | Full `Customer` row on every invoice, dispute, and `customers` array | Full `Customer` nested on `invoices` and `disputes`; `customers` aggregated into `kpis.mrrCents` & `kpis.accountCount` |
| `getInvoices(filters)` | `invoice.findMany({ include: invoiceInclude })` | Full `Customer` row | Full `Customer` nested on each invoice (`invoice.customer`) |
| `getInvoice(id)` | `invoice.findUnique({ where: { id }, include: invoiceInclude })` | Full `Customer` row | Full `Customer` nested on `invoice.customer` |
| `getDisputes(filters)` | `dispute.findMany({ include: disputeInclude })` | Full `Customer` row | Full `Customer` nested on `dispute.invoice.customer` |
| `getDispute(id)` | `dispute.findUnique({ where: { id }, include: disputeInclude })` | Full `Customer` row | Full `Customer` nested on `dispute.invoice.customer` |
| `getOpenDisputeNotices()` | `dispute.findMany({ include: { invoice: { include: { customer: true } } } })` | Full `Customer` row | Projected down to `{ id, customerName, invoiceNumber, status }` (`email` and `contactName` dropped) |
| `getOpenDisputeCount()` | `dispute.count(...)` | None | Count only |
| `getWorkspace()` | `workspace.findUniqueOrThrow(...)` | None | Workspace row only |

---

## 3. API Routes (`app/api/`)

| Route | Query used | Customer data in JSON response |
| --- | --- | --- |
| `GET /api/invoices` (`app/api/invoices/route.ts`) | `getInvoices()` | **Full `Customer` object** (`id`, `workspaceId`, `name`, `contactName`, `email`, `plan`, `createdAt`) on every invoice |
| `GET /api/invoices/[id]` (`app/api/invoices/[id]/route.ts`) | `getInvoice(id)` | **Full `Customer` object** (including `contactName`, `email`) on `invoice.customer` |
| `GET /api/disputes` (`app/api/disputes/route.ts`) | `getDisputes()` | **Full `Customer` object** (including `contactName`, `email`) on every `dispute.invoice.customer` |
| `GET /api/disputes/[id]` (`app/api/disputes/[id]/route.ts`) | `getDispute(id)` | **Full `Customer` object** (including `contactName`, `email`) on `dispute.invoice.customer` |
| `GET /api/v1/disputes/[id]/suggested-credit` | `getDispute(id)` | None (returns only `disputeId`, `suggestedCreditCents`, `apiVersion`) |
| `GET /api/v2/disputes/[id]/suggested-credit` | `getDispute(id)` | None (returns only `disputeId`, `suggestedCreditCents`, `apiVersion`) |
| `POST /api/disputes/[id]/resolve` | `resolveDispute()` (stub, 501) | None |
| `GET/POST /api/mock/nudge`, `/api/mock/pulse`, `/api/demo/job` | None (in-memory/mock) | None |

**Summary of API routes returning customer `email` and `contactName`:**
1. `GET /api/invoices`
2. `GET /api/invoices/[id]`
3. `GET /api/disputes`
4. `GET /api/disputes/[id]`

---

## 4. Pages & Shared Layout (`app/`, `components/`)

All pages are Next.js Server Components that call `lib/data.ts` directly.

| Route / Component | Query used | Customer data rendered in HTML |
| --- | --- | --- |
| `AppShell` (`app/layout.tsx` -> `components/app-shell.tsx`) | `getOpenDisputeNotices()`, `getOpenDisputeCount()` | `customerName` only (in notice bell dropdown) |
| `/` (`app/page.tsx`) | `getDashboard()` | `customer.name` (in `InvoiceTable` for recent 5 invoices); aggregate account count & MRR |
| `/invoices` (`app/invoices/page.tsx`) | `getInvoices()` | `customer.name` (in `InvoiceTable`) |
| `/invoices/[id]` (`app/invoices/[id]/page.tsx`) | `getInvoice(id)` | `customer.name`, **`customer.contactName`**, **`customer.email`** (Customer card + collection note label) |
| `/collections` (`app/collections/page.tsx`) | `getInvoices({ status: "OVERDUE" })` | `customer.name` |
| `/disputes` (`app/disputes/page.tsx`) | `getDisputes()` | `dispute.invoice.customer.name` |
| `/disputes/[id]` (`app/disputes/[id]/page.tsx`) | `getDispute(id)` | `dispute.invoice.customer.name` |
| `/settings` (`app/settings/page.tsx`) | `getWorkspace()` | None (workspace name + static operator Avery Quinn) |

---

## 5. Key Observations

- **Over-fetching in `lib/data.ts`:** `invoiceInclude` and `disputeInclude` use `customer: true` without a `select` clause, so `email` and `contactName` are loaded on every list and detail query—even where only `customer.name` is needed.
- **Unfiltered serialization in API routes:** `/api/invoices`, `/api/invoices/[id]`, `/api/disputes`, and `/api/disputes/[id]` return the raw Prisma objects directly via `NextResponse.json(...)`, exposing `customer.email` and `customer.contactName` on all four endpoints.
- **UI exposure is narrower:** Only `/invoices/[id]` renders `customer.email` and `customer.contactName`; all other pages and `AppShell` render only `customer.name`.
