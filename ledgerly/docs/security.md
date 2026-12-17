# Data handling

Ledgerly keeps a customer's billing data inside the workspace that owns it. These two rules are the bar for this release. Requirement ids follow OWASP ASVS 5.0.0, written `v5.0.0-` plus chapter, section, and requirement.

## List endpoints return only the fields the page shows

`GET /api/invoices` feeds the invoice table. `components/invoice-table.tsx` renders `customer.name`. It does not render `customer.contactName` or `customer.email`. The list response must include only the fields that page shows.

- `v5.0.0-15.3.1` (L1). Return the required subset of a data object, not the whole object.
- `v5.0.0-8.2.3` (L2). Field-level access, so a caller does not receive fields they are not meant to see. Backup for the same list payload.

Shipped: `GET /api/invoices` returns `customer.name` only. Email and contact name stay off that payload because the invoice table does not render them.

## Every lookup is scoped to the workspace

Every invoice and dispute query, including an id lookup, filters on `workspaceId`. One workspace must not read another workspace's row by guessing an id.

- `v5.0.0-8.4.1` (L2). Cross-tenant controls, so an operation in one workspace cannot affect a workspace it has no permission to touch.
- `v5.0.0-8.2.2` (L1). Data-specific access, so an id alone is not enough. This is the IDOR / broken object level authorization control.
