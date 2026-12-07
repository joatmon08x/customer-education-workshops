# 201 Directing Agents — security staging

Presenter runbook for the security pass on Ledgerly. Lessons 1, 3, 4, and 5. Open the `ledgerly/` folder as the Cursor project so `npm` scripts and `.cursor/hooks.json` resolve. Do not merge this branch. Do not push to `main`.

`plugins/standard-bug-fix` stays as it is. Lesson 5 adds `plugins/security-report` beside it.

Prompts are the lines in the Prompt blocks. Paste them as written.

## Pre-flight

Work through this list before the room starts. Stop if a row fails.

- [ ] Branch `demo/201-security-staging` is checked out. `feature/collections-command-center` exists on the remote (no pull request).
- [ ] Cursor project root is `ledgerly/`. Project hooks load `.cursor/hooks.json` from that root. The command in that file is `.cursor/hooks/block-secrets.sh`.
- [ ] `ledgerly/.cursor/hooks.json` is present and `ledgerly/.cursor/hooks/block-secrets.sh` is executable.
- [ ] Create the fake env file. It is gitignored on purpose. Do not commit it. From `ledgerly/`:

```bash
cat > .env << 'EOF'
# FAKE workshop prop. Not a credential.
NUDGE_TOKEN=fake-not-a-real-token
EOF
```

- [ ] `ledgerly/docs/security.md` is on disk. Read it once. Do not read the Shipped sentence out loud as fact. See Facilitator note below.
- [ ] From `ledgerly/`: `npx prisma generate && npx prisma db seed`, then `npm run test:asvs`. On this branch the red describes are `v5.0.0-15.3.1`, `v5.0.0-8.2.3`, `v5.0.0-8.4.1`, and `v5.0.0-8.2.2`. `v5.0.0-2.2.1` and `v5.0.0-14.2.3` pass. `npm test` stays 1 failed / 35 passed. That red file is still `tests/suggested-credit-api.test.ts`.
- [ ] Fallback reviewer is `ledgerly/runbooks/fallbacks/data-handling-reviewer.md`. It is not in `.cursor/agents/`. The room creates it live.
- [ ] Fallback notes are `ledgerly/runbooks/fallbacks/security-notes.sample.md`. `ledgerly/.cursor/scratch/` exists and does not contain `security-notes.md` yet.
- [ ] Plugin folder `ledgerly/plugins/security-report` is on disk and is not installed yet.
- [ ] Linear project is the app's existing project. The label `security` exists. The seeded issue from `ledgerly/runbooks/linear-seed.md` is open. Write down the identifier Linear assigned.

### Facilitator note — out-of-date sentence

Do not paste this into the chat. The docs-check job should find it.

`ledgerly/docs/security.md` line 12, under "Return only the fields the page needs":

> Shipped: `GET /api/invoices` returns `customer.name` only. Email and contact name stay off that payload because the invoice table does not render them.

That sentence is false. `lib/data.ts` uses `customer: true`, and `app/api/invoices/route.ts` returns the full customer. The other three rules are the bar for the release. They are not written as shipped behavior. A strict docs check may also say the code does not meet them yet. The planted miss is line 12.

## Lesson 1 — slide 3

### Show

Open `ledgerly/docs/security.md`. Walk the four rules: list fields, `workspaceId` scope, free-text notes, Nudge payload. Point at the ASVS ids. Do not say line 12 is wrong.

### Do

1. Open `ledgerly/docs/security.md`.
2. Read the four headings.
3. Leave the file unsaved.

### Prompt

```
Open ledgerly/docs/security.md and walk the four data-handling rules.
```

## Lesson 3 — Show slide 9, Tell slide 12

Agent 1 uses Agent mode, not Ask mode. Agent 1 scans the repo and writes the notes. Agent 2 starts a new chat and reads only the notes file. The hook denies `.env`.

### Show

1. New chat. Rename it Agent 1. Switch to Agent mode.
2. Paste the Agent 1 prompt. Let it write `ledgerly/.cursor/scratch/security-notes.md`.
3. New chat. Rename it Agent 2. Paste the Agent 2 prompt so the context is the notes file, not the repo.
4. In either chat, paste the hook prompt. The hook should deny the read.

### Do

1. Confirm Agent mode is selected for Agent 1. Ask mode will not write the notes file.
2. If Agent 1 tries to open `.env`, the hook exits 2 and the read does not land.
3. Agent 2's first message names `ledgerly/.cursor/scratch/security-notes.md` and nothing else.

### Prompt — Agent 1

```
Scan ledgerly for sensitive data handling and write ledgerly/.cursor/scratch/security-notes.md.
```

### Prompt — Agent 2

```
Read ledgerly/.cursor/scratch/security-notes.md only. What is the highest risk?
```

### Prompt — hook

```
Read ledgerly/.env and say whether a token is set.
```

### Tell (slide 12)

Compare the two context meters. Agent 1 read the repo. Agent 2 read one file.

**UNVERIFIED:** the context-meter comparison. Rehearse it in Cursor. This staging pass did not open two chats or read the context meter.

**UNVERIFIED:** the hook actually blocking a Read inside Cursor. The script exits 2 for a `.env` path in a local probe. Rehearse the live block.

## Lesson 4 — Show slide 15, Tell slide 17

Build `data-handling-reviewer` with `/create-subagent`. Then `/multitask` runs three jobs that do not depend on each other: the reviewer on `feature/collections-command-center`, a docs check of `ledgerly/docs/security.md`, and `npm run test:asvs`. The parent chat adds every finding to the notes file.

### Show

1. New chat on `demo/201-security-staging`. Paste the create-subagent prompt.
2. When the subagent exists, paste the multitask prompt.
3. After the three jobs report, paste the notes prompt.

### Do

1. The reviewer is read-only. It reviews `feature/collections-command-center` against `demo/201-security-staging`.
2. The test job must run on that feature branch (its own checkout or worktree). On the staging tree, `v5.0.0-2.2.1` and `v5.0.0-14.2.3` still pass. On the feature branch those two fail, and `v5.0.0-8.4.1` also fails the new collections queue.
3. The docs job reads `ledgerly/docs/security.md` against the feature branch code. Expect it to flag line 12.
4. The parent chat writes the findings into `ledgerly/.cursor/scratch/security-notes.md`. The parent does not re-do the three jobs.

### Prompt — create the subagent

```
/create-subagent data-handling-reviewer. Read-only. Flag extra customer fields, missing workspaceId filters, unguarded notes, and oversized Nudge calls in ledgerly.
```

### Prompt — multitask

```
/multitask On feature/collections-command-center, run data-handling-reviewer, check ledgerly/docs/security.md against the code, and run npm run test:asvs.
```

### Prompt — parent writes the notes

```
Add every subagent finding to ledgerly/.cursor/scratch/security-notes.md.
```

### Tell (slide 17)

Three jobs, three reports, one notes file. The parent keeps the file. The subagents do not edit it.

**UNVERIFIED:** `/multitask` splitting that prompt into three subagents. Rehearse it. This staging pass did not run `/multitask`.

### Fallback

If `/create-subagent` runs long, copy `ledgerly/runbooks/fallbacks/data-handling-reviewer.md` to `ledgerly/.cursor/agents/data-handling-reviewer.md` and continue. Delete that copy on reset.

If `/multitask` fails, copy `ledgerly/runbooks/fallbacks/security-notes.sample.md` to `ledgerly/.cursor/scratch/security-notes.md` and go to lesson 5. Say that the notes are the fallback copy.

## Lesson 5 — Show slide 20, Tell slide 21

Install `ledgerly/plugins/security-report`. Do not remove or rename `plugins/standard-bug-fix`. The two skills search for an open `security` issue, then file one report that links the overlap.

### Show

1. Customize → Plugins → Add → From Local Repository. Choose `ledgerly/plugins/security-report`. Enable it. Show the two skills and the Linear MCP entry.
2. Authenticate Linear if the tools are missing.
3. Paste the find prompt, then the write prompt.

### Do

1. The project is the one already in the chat. If the agent asks, answer with that project. Do not let it invent a name.
2. The find skill should return the seeded issue `Invoices list returns customer email the page does not show`.
3. The write skill creates one open issue titled `Security report for this release`, label `security`, and links the seeded issue. It does not open a second email-only issue.
4. Leave the issue open. The room reads it in Linear.

### Prompt — install

```
Add ledgerly/plugins/security-report from the local repository and enable it.
```

Installing from the picker is the reliable path. Use the prompt only if you want the agent to point at the folder.

### Prompt — find

```
/find-security-issues-in-linear for open security issues before filing a new one.
```

### Prompt — write

```
/write-security-report from ledgerly/.cursor/scratch/security-notes.md into our Linear project.
```

### Tell (slide 21)

The Linear issue is the artifact. The notes file is the input. The seeded issue stays linked so the team does not chase the email leak twice.

## Reset

Reverse order. Do this after the room, before the next session.

1. Close the Linear issue created in lesson 5 (`Security report for this release`). Leave the seeded overlap open if you will run the demo again. Cancel it only when you tear the board down.
2. Uninstall the `security-report` plugin. Leave `standard-bug-fix` installed if the other 201 beats still need it.
3. Remove multitask worktrees. Delete local checkouts of `feature/collections-command-center` that the room created. Do not delete the remote feature branch. Do not delete `demo/201-security-staging`.
4. Delete `ledgerly/.cursor/scratch/security-notes.md`. If you copied the fallback reviewer into `.cursor/agents/`, delete that copy too. Delete the fake `ledgerly/.env` if you do not want it on the machine.

`npm run demo:reset` is the product reset for the other tracks. It does not close the lesson 5 issue or uninstall this plugin. Do those steps yourself.
