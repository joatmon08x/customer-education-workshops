# Linear seed for the 201 security demo

Create this issue before the lesson. The agent cannot create it from this repo. Linear MCP is not available in the staging environment.

Use the Linear project the app already uses (the board in the chat, or the project `stage-linear` reconciled). Do not create a new project for this issue. Do not invent a project name. Public and private projects are both valid.

## Label

Create a label named `security` on that team if it does not exist. The report issue in lesson 5 uses the same label.

## Issue to create

Leave it open (Todo, or the team's default open state).

- Title: `Invoices list returns customer email the page does not show`
- Label: `security`
- Description:

```markdown
GET /api/invoices returns the customer email and contact name.

lib/data.ts includes the whole customer on invoiceInclude (`customer: true`). app/api/invoices/route.ts returns that object. components/invoice-table.tsx renders customer.name only.

The list payload should drop email and contact name. ASVS v5.0.0-15.3.1.
```

## Why this one

It overlaps the invoices-list finding in `.cursor/scratch/security-notes.md` (customer email on the list response). `/find-security-issues-in-linear` should see it. `/write-security-report` should link it from the release report and should not open a second issue that only restates the email.

Write down the identifier Linear assigns. Do not assume a team key or a number such as `LY-003`.

No other security issue is required for the demo. Do not seed card numbers, bank numbers, or real customer names.
