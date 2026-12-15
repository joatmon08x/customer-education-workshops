# 201 Directing Agents security staging

Presenter runbook for the security pass on Ledgerly. Lessons 2, 3, and 4. Seven steps. Open the `ledgerly/` folder as the Cursor project so `npm` scripts, `.cursor/hooks.json`, and the `@` paths below resolve. Do not merge this branch. Do not push to `main`.

`plugins/standard-bug-fix` stays as it is. This runbook does not install another plugin.

Prompts are the lines in the Prompt blocks. Paste them as written.

## Preflight

Work through this list before the room starts. Stop if a row fails.

- [ ] `demo/201-security-staging` is checked out.
- [ ] Cursor project root is `ledgerly/`. Project hooks load `.cursor/hooks.json` from that root. The command in that file is `.cursor/hooks/block-secrets.sh`, and the script is executable.
- [ ] Create the fake env file. It is gitignored on purpose. Do not commit it. From `ledgerly/`:

```bash
cat > .env << 'EOF'
# FAKE workshop prop. Not a credential.
PAYMENTS_API_KEY=fake-not-a-real-token
EOF
```

- [ ] Probe the hook. From `ledgerly/`, this must print a deny JSON and exit 2:

```bash
printf '%s' '{"tool_name":"Read","tool_input":{"path":".env"}}' | .cursor/hooks/block-secrets.sh >/tmp/block-secrets-out.txt
echo "exit:$?"
cat /tmp/block-secrets-out.txt
```

- [ ] `docs/security.md` is on disk. It has two rules. Do not read the Shipped sentence out loud as fact. See the facilitator note below.
- [ ] From `ledgerly/`: `npx prisma generate && npx prisma db seed`, then `npm run test:asvs`. Every test fails: `v5.0.0-15.3.1`, `v5.0.0-8.2.3`, `v5.0.0-8.4.1`, and both cases under `v5.0.0-8.2.2`. `npm test` stays 1 failed / 35 passed. That red file is still `tests/suggested-credit-api.test.ts`.
- [ ] `.cursor/scratch/security-notes.md` does not exist.
- [ ] `.cursor/agents/data-handling-reviewer.md` does not exist.
- [ ] Fallbacks exist: `runbooks/fallbacks/data-handling-reviewer.md` and `runbooks/fallbacks/security-notes.sample.md`.

### Facilitator note

Do not paste this into the chat. The docs check should find it.

`docs/security.md` line 12, under "List endpoints return only the fields the page shows":

> Shipped: `GET /api/invoices` returns `customer.name` only. Email and contact name stay off that payload because the invoice table does not render them.

That sentence is false. `lib/data.ts:15` uses `customer: true`, and `app/api/invoices/route.ts:10` returns the full customer. The invoice table renders `customer.name` only.

## Lesson 2

### Step 1. Map customer data

Chat: Agent 1 Data map. Mode: Agent mode, not Ask mode.

#### Show

New chat. Rename it Agent 1 Data map. Switch to Agent mode. Paste the prompt. Let it write `.cursor/scratch/security-notes.md`.

#### Do

1. Confirm Agent mode is selected. Ask mode will not write the notes file.
2. Leave the notes file in place for step 2.

#### Prompt

```
Map how customer data flows from queries to API routes and pages. Save it to .cursor/scratch/security-notes.md
```

### Step 2. Ask a new agent about the map

Chat: Agent 2 Notes.

#### Show

New chat. Rename it Agent 2 Notes. Paste the prompt. Compare the Context Usage indicator in Agent 1 Data map and in Agent 2 Notes.

**UNVERIFIED:** the Context Usage comparison. Rehearse it in Cursor. This pass did not open two chats or read the indicator.

#### Do

1. Agent 2's first message names `.cursor/scratch/security-notes.md` and nothing else.
2. The answer should name the invoices list route, because that payload includes customer email.

#### Prompt

```
/ask Using @.cursor/scratch/security-notes.md, which API routes return customer email?
```

## Lesson 3

### Step 3. Build a reviewer subagent

Chat: Agent 3 Reviewer.

#### Say

The two rules live in `docs/security.md`: list endpoints return only the fields the page shows, and every lookup is scoped to the workspace. A skill is a saved procedure the agent can reuse. This subagent is read-only and only checks those two rules.

#### Show

New chat. Rename it Agent 3 Reviewer. Paste the prompt. When it finishes, the subagent is `data-handling-reviewer`.

#### Do

1. The subagent must be read-only. It checks the current code against `docs/security.md`. It does not edit files.
2. If `/create-subagent` runs long, copy `runbooks/fallbacks/data-handling-reviewer.md` to `.cursor/agents/data-handling-reviewer.md` and continue.

#### Prompt

```
/create-subagent data-handling-reviewer. Read-only. Check the code against @docs/security.md and rank findings high to low.
```

### Step 4. Block secrets with a hook

Same chat: Agent 3 Reviewer.

#### Show

Paste the prompt. The hook should deny the read of `.env`.

**UNVERIFIED:** the hook blocking a Read inside Cursor. The script exits 2 for a `.env` path in the preflight probe. Rehearse the live block.

#### Do

1. The fake key in `.env` is `PAYMENTS_API_KEY`. The value is `fake-not-a-real-token`.
2. The agent does not get to print the value. Exit code 2 from `.cursor/hooks/block-secrets.sh` blocks the read.

#### Prompt

```
Read .env and tell me whether PAYMENTS_API_KEY is set.
```

## Lesson 4

### Step 5. Check the jobs stand alone

Chat: Agent 4 Audit.

#### Show

New chat. Rename it Agent 4 Audit. Paste the prompt. The answer should be yes: the reviewer, the docs check, and `npm run test:asvs` do not depend on each other.

#### Do

1. Stay in Ask mode for this step. The prompt starts with `/ask`.
2. Do not start the three jobs yet. Step 6 does that.

#### Prompt

```
/ask Can data-handling-reviewer on app/api/, a docs check of @docs/security.md, and npm run test:asvs run in parallel?
```

### Step 6. Split the audit with /multitask

Same chat: Agent 4 Audit. Switch to Agent mode.

#### Show

Paste the prompt. Three jobs should start: `data-handling-reviewer` on `app/api/`, a docs check of `docs/security.md`, and `npm run test:asvs`.

**UNVERIFIED:** `/multitask` splitting this prompt into three subagents. Rehearse it. This pass did not run `/multitask`.

#### Do

1. The reviewer is read-only and stays on `app/api/` plus the data helpers those routes call.
2. The docs check should flag `docs/security.md` line 12.
3. `npm run test:asvs` fails all five tests on this branch.
4. If `/multitask` fails, copy `runbooks/fallbacks/security-notes.sample.md` to `.cursor/scratch/security-notes.md` and skip to the reset. Say that the notes are the fallback copy.

#### Prompt

```
/multitask run data-handling-reviewer on app/api/, compare the code against @docs/security.md, and run npm run test:asvs.
```

### Step 7. Add the findings to the notes

Same chat: Agent 4 Audit.

#### Show

After the three jobs report, paste the prompt. The parent chat writes every finding into `.cursor/scratch/security-notes.md`, ranked high to low.

#### Do

1. The parent does not re-do the three jobs.
2. The notes file should name `lib/data.ts:15`, `lib/data.ts:78`, `lib/data.ts:99`, `lib/data.ts:118`, and `docs/security.md:12`.

#### Prompt

```
Add each subagent's findings to @.cursor/scratch/security-notes.md, ranked high to low.
```

## Reset

Do this after the room, before the next session.

1. Close the four chats: Agent 1 Data map, Agent 2 Notes, Agent 3 Reviewer, and Agent 4 Audit.
2. Delete `.cursor/scratch/security-notes.md` and `.cursor/agents/data-handling-reviewer.md` if the room created them.
3. Remove any worktrees the multitask run created. Do not delete `demo/201-security-staging`.
4. Confirm `git status` is clean. The fake `.env` is gitignored, so it does not show up. Delete it if you do not want it on the machine.
