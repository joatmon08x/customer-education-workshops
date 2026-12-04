# Maya collections demo: faster path to the open PR (CDB-19)

Deck: 2026.12.01 Grok Build for Designers (11iJWik46QzsYmMUYQ26P-KD6eI8adGfs5y_UTgIwUp0). Demo slides are deck slides 8, 11, 14, and 18. Read only during the session. Nothing in the live demo is edited on main or pushed to main.

This file is the source of truth for the live steps. Every time below is an estimate until a stopwatch rehearsal.

## The one big change

The live build shrinks from two screens (Overdue Book on /collections plus a net-new Customer Detail route, with Nudge and Record Payment) to one screen: the Overdue Book on /collections. Customer Detail, with Nudge and Record Payment, moves into the PR description as the next slice. 14 steps become 9 before the PR. Figma write-back is optional step 10, after the PR, and it is off by default.

## Story

- Persona: Maya, product designer at Ledgerly (kept at the owner's request).
- Problem: /collections is a flat list of invoices. Reps cannot see who is most overdue, disputes sit in small gray text, and Maya waits days for engineering to test a layout change in the real app.
- Final artifact: a draft PR titled [demo-delete-me] for engineering review, with a working Overdue Book and a handoff spec in the PR description.

Cobalt Goods and Silverpine Outfitters below are seed account names from prisma/seed.ts. They are not a real customer.

## 1. Final demo steps

### Slide 8: Explore an existing feature in the codebase with Agent

Step 1 (built-in browser) about 0.5 to 1 min, estimate

- Say: "Collections reps lose time working overdue accounts from a flat list, and designers wait days for engineering to test a layout change in the real app. Right now /collections lists invoices one by one, newest first, with no totals and disputes buried in small gray text."
- Do: Go to http://localhost:43173/collections in the built-in browser.
- Shows: today's flat list of four overdue invoices, newest first. Silverpine Outfitters (INV-1047) is first. The oldest debts are last.
- No prompt.

Step 2 (chat Design 1 Explore, Ask mode) about 2 to 2.5 min, estimate

- Do: Open a new chat, rename it Design 1 Explore, and set it to Ask mode.
- Prompt: `Explain how @ledgerly/app/collections/page.tsx works, its components, and every UI state.`
- Shows: an explanation of the page, getInvoices, the Card, Button, and EmptyState components, and the empty and loading states.
- Fallback: `Explain the loading state in @ledgerly/app/collections/loading.tsx.`

### Slide 11: Connect design context and apply a design system rule

Step 3 (Design 1 Explore, Ask mode) about 3 min, estimate

- Prompt: `Compare https://www.figma.com/design/qLGoC5itCkPFzrUuShEKwJ?node-id=5-100 to section 6.1.1 of @ledgerly/prds/prd-01-collections-command-center.md, @ledgerly/app/globals.css, and @ledgerly/components/ui. List mismatches.`
- Say: "If Agent flags Activities Today and Last activity, that's expected. PRD section 6.1.1 still requires them as functional requirements (FRs), but the frame dropped them because the app doesn't log activity yet. The design and the PRD disagree, and this step catches that drift before anyone builds."
- Shows: a list scoped to PRD section 6.1.1. The frame does not cover FR-25 (last activity on the row) or FR-26 (collections activities logged today on the summary strip).
- Follow-up, if the answer skips last activity or activities today: `Which FRs in section 6.1.1 does the frame not cover?`
- Fallback (Figma MCP slow or offline): Attach ledgerly/public/images/ccc-frame-backup.png and enter: `Compare this image to section 6.1.1 of @ledgerly/prds/prd-01-collections-command-center.md and @ledgerly/app/globals.css. List mismatches.`
- Do not use Figma node 22:731 as a fallback. That node is the old frame, kept only as a rollback copy.

Step 4 (Design 1 Explore, Agent mode) about 1.5 to 2 min, estimate

- Do: Switch Design 1 Explore to Agent mode.
- Prompt: `/create-rule Save as ledgerly/.cursor/rules/ledgerly-design-system.mdc. Use @ledgerly/app/globals.css tokens and @ledgerly/components/ui for new UI. Never invent hex colors.`
- Shows: the new rule file at ledgerly/.cursor/rules/ledgerly-design-system.mdc, next to the rules already in that folder.

### Slide 14: Use Plan mode to approve an approach and build a prototype

Step 5 (chat Design 2 Prototype, Plan mode) about 4 min, estimate

- Do: Open a new chat, rename it Design 2 Prototype, and switch to Plan mode (Shift+Tab).
- Prompt: `Plan the Overdue Book from section 6.1.1 of @ledgerly/prds/prd-01-collections-command-center.md and https://www.figma.com/design/qLGoC5itCkPFzrUuShEKwJ?node-id=5-100. Keep routes and data. Ask clarifying questions.`
- Do: Answer Agent's questions: rows open the existing invoice detail, leave out FR-25 (last activity) and FR-26 (activities today) until activity logging exists, and count OPEN and NEEDS_REVIEW disputes as open. Silverpine Outfitters (INV-1047) is the guaranteed dispute flag, because its dispute is OPEN. Cobalt Goods (INV-1043) is NEEDS_REVIEW, so it flags only when NEEDS_REVIEW counts as open.
- Shows: a plan for one file, ledgerly/app/collections/page.tsx: one row per customer, oldest first, a summary strip with total overdue and overdue invoice count, and open-dispute flags. No new route. No activities-today card. Silverpine Outfitters (INV-1047) is the guaranteed dispute flag.

Step 6 (Design 2 Prototype, Agent mode) about 5 to 6 min, estimate

- Say: "Because we scoped the plan to the Overdue Book, Agent edits one page on our disposable branch demo/delete-me-overdue-book. No new routes and no database changes."
- Do: Select Build.
- Do: Reload http://localhost:43173/collections.
- Shows: the summary strip (total overdue and overdue invoice count), customers oldest first, and dispute flags on Cobalt Goods (INV-1043) and Silverpine Outfitters (INV-1047). Silverpine Outfitters (INV-1047) is the guaranteed flag, because its dispute is OPEN. Cobalt Goods (INV-1043) shows when the build counts NEEDS_REVIEW as open.
- No prompt. Selecting Build runs the approved plan.
- Tell (say this while it builds): "Scoping the first build to one screen gets you a real prototype in minutes. Customer Detail is the next slice."
- Fallback: If the build passes five minutes, stop Agent, then from ledgerly/ run `git reset --hard rehearsal/overdue-book-backup`. Stay on demo/delete-me-overdue-book. Then go on to step 7. The untracked rule file from step 4 stays in the working tree. Do not check out the backup branch.

### Slide 18: Refine the prototype in Design Mode and hand it off as a draft PR

Step 7 (built-in browser, Design Mode) about 3 to 4 min, estimate

- Do: On http://localhost:43173/collections, select Annotate (or Design Mode) and turn on Batch edits.
- Do: Pin Note 1 on an Overdue Book row: Tighten vertical padding so all four customers fit above the fold.
- Do: Pin Note 2 on a days-past-due label: Increase text contrast and bold the overdue day count.
- Do: Select Send in the browser toolbar.
- Prompt (only if using Cmd+L instead of toolbar Send): `Apply my two Design Mode notes to @ledgerly/app/collections/page.tsx.`
- Shows: the page updates with tighter rows and bolder day counts.

Step 8 (Design 2 Prototype, Agent mode) about 2 to 3 min, estimate

- Prompt: `Audit @ledgerly/app/collections/page.tsx against @ledgerly/.cursor/rules/ledgerly-design-system.mdc and fix any drift.`
- Shows: Agent lists any hardcoded colors or off-token spacing, replaces them with globals.css tokens and components/ui pieces, and says what it changed.
- Do (if no drift): Say the rule kept the build on-token, and move on to step 9.

Step 9 (Design 2 Prototype, Agent mode) about 3 to 4 min, estimate

- Prompt: `Push this branch and open a draft PR. Description names Customer Detail (with Nudge and Record Payment) as the next slice, plus UI states and tokens. Wait for my approval.`
- Do: Approve when Agent pauses before pushing to GitHub. The handoff spec belongs in the PR description, not in a separate doc.
- Shows: a draft PR titled "[demo-delete-me] ..." from demo/delete-me-overdue-book. The always-on rule ledgerly/.cursor/rules/disposable-demo-prs.mdc sets the prefix. The description holds the handoff spec: states (loaded, empty, loading, dispute), tokens used, and Customer Detail (with Nudge and Record Payment) as the next slice.
- Close Say: "/collections went from a flat invoice list to an Overdue Book reps can work oldest first, with disputes flagged. It's on-token, and it's in a draft PR engineering can review today instead of in a static mock."
- Fallback (GitHub unavailable): `Write the handoff spec to ledgerly/docs/handoff-overdue-book.md.`
- Do not write ledgerly/docs/handoff-collections-command-center.md. That separate handoff doc stays cut. The reset removes ledgerly/docs/handoff-overdue-book.md if this fallback ran.

Step 10 is off by default. Run it only if time allows, after the PR (Design 2 Prototype, Agent mode). About 4 to 6 min if you run it, estimate.

- Prompt: `Propose Figma updates to https://www.figma.com/design/qLGoC5itCkPFzrUuShEKwJ?node-id=5-100 matching @ledgerly/app/collections/page.tsx. Wait for my approval.`
- Do: Approve before Agent writes to Figma.
- Shows: a proposed update to the Overdue Book frame only.

## 2. Timing

Every number in this table is an estimate. None of these steps has been timed with a stopwatch. Record measured times here after one rehearsal, then replace the estimates.

| | Earlier demo | This runbook (estimate) |
|---|---|---|
| Slides 8 and 11 (steps 1 to 4) | about 6.5 min | about 7 to 9 min |
| Slide 14 to the open PR (steps 5 to 9) | about 27 to 30 min | about 17 to 21 min |
| Whole demo to the open PR (steps 1 to 9) | about 34 to 37 min | about 26 min |
| Figma sync (step 10) | 3 to 4 min, before the PR | off by default; about 4 to 6 min after the PR if you run it |

The 26 min figure is steps 1 to 9 only. Switching between the slides and Grok Build is extra and is not inside these step times. Step 10 stays off unless the earlier steps finish at the low end.

## 3. Setup before the session

Open the customer-education-workshops repo in Grok Build. The workspace root is the repo, which is why prompts use @ledgerly/ paths. Run every terminal command from ledgerly/.

1. On a clean main (git status clean), run `npm install && npm run db:reset`, start `npm run dev`, and confirm http://localhost:43173/collections shows the four overdue invoices.
2. Create the disposable branch: `git checkout -b demo/delete-me-overdue-book`. Make sure no remote branch by that name exists.
3. Confirm ledgerly/.cursor/rules/ledgerly-design-system.mdc does not exist yet. Step 4 creates it at that path. Rules already in that folder are ledgerly.mdc, disposable-demo-prs.mdc, and multitask-no-wrapper.mdc. There is no .cursor/rules folder at the repo root.
4. Confirm Figma MCP is connected under Settings, then MCPs, and reads frame node-id=5-100. Save a Figma version named Pre-demo baseline only if you plan to run optional step 10.
5. Confirm the GitHub push works (gh auth status or the GitHub MCP).
6. Rehearsal safety net: after the finished Overdue Book build is committed on demo/delete-me-overdue-book, and while ledgerly/.cursor/rules/ledgerly-design-system.mdc is still untracked, run `git branch -f rehearsal/overdue-book-backup HEAD` from ledgerly/. That name survives `npm run demo:reset`. Do not check the backup out. Confirm the backup commit does not contain the rule file: `git ls-tree -r --name-only rehearsal/overdue-book-backup | grep ledgerly-design-system || echo "rule not in backup"`.
7. No new pushed branch and no new seed are needed.

## 4. Pre-flight checks

Run these in rehearsal before the live session.

1. Run step 3's prompt once against frame node-id=5-100. Confirm the answer names last activity and activities today. If it does not, the follow-up prompt in step 3 is the recovery.
2. Confirm /create-rule writes ledgerly/.cursor/rules/ledgerly-design-system.mdc, not a rule file at the repo root.
3. Confirm the Plan mode Build button label, and confirm Build edits the checked-out branch demo/delete-me-overdue-book.
4. Confirm the Annotate or Design Mode label, and confirm the Batch edits toggle, in the installed build.
5. Confirm ledgerly/.cursor/rules/disposable-demo-prs.mdc applies when the workspace root is the repo. If it does not, the draft PR title will not get the [demo-delete-me] prefix.
6. Confirm the local branch rehearsal/overdue-book-backup exists and that its commit does not contain ledgerly/.cursor/rules/ledgerly-design-system.mdc.
7. Attach ledgerly/public/images/ccc-frame-backup.png only after that file is an export of the current frame node-id=5-100. Until that export is on the branch, the file is still the old frame.

## 5. Reset after the session

Run this from ledgerly/, on demo/delete-me-overdue-book or on main. If you are on rehearsal/overdue-book-backup, switch to main first. The script stops without changing anything when the current branch is not main and not a demo branch. It keeps the backup branch either way.

Safe to run twice. The second run should not error. `npm run demo:reset` skips branches that are already gone. `rm -f` does nothing when the file is already gone.

```bash
npm run demo:reset
rm -f .cursor/rules/ledgerly-design-system.mdc
rm -f docs/handoff-overdue-book.md
rm -f ../.cursor/rules/ledgerly-design-system.mdc
git status --short
```

`npm run demo:reset` restores tracked files, switches to main, and deletes local cursor/* and demo/* branches, including demo/delete-me-overdue-book. It does not delete rehearsal/overdue-book-backup. It also removes ledgerly/.cursor/rules/ledgerly-design-system.mdc and ledgerly/docs/handoff-overdue-book.md when those files exist. It does not remove a rule file saved at the repo root, so the `rm -f ../.cursor/rules/ledgerly-design-system.mdc` line covers that miss.

If `git status --short` prints any other path the build added, remove that file by name and run `git status --short` again. Stop when it prints nothing.

Then close the [demo-delete-me] draft PR and delete the remote demo/delete-me-overdue-book if it is still there. The script deletes that remote only when the session recorded it. If step 10 ran, restore Figma from the version named Pre-demo baseline.

The reset expects the planted suite result, 1 failed / 35 passed. Leave that failure in place.

## 6. What changed and why it's faster

1. One screen instead of two. Customer Detail is a net-new route with Nudge, Record Payment, and an activity feed. That was most of the build time and most of the risk. The Overdue Book is one file, ledgerly/app/collections/page.tsx, built from data getInvoices already returns. Customer Detail, with Nudge and Record Payment, is the next slice in the PR description.
2. Fewer steps: 14 became 9 before the PR. Plan, constraints, and the clarifying answers are one Plan prompt (step 5). Build is the Build button with no prompt, because the branch is made in setup. Audit and fix are one prompt (step 8). The spec and the PR are one prompt, and the spec is the PR description (step 9).
3. Figma write-back moved after the PR. Step 10 is off by default. Agenda item 04 is resolved as "Review visually and fix drift", not "sync Figma".
4. Steps 3 and 5 read one frame (the Overdue Book, node-id=5-100) and PRD section 6.1.1, not the whole PRD and not three frames.
5. Two Design Mode notes on one page. Batch edits do not have to survive a route change.
6. No pre-seeded starting branch. feature/collections-command-center holds the 201 security staging. cursor/collections-command-center-60d4 and the demo/delete-me-ccc-* branches are full builds that add a Prisma schema and sit behind main. Starting from one of those would skip the build. The rehearsal backup is rehearsal/overdue-book-backup, which `npm run demo:reset` does not delete. The live fallback is `git reset --hard rehearsal/overdue-book-backup` on demo/delete-me-overdue-book, not a checkout.
7. The slide 16 screenshot item is resolved. "Capture before-and-after screenshots" is not a step in this demo.

## 7. Checked against the repo

Checked on main (prisma/seed.ts, prisma/schema.prisma, prds/prd-01-collections-command-center.md section 6.1.1 and section 8, app/collections/page.tsx, and scripts/demo-reset.ts).

- Four overdue invoices, one per customer: Alder BioSystems INV-2003 (due 2026-08-04, 19 days), Blue Harbor Bank INV-2009 (due 2026-08-04, 19 days), Cobalt Goods INV-1043 (due 2026-08-09, 14 days), Silverpine Outfitters INV-1047 (due 2026-08-12, 11 days). Totals on the 2026-08-23 clock: 4 invoices, $846. getInvoices sorts by issue date, newest first, so today's list leads with Silverpine Outfitters.
- Dispute on the overdue book: dsp_1043 on INV-1043 is NEEDS_REVIEW. dsp_1047 on INV-1047 is OPEN. No other overdue invoice has a dispute. Silverpine Outfitters (INV-1047) is the guaranteed OPEN flag. Cobalt Goods flags only when the build treats NEEDS_REVIEW as open.
- The seed does not say dsp_1047 is the only OPEN dispute in the whole table. dsp_1041 is also OPEN, on INV-1041, which is not overdue, so it does not appear on /collections. The demo follows the overdue rows.
- PRD section 8 says OPEN and NEEDS_REVIEW both count as open. Section 6.1.1 says "open dispute" and does not repeat that pair in the FR line. The step 5 answer tells Agent to count both, which matches the PRD data model and today's page.tsx.
- FR-25 and FR-26 are in section 6.1.1. schema.prisma has no Activity model, and the seed has no activity rows. The plan leaves both out. The summary strip is two figures: total overdue and overdue invoice count.
- Rules live in ledgerly/.cursor/rules/. The reset pattern deletes cursor/* and demo/* only. rehearsal/overdue-book-backup does not match, and the script keeps that name even when a session event recorded it.

## 8. Unverified, and what this file does not change

Unverified until a stopwatch rehearsal:

- Every time in this file. The one-screen build on localhost:43173 has not been measured.
- Whether Plan mode Build runs on the checked-out branch with no prompt, and whether Plan mode asks the questions step 5 answers.
- The Annotate vs Design Mode label and the Batch edits toggle in the installed build.
- Figma MCP reading node-id=5-100, and write access for optional step 10.
- Whether /create-rule honors the full save path when the workspace root is the repo.
- Whether disposable-demo-prs.mdc applies from that same workspace root.
- Whether Agent puts the handoff spec in the PR description, including Customer Detail with Nudge and Record Payment.
- ledgerly/public/images/ccc-frame-backup.png is still the old frame until an export of node-id=5-100 is committed. This file only points the step 3 fallback at that path. Do not use the fallback image before that export lands.

Left for Slide Builder, not this file:

- Slide 11 Tell text on the deck, slide 15 "sync", slide 13 "compare", slides 9 and 10 skills, the slide 7 face prompt, and the slide 4 and slide 21 wording.
- A real customer name on the deck title and the opening slide. This runbook does not use one.
- Persona Maya stays, at the owner's request.

Resolved:

- Agenda item 04. Figma sync is optional step 10, after the PR, and off by default. The agenda item is "Review visually and fix drift".
- The slide 16 screenshot item. Before-and-after screenshots are not a demo step.
