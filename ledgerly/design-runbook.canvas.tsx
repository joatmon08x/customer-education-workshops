import {
  Button,
  Callout,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  Code,
  Divider,
  Grid,
  H1,
  H2,
  H3,
  Row,
  Spacer,
  Stack,
  Stat,
  Text,
  useState,
} from "cursor/canvas";

const OVERDUE_BOOK_FRAME = "https://www.figma.com/design/qLGoC5itCkPFzrUuShEKwJ?node-id=5-100";
const CUSTOMER_DETAIL_FRAME = "https://www.figma.com/design/qLGoC5itCkPFzrUuShEKwJ?node-id=15-271";
const RECORD_PAYMENT_FRAME = "https://www.figma.com/design/qLGoC5itCkPFzrUuShEKwJ?node-id=17-397";
const BACKUP_PNG = "ledgerly/public/images/ccc-frame-backup.png";
const BRANCH = "demo/delete-me-collections-command-center-prototype";

const PLACEHOLDERS: { token: string; value: string; note?: string }[] = [
  { token: "<overdue-book-frame>", value: OVERDUE_BOOK_FRAME },
  { token: "<customer-detail-frame>", value: CUSTOMER_DETAIL_FRAME },
  { token: "<record-payment-frame>", value: RECORD_PAYMENT_FRAME },
  { token: "<demo-branch>", value: BRANCH },
  { token: "<backup-png>", value: BACKUP_PNG, note: "(untracked local export)" },
];

const PLACEHOLDER_MAPPINGS = PLACEHOLDERS.map(
  (item) => `${item.token} = ${item.value}${item.note ? ` ${item.note}` : ""}`,
).join("\n");

const PREFLIGHT = [
  "Open `ledgerly/` on a clean `main` branch (`git status` clean, no leftover `<demo-branch>`).",
  "Confirm `ledgerly/.cursor/rules/ledgerly-design-system.mdc` does not exist yet (created live in Step 4).",
  "Run `npm install && npm run db:reset`, start `npm run dev`, and confirm `http://localhost:43173/collections` loads with the four seeded overdue invoices.",
  "Confirm Figma MCP is connected in Settings > MCPs with read and edit access to Figma file `qLGoC5itCkPFzrUuShEKwJ`, and save a named Figma version checkpoint (`Pre-demo baseline`) before the session.",
  "Re-export the current Figma frames to `<backup-png>` (keep untracked outside `main`) in case Figma MCP is slow or offline.",
  "Verify `gh auth status` if you plan to run Step 11b live.",
  "Open a fresh chat named `Design 1 Explore` and set it to Ask mode.",
];

const RESET_COMMANDS = [
  "git checkout -- .",
  "git clean -fd app/customers .cursor/rules/ledgerly-design-system.mdc .cursor/skills/audit-design-drift .cursor/plans/collections-command-center.md docs/handoff-collections-command-center.md public/images/ccc-frame-backup.png",
  "git checkout main",
  `git branch -D ${BRANCH}`,
  "npm run demo:reset",
].join("\n");

const RESET_FOLLOWUP = [
  "Close and delete the `[demo-delete-me]` draft PR and remote branch on GitHub (if Step 11b ran).",
  "Restore Figma file `qLGoC5itCkPFzrUuShEKwJ` from the `Pre-demo baseline` version checkpoint.",
];

const FALLBACKS = [
  "Step 2 (`loading.tsx` skipped, saves about one minute): Run `Read @ledgerly/app/collections/loading.tsx and explain its loading state.`",
  "Step 3 (Figma MCP offline or slow, saves about two minutes): Use the Step 3 fallback prompt, which compares the backup PNG at `ledgerly/public/images/ccc-frame-backup.png` instead of the live Figma frames.",
  "Step 8 (Batch edits unavailable, saves about one minute): Enter the three notes directly in `Design 2 Prototype`.",
  "Step 10 (Figma MCP read-only or skipped for time, saves about three minutes): Keep Agent's proposed token and copy delta checklist or post it as a Figma comment.",
  "Step 11b (GitHub offline or skipped for time, saves about two minutes): Skip Step 11b and present `ledgerly/docs/handoff-collections-command-center.md` locally.",
];

const OUT_OF_SCOPE = [
  "No database schema changes: Collection notes, Nudge activity, and recorded payments stay in client-side state during the demo so Prisma migrations do not slow down the live build.",
  "No Ask mode file writes: Step 3 switches `Design 1 Explore` from Ask mode to Agent mode before Step 4 runs `/create-rule`.",
];

const UNVERIFIED = [
  "Figma file `qLGoC5itCkPFzrUuShEKwJ` frames, edit permissions, and version-history restore: Confirm `<overdue-book-frame>` (`node-id=5-100`), `<customer-detail-frame>` (`node-id=15-271`), and `<record-payment-frame>` (`node-id=17-397`) load via Figma MCP, confirm whether Step 10 uses `use_figma` (edit in place) or `generate_figma_design` (Code to Canvas), and verify you can restore the `Pre-demo baseline` version checkpoint.",
  "Design Mode (Annotate) toolbar and Batch edits: Confirm whether your installed build shows Annotate or Design Mode, and verify whether Batch edits keeps notes pinned when moving from `/collections` to `/customers/[id]` (if switching routes clears the batch, send Notes 1 and 2 on `/collections` first, then Note 3 on `/customers/[id]`, or use `Cmd+L`).",
  "End-to-end live run on `localhost:43173`: Confirm Step 7b builds cleanly within the live demo time budget and `ledgerly/app/customers/[id]/page.tsx` compiles with zero TypeScript errors.",
];

type PromptBlock = { label: string; text: string };

type RunbookStep = {
  id: string;
  title: string;
  chat?: string;
  mode?: string;
  say?: string;
  tell?: string;
  show?: string;
  dos?: readonly string[];
  prompt?: PromptBlock;
  fallbackPrompt?: PromptBlock;
  fallback?: string;
};

type RunbookSection = {
  title: string;
  slide: string;
  steps: readonly RunbookStep[];
};

type Children = Parameters<typeof Stack>[0]["children"];

const SECTIONS = [
  {
    title: "How do you understand a feature?",
    slide: "Slide 7 Demo: Explore an existing feature in the codebase with Agent.",
    steps: [
      {
        id: "1",
        title: "Show the current Overdue Book screen",
        chat: "None (Built-in Browser)",
        say: "Collections reps lose time jumping across screens to work overdue accounts, and designers wait days for engineering handoffs to test layout changes in the real app. Right now `/collections` is a flat list with no Customer Detail, no Nudge button, and no way to log activity.",
        tell: "Opening on the real running app establishes the problem in the user's words before we touch any tools.",
        show: "The flat list of four seeded overdue invoices, including Cobalt Goods (`INV-1043`, $249) and Silverpine Outfitters (`INV-1047`, $99).",
        dos: ["Go to `http://localhost:43173/collections` in the built-in browser."],
      },
      {
        id: "2",
        title: "Explain the existing screen and user interface (UI) states",
        chat: "Design 1 Explore",
        mode: "Ask",
        say: "In Ask mode, Agent reads the code without changing anything. We ask how Overdue Book works today, which shared components it uses, and every UI state.",
        tell: "Ask mode lets designers inspect real production code and edge states safely with zero risk of editing files.",
        show: "Agent summarizes the overdue query against `23 Aug 2026`, shared components (`PageHeader`, `EmptyState`, `InvoiceStatusBadge`, `Button`, `Card`), empty state, open-dispute text, and skeleton loading state.",
        dos: ["Enter and submit the prompt in `Design 1 Explore` while in Ask mode."],
        prompt: {
          label: "Prompt",
          text: "Explain how @ledgerly/app/collections/page.tsx works, what components it uses, and every UI state.",
        },
        fallbackPrompt: {
          label: "Fallback (if Agent skips `loading.tsx`)",
          text: "Read @ledgerly/app/collections/loading.tsx and explain its loading state.",
        },
      },
    ],
  },
  {
    title: "How do you share design context?",
    slide: "Slide 10 Demo: Connect design context and apply a design system rule.",
    steps: [
      {
        id: "3",
        title: "Compare the Figma frames to the product requirements document (PRD), tokens, and components",
        chat: "Design 1 Explore",
        mode: "Agent (switch from Ask to Agent)",
        say: "With Figma MCP connected, Agent reads our live frames and compares them against the product requirements document (PRD), `globals.css` tokens, and `components/ui`, flagging only what is new or mismatched.",
        tell: "Connecting Figma directly removes manual redlining and surfaces token or component gaps before prototyping starts.",
        show: "Agent lists matching tokens and primitives alongside net-new Collections components and any PRD mismatches.",
        dos: [
          "Switch `Design 1 Explore` from Ask mode to Agent mode.",
          "Submit the prompt referencing the three Collections Command Center frames in Figma.",
        ],
        prompt: {
          label: "Prompt",
          text: "Compare the Overdue Book, Customer Detail, and Record Payment frames in Figma to @ledgerly/prds/prd-01-collections-command-center.md, @ledgerly/app/globals.css, and @ledgerly/components/ui. List mismatches. Don't change anything.",
        },
        fallbackPrompt: {
          label: "Fallback (if Figma MCP is slow or offline, attach the backup PNG)",
          text: "Compare the backup PNG at ledgerly/public/images/ccc-frame-backup.png to @ledgerly/prds/prd-01-collections-command-center.md, @ledgerly/app/globals.css, and @ledgerly/components/ui. List mismatches. Don't change anything.",
        },
      },
      {
        id: "4",
        title: "Save a design system rule with `/create-rule`",
        chat: "Design 1 Explore",
        mode: "Agent",
        say: "Agent mode can write files, so we save our design system rule now. Every future build reuses `globals.css` tokens and `components/ui` instead of inventing hex colors.",
        tell: "Rules persist design system guardrails across chats so designers do not repeat token instructions.",
        show: "`ledgerly/.cursor/rules/ledgerly-design-system.mdc` saved in the repo.",
        dos: [
          "Submit the `/create-rule` prompt in `Design 1 Explore`.",
          "Open `ledgerly/.cursor/rules/ledgerly-design-system.mdc` to verify the saved rule.",
        ],
        prompt: {
          label: "Prompt",
          text: "/create-rule Save as ledgerly-design-system.mdc. Use @ledgerly/app/globals.css tokens and @ledgerly/components/ui components for all new UI. Never invent hex colors.",
        },
      },
    ],
  },
  {
    title: "How do you build a prototype?",
    slide: "Slide 13 Demo: Use Plan mode to approve an approach and build a prototype.",
    steps: [
      {
        id: "5",
        title: "Plan the prototype in Plan mode",
        chat: "Design 2 Prototype",
        mode: "Plan",
        say: "In Plan mode, Agent reads the PRD sections and our Figma frames, then asks clarifying questions before editing a single file.",
        tell: "Starting a fresh chat in Plan mode keeps context focused and lets designers steer architecture before code is written.",
        show: "Agent proposes a plan covering Overdue Book, Customer Detail, Send Nudge, and Record Payment, and asks clarifying questions.",
        dos: [
          "Open a new chat named `Design 2 Prototype`.",
          "Switch to Plan mode (`Shift+Tab`).",
          "Submit the planning prompt.",
        ],
        prompt: {
          label: "Prompt",
          text: "Plan the Collections prototype from @ledgerly/prds/prd-01-collections-command-center.md sections 6.1, 6.3, and 6.4, <overdue-book-frame>, <customer-detail-frame>, and <record-payment-frame>. Ask clarifying questions.",
        },
      },
      {
        id: "6",
        title: "Answer clarifying questions to set prototype boundaries",
        chat: "Design 2 Prototype",
        mode: "Plan",
        say: "We lock our prototype boundaries right in the plan: a new `/customers/[id]` route for Customer Detail, client-side state only, catalog amounts on Starter, Growth, and Scale, and dispute warnings.",
        tell: "Answering questions up front prevents unwanted database migrations and keeps the prototype fast and faithful to the catalog.",
        show: "The updated plan reflects the exact route, client-side state, plan pricing, and dispute warnings.",
        dos: ["Stay in Plan mode in `Design 2 Prototype` and submit the constraints."],
        prompt: {
          label: "Prompt",
          text: "Use /customers/[id] for Customer Detail from /collections rows, client-side state only, amounts on Starter, Growth, and Scale, and dispute warnings.",
        },
      },
      {
        id: "7a",
        title: "Save the approved plan",
        chat: "Design 2 Prototype",
        mode: "Plan",
        say: "We save the approved plan to `.cursor/plans/collections-command-center.md` so anyone on the team can inspect it.",
        tell: "Saving the plan creates a lightweight artifact engineers and designers can review alongside the branch.",
        show: "`.cursor/plans/collections-command-center.md` written to disk.",
        dos: ["Submit the prompt to save the plan before switching modes."],
        prompt: {
          label: "Prompt",
          text: "Save the approved plan to .cursor/plans/collections-command-center.md.",
        },
      },
      {
        id: "7b",
        title: "Build the prototype on a disposable branch",
        chat: "Design 2 Prototype",
        mode: "Agent (select Build to switch to Agent)",
        say: "Now Agent builds Overdue Book on `/collections` and Customer Detail at `/customers/[id]` on our disposable branch so we can walk through real interactions in the browser.",
        tell: "Building on a disposable branch keeps `main` clean while giving stakeholders a real interactive prototype instead of static slides.",
        show: "Working Overdue Book on `/collections` and Customer Detail on `/customers/[id]` with Send Nudge and Record Payment working in client-side state.",
        dos: [
          "Select Build to switch `Design 2 Prototype` to Agent mode.",
          "Submit the build prompt.",
          "Reload `http://localhost:43173/collections` in the built-in browser.",
          "Select Cobalt Goods (`INV-1043`) to open `/customers/[id]`, send a Nudge, and test Record Payment.",
        ],
        prompt: {
          label: "Prompt",
          text: "Build Overdue Book on @ledgerly/app/collections/page.tsx and Customer Detail at /customers/[id] on new branch <demo-branch>.",
        },
      },
    ],
  },
  {
    title: "How do you refine and hand off?",
    slide: "Slide 17 Demo: Refine the prototype in Design Mode and generate a handoff spec.",
    steps: [
      {
        id: "8",
        title: "Refine visually with Design Mode (Annotate)",
        chat: "Design 2 Prototype",
        mode: "Agent",
        say: "With Design Mode, we point directly at elements on both `/collections` and `/customers/[id]` and batch three visual notes instead of describing Cascading Style Sheets (CSS) selectors in chat.",
        tell: "Visual annotations let designers critique spacing, contrast, and hierarchy directly on the live app.",
        show: "Both routes update in place with tighter row padding, stronger overdue day-count contrast, and primary indigo Send Nudge emphasis.",
        dos: [
          "In the built-in browser on `http://localhost:43173/collections`, select Annotate (or Design Mode in builds older than 3.24.18) and turn on Batch edits (or use `Cmd+L` to queue notes into chat).",
          "Pin Note 1 on an Overdue Book row: `Tighten vertical padding so all four customers fit above the fold.`",
          "Pin Note 2 on the days-past-due label: `Increase text contrast and bold the overdue day count.`",
          "Select Cobalt Goods to go to `http://localhost:43173/customers/[id]` and pin Note 3 on the Send Nudge button: `Use primary indigo emphasis so it reads as the next action.`",
          "Select Send in the browser toolbar. (If you queued the notes into chat with `Cmd+L` instead of toolbar Send, submit the prompt below.)",
        ],
        prompt: {
          label: "Prompt (only if using `Cmd+L` instead of toolbar Send)",
          text: "Apply my three Design Mode notes to @ledgerly/app/collections/page.tsx and @ledgerly/app/customers/[id]/page.tsx.",
        },
      },
      {
        id: "9a",
        title: "Audit for design system drift",
        chat: "Design 2 Prototype",
        mode: "Agent",
        say: "Before syncing back to Figma or handing off, we audit both pages against `ledgerly-design-system.mdc` to surface any hardcoded colors or off-token spacing.",
        tell: "Separating audit from fix lets the designer review drift findings before any edits land.",
        show: "A concise list of any token or component drift across both files.",
        dos: ["Submit the audit prompt in `Design 2 Prototype`."],
        prompt: {
          label: "Prompt",
          text: "Audit @ledgerly/app/collections/page.tsx and @ledgerly/app/customers/[id]/page.tsx against ledgerly-design-system.mdc. List any drift. Don't change files.",
        },
      },
      {
        id: "9a2",
        title: "Save the audit as a reusable skill",
        chat: "Design 2 Prototype",
        mode: "Agent",
        say: "Now that the audit works, we save it as a skill so the next audit runs with one command and the same concise output.",
        tell: "Turning a repeated check into a skill makes the drift audit repeatable for anyone on the design team.",
        show: "`ledgerly/.cursor/skills/audit-design-drift/SKILL.md` saved in the repo.",
        dos: [
          "Submit the `/create-skill` prompt in `Design 2 Prototype`.",
          "Open `ledgerly/.cursor/skills/audit-design-drift/SKILL.md` to verify the saved skill.",
        ],
        prompt: {
          label: "Prompt",
          text: "/create-skill Save as audit-design-drift. Audit @ledgerly/app/collections/page.tsx and @ledgerly/app/customers/[id]/page.tsx against ledgerly-design-system.mdc. Output a concise drift list grouped by file. Don't change files.",
        },
      },
      {
        id: "9b",
        title: "Fix the listed drift",
        chat: "Design 2 Prototype",
        mode: "Agent",
        say: "Now Agent replaces the listed drift with `globals.css` tokens and `components/ui` primitives.",
        tell: "Automated drift cleanup keeps prototype code aligned with production tokens before engineering handoff.",
        show: "Clean diff replacing off-token styles with shared tokens and UI primitives.",
        dos: ["Submit the fix prompt in `Design 2 Prototype`."],
        prompt: {
          label: "Prompt",
          text: "Fix the design-system drift you listed in @ledgerly/app/collections/page.tsx and @ledgerly/app/customers/[id]/page.tsx.",
        },
      },
      {
        id: "10",
        title: "Propose and approve Figma sync",
        chat: "Design 2 Prototype",
        mode: "Agent",
        say: "To close our design-to-code-to-design handoff package, Agent proposes the exact Figma updates first and waits for our approval before touching the shared file.",
        tell: "Adding an approval gate keeps shared Figma files safe while closing the loop between code refinements and design artifacts.",
        show: "Agent lists the proposed layout and copy updates, waits for approval, and updates the Figma frames once approved.",
        dos: [
          "Submit the proposal prompt in `Design 2 Prototype`.",
          "Review the proposed Figma edits with the room.",
          "Approve the updates so Agent writes to Figma.",
        ],
        prompt: {
          label: "Prompt",
          text: "Propose Figma updates to <overdue-book-frame>, <customer-detail-frame>, and <record-payment-frame> matching @ledgerly/app/collections/page.tsx and @ledgerly/app/customers/[id]/page.tsx. Wait for my approval.",
        },
        fallback:
          "Keep the proposed token and copy delta list as a checklist (or post it as a Figma comment) and move to Step 11a.",
      },
      {
        id: "11a",
        title: "Write the engineering handoff spec",
        chat: "Design 2 Prototype",
        mode: "Agent",
        say: "Next, Agent writes an engineering handoff spec directly from our working code, covering every UI state and exact token.",
        tell: "Generating the spec from the working branch eliminates manual redlines and stale handoff docs.",
        show: "`ledgerly/docs/handoff-collections-command-center.md` with states, tokens, and component mapping.",
        dos: ["Submit the spec prompt in `Design 2 Prototype`."],
        prompt: {
          label: "Prompt",
          text: "Write a handoff spec with states and tokens to ledgerly/docs/handoff-collections-command-center.md.",
        },
      },
      {
        id: "11b",
        title: "Push the disposable branch and open a draft pull request (PR)",
        chat: "Design 2 Prototype",
        mode: "Agent",
        say: "Finally, Agent prepares to push our disposable branch and open a draft pull request titled `[demo-delete-me]`, pausing for our approval before writing to GitHub. In one session, Maya turned a flat overdue list into an interactive prototype, synced the Figma frames, and packaged a code-grounded handoff spec and draft PR, saving days of design-to-engineering back-and-forth.",
        tell: "What used to take days of redlines and review cycles now ships as one verified handoff package in under an hour.",
        show: "Draft PR opened on GitHub carrying the prototype, saved plan, design system rule, and handoff spec.",
        dos: [
          "Submit the PR prompt in `Design 2 Prototype`.",
          "Approve when Agent pauses before pushing to GitHub.",
        ],
        prompt: {
          label: "Prompt",
          text: 'Push <demo-branch> and draft a pull request (PR) titled "[demo-delete-me] Collections Command Center prototype". Wait for my approval first.',
        },
        fallback:
          "Skip Step 11b if GitHub push is unavailable; `ledgerly/docs/handoff-collections-command-center.md` from Step 11a is already saved locally.",
      },
    ],
  },
] as const satisfies readonly RunbookSection[];

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="secondary"
      onClick={() => {
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard
            .writeText(text)
            .then(() => setCopied(true))
            .catch(() => setCopied(false));
        }
      }}
    >
      {copied ? "Copied" : "Copy"}
    </Button>
  );
}

function Prompt({ label, text }: { label: string; text: string }) {
  return (
    <Stack gap={6}>
      <Row gap={8} align="center">
        <Text size="small" tone="secondary" weight="semibold">
          {label}
        </Text>
        <Spacer />
        <CopyButton text={text} />
      </Row>
      <Code style={{ display: "block", whiteSpace: "pre-wrap", lineHeight: 1.5 }}>{text}</Code>
    </Stack>
  );
}

function isTextChild(children: Children): children is string | number {
  return typeof children === "string" || typeof children === "number";
}

function Field({ label, children }: { label: string; children: Children }) {
  return (
    <Stack gap={4}>
      <Text size="small" tone="tertiary" weight="semibold">
        {label}
      </Text>
      {isTextChild(children) ? <Text>{children}</Text> : children}
    </Stack>
  );
}

function ChatBox({ label, children }: { label: string; children: string }) {
  return (
    <Stack gap={6}>
      <Text size="small" tone="secondary" weight="semibold">
        {label}
      </Text>
      <Code style={{ display: "block", whiteSpace: "pre-wrap", lineHeight: 1.5 }}>{children}</Code>
    </Stack>
  );
}

function Step({ n, title, children }: { n: string; title: string; children: Children }) {
  return (
    <Stack gap={12}>
      <H3>{`Step ${n} · ${title}`}</H3>
      {children}
    </Stack>
  );
}

function Section({ title, slide, children }: { title: string; slide: string; children: Children }) {
  return (
    <Stack gap={20}>
      <Stack gap={4}>
        <H2>{title}</H2>
        <Text size="small" tone="tertiary">
          {slide}
        </Text>
      </Stack>
      {children}
    </Stack>
  );
}

function DoList({ lines }: { lines: readonly string[] }) {
  return (
    <Stack gap={6}>
      {lines.map((line) => (
        <Text key={line}>{line}</Text>
      ))}
    </Stack>
  );
}

function RunbookStepView({ step }: { step: RunbookStep }) {
  return (
    <Step n={step.id} title={step.title}>
      {step.chat ? <ChatBox label="Chat">{step.chat}</ChatBox> : null}
      {step.mode ? <ChatBox label="Mode">{step.mode}</ChatBox> : null}
      {step.say ? <Field label="Say">{step.say}</Field> : null}
      {step.tell ? <Field label="Tell">{step.tell}</Field> : null}
      {step.show ? <Field label="Show">{step.show}</Field> : null}
      {step.dos ? (
        <Field label="Do">
          {step.dos.length === 1 ? step.dos[0] : <DoList lines={step.dos} />}
        </Field>
      ) : null}
      {step.prompt ? <Prompt label={step.prompt.label} text={step.prompt.text} /> : null}
      {step.fallbackPrompt ? (
        <Prompt label={step.fallbackPrompt.label} text={step.fallbackPrompt.text} />
      ) : null}
      {step.fallback ? <Field label="Fallback">{step.fallback}</Field> : null}
    </Step>
  );
}

export default function DesignRunbook() {
  const [checked, setChecked] = useState<boolean[]>(PREFLIGHT.map(() => false));
  const stepCount = SECTIONS.reduce((count, section) => count + section.steps.length, 0);

  return (
    <Stack gap={32}>
      <Stack gap={8}>
        <H1>Grok Build for Designers: Collections Command Center demo runbook</H1>
        <Field label="Persona">Maya Chen, Senior Product Designer at Ledgerly</Field>
        <Field label="Target user">Avery Quinn, Collections Specialist</Field>
        <Field label="Repo">`xai-org/customer-education-workshops` (`ledgerly/` on `main`)</Field>
        <Field label="Problem">
          Collections reps lose time jumping across screens to work overdue accounts, and designers wait days for
          engineering handoffs to test layout and token changes in the real app.
        </Field>
        <Field label="Outcome">
          One unified design-to-code-to-design handoff package: a working Overdue Book and Customer Detail prototype on
          a disposable branch, a handoff spec grounded in code, synced Figma frames, and a draft pull request (PR).
        </Field>
      </Stack>

      <Grid columns={4} gap={16}>
        <Stat value={String(stepCount)} label="Steps" />
        <Stat value="2" label="Agent chats" />
        <Stat value="3" label="Figma frames" />
        <Stat value="2" label="External tools" />
      </Grid>

      <Callout tone="info" title="Branch and PR naming">
        Branch and PR names follow the workspace rule `disposable-demo-prs.mdc`, so the post-demo reset can find them.
        The prototype branch is `{BRANCH}`. The draft PR title starts with `[demo-delete-me]`.
      </Callout>

      <Card>
        <CardHeader>Locked placeholders and values</CardHeader>
        <CardBody>
          <Stack gap={16}>
            <Row gap={8} align="center">
              <Text size="small" tone="secondary" weight="semibold">
                All mappings
              </Text>
              <Spacer />
              <CopyButton text={PLACEHOLDER_MAPPINGS} />
            </Row>
            {PLACEHOLDERS.map((item) => (
              <Stack key={item.token} gap={6}>
                <Row gap={8} align="center">
                  <Code>{item.token}</Code>
                  <Spacer />
                  <CopyButton text={item.value} />
                </Row>
                <Code style={{ display: "block", whiteSpace: "pre-wrap", lineHeight: 1.5 }}>{item.value}</Code>
                {item.note ? (
                  <Text size="small" tone="tertiary">
                    {item.note}
                  </Text>
                ) : null}
              </Stack>
            ))}
          </Stack>
        </CardBody>
      </Card>

      <Stack gap={8}>
        <H2>Tools used</H2>
        <Text>Two external tools (within the two-tool cap):</Text>
        <Text>
          1. Figma Model Context Protocol (MCP): Reads the three staged frames in Steps 3 and 5 and proposes layout and
          copy updates in Step 10.
        </Text>
        <Text>
          {`2. GitHub (\`gh\` CLI or GitHub MCP): Pushes \`<demo-branch>\` and opens the draft pull request (PR) in Step 11b.`}
        </Text>
        <Text>
          Built-in Grok Build features used (not counted against the two-tool cap): Ask mode, Plan mode, Agent mode,
          `/create-rule`, and the built-in browser with Design Mode (Annotate).
        </Text>
      </Stack>

      <Card>
        <CardHeader>Pre-flight</CardHeader>
        <CardBody>
          <Stack gap={10}>
            {PREFLIGHT.map((item, i) => (
              <Checkbox
                key={item}
                checked={checked[i]}
                onChange={(value) => setChecked((prev) => prev.map((c, j) => (j === i ? value : c)))}
                label={<Text as="span">{item}</Text>}
              />
            ))}
          </Stack>
        </CardBody>
      </Card>

      {SECTIONS.map((section) => (
        <Section key={section.title} title={section.title} slide={section.slide}>
          {section.steps.flatMap((step, index) => {
            const view = <RunbookStepView key={step.id} step={step} />;
            return index === 0 ? [view] : [<Divider key={`${step.id}-divider`} />, view];
          })}
        </Section>
      ))}

      <Stack gap={8}>
        <H2>Fallbacks summary</H2>
        {FALLBACKS.map((item) => (
          <Text key={item}>{item}</Text>
        ))}
      </Stack>

      <Card>
        <CardHeader>Post-demo reset</CardHeader>
        <CardBody>
          <Stack gap={12}>
            <Row gap={8} align="center">
              <Text size="small" tone="secondary" weight="semibold">
                Commands
              </Text>
              <Spacer />
              <CopyButton text={RESET_COMMANDS} />
            </Row>
            <Code style={{ display: "block", whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{RESET_COMMANDS}</Code>
            {RESET_FOLLOWUP.map((item, index) => (
              <Text key={item}>{`${index + 1}. ${item}`}</Text>
            ))}
          </Stack>
        </CardBody>
      </Card>

      <Stack gap={8}>
        <H2>Not possible or out of scope</H2>
        {OUT_OF_SCOPE.map((item) => (
          <Text key={item}>{item}</Text>
        ))}
      </Stack>

      <Stack gap={8}>
        <H2>Unverified items (confirm in live rehearsal)</H2>
        {UNVERIFIED.map((item, index) => (
          <Text key={item}>{`${index + 1}. ${item}`}</Text>
        ))}
      </Stack>
    </Stack>
  );
}
