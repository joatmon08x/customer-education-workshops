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

const FIGMA_FRAME_URL = "https://www.figma.com/design/qLGoC5itCkPFzrUuShEKwJ?node-id=5-100";
const FIGMA_CUSTOMER_URL = "https://www.figma.com/design/qLGoC5itCkPFzrUuShEKwJ?node-id=15-271";
const BACKUP_PNG = "ledgerly/public/images/ccc-frame-backup.png";
const BRANCH = "demo/delete-me-collections-command-center-prototype";

const PREFLIGHT = [
  "Open `ledgerly/` on a clean `main` branch with the corrected PRD committed and `npm run dev` running at `http://localhost:43173/collections`.",
  "Confirm `ledgerly/.cursor/rules/ledgerly-design-system.mdc` does not exist yet.",
  "Confirm Figma MCP is connected in Settings > MCPs with access to `Ledgerly - Design System & Collections`.",
  `Frame URLs are set to \`${FIGMA_FRAME_URL}\` (Overdue Book) and \`${FIGMA_CUSTOMER_URL}\` (Customer Detail).`,
  "Open a fresh Agent chat and rename it `Design 1 Explore`.",
];

const RESET_COMMANDS = [
  "cd ledgerly",
  "git checkout main",
  `git branch -D ${BRANCH}`,
  "git clean -fd -- .cursor/rules/ledgerly-design-system.mdc .cursor/plans/ docs/",
  "npm run demo:reset",
].join("\n");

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

type Children = Parameters<typeof Stack>[0]["children"];

function Field({ label, children }: { label: string; children: Children }) {
  return (
    <Stack gap={4}>
      <Text size="small" tone="tertiary" weight="semibold">
        {label}
      </Text>
      <Text>{children}</Text>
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

function Step({ n, title, children }: { n: number; title: string; children: Children }) {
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

export default function DesignRunbook() {
  const [checked, setChecked] = useState<boolean[]>(PREFLIGHT.map(() => false));

  return (
    <Stack gap={32}>
      <Stack gap={8}>
        <H1>Grok Build for Designers: Collections Command Center</H1>
        <Text tone="secondary">
          Persona: Maya Chen, Senior Product Designer at Ledgerly. User: Avery Quinn, Collections Specialist. Goal:
          design and prototype the Collections Command Center on `/collections` in `ledgerly/` so Avery can review
          overdue customers, open one customer, log collection notes, send a Nudge reminder, and record a full catalog payment in one
          workspace.
        </Text>
      </Stack>

      <Grid columns={3} gap={16}>
        <Stat value="11" label="Steps" />
        <Stat value="2" label="Agent chats" />
        <Stat value="2" label="Figma frames" />
      </Grid>

      <Callout tone="info" title="Branch and PR naming">
        Branch and PR names follow the workspace rule `disposable-demo-prs.mdc`, so the post-demo reset can find them.
        The prototype branch is `{BRANCH}`.
      </Callout>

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

      <Section title="How do you understand a feature?" slide="Slide 7 · Explore an existing feature in the codebase with Agent">
        <Step n={1} title="Show the current Collections page">
          <Field label="Do">Go to `http://localhost:43173/collections` in the built-in browser.</Field>
          <Field label="What you see">
            A flat list of four seeded overdue invoices: Alder BioSystems (`INV-2003`), Blue Harbor Bank (`INV-2009`),
            Cobalt Goods (`INV-1043`, $249), and Silverpine Outfitters (`INV-1047`, $99). No overdue book summary, no
            collection notes, no Nudge button, and no activity timeline.
          </Field>
        </Step>
        <Divider />
        <Step n={2} title="Ask Agent to explain the screen, components, and UI states">
          <ChatBox label="Chat">Design 1 Explore</ChatBox>
          <ChatBox label="Mode">Ask</ChatBox>
          <Prompt
            label="Prompt"
            text="Explain how @ledgerly/app/collections/page.tsx works, what components it uses, and every UI state."
          />
          <Field label="What you see">
            Agent explains the overdue query against `23 Aug 2026`, the shared components (`PageHeader`, `EmptyState`,
            `InvoiceStatusBadge`, `Button`, `Card`), the empty state, the open-dispute indicator, and the skeleton
            loading state in `ledgerly/app/collections/loading.tsx`.
          </Field>
          <Prompt
            label="Fallback, if Agent skips loading.tsx"
            text="Also check @ledgerly/app/collections/loading.tsx for the loading state."
          />
        </Step>
      </Section>

      <Section title="How do you share design context?" slide="Slide 10 · Connect design context and apply a design system rule">
        <Step n={3} title="Pull the staged Figma frame and compare it to code tokens and components">
          <ChatBox label="Chat">Design 1 Explore</ChatBox>
          <Prompt
            label="Prompt"
            text={`Read Figma frames ${FIGMA_FRAME_URL} and ${FIGMA_CUSTOMER_URL} and compare them to @ledgerly/prds/prd-01-collections-command-center.md, @ledgerly/app/globals.css, and @ledgerly/components/ui.`}
          />
          <Field label="What you see">
            Agent reads the Overdue Book and Customer Detail frames through Figma MCP, maps color, spacing, and radius
            tokens to `ledgerly/app/globals.css`, matches existing UI Kit primitives (`Card`, `Badge`, `Button`,
            `Table`, `Textarea`, `KpiCard`, `PageHeader`), and flags the net-new Collections components (`CustomerRow`,
            `InvoiceRow`, `BackLink`, and `PlanChip`).
          </Field>
          <Field label="Fallback">
            If Figma MCP stalls, skip the frames and run the same prompt against the PRD and the running app. If you
            use `{BACKUP_PNG}`, re-export it from the current frames first.
          </Field>
        </Step>
        <Divider />
        <Step n={4} title="Create a design system rule with /create-rule">
          <ChatBox label="Chat">Design 1 Explore</ChatBox>
          <Prompt
            label="Prompt"
            text="/create-rule Use @ledgerly/app/globals.css tokens and @ledgerly/components/ui components for all new UI. Never invent hex colors."
          />
          <Field label="What you see">
            Grok Build saves a new rule under `ledgerly/.cursor/rules/`. Open it, then rename it to
            `ledgerly-design-system.mdc` if it saves under a different name.
          </Field>
        </Step>
      </Section>

      <Section title="How do you build a prototype?" slide="Slide 13 · Use Plan mode to approve an approach and build a prototype">
        <Step n={5} title="Plan the prototype in Plan mode">
          <ChatBox label="Chat">New chat named Design 2 Prototype. Switch to Plan mode with Shift+Tab. Context from Design 1 Explore does not carry over, so the prompt passes the frame URLs directly.</ChatBox>
          <Prompt
            label="Prompt"
            text={`Plan the Collections prototype from @ledgerly/prds/prd-01-collections-command-center.md sections 6.1 and 6.4 and these Figma frames: ${FIGMA_FRAME_URL} (Overdue Book) and ${FIGMA_CUSTOMER_URL} (Customer Detail). The overdue book is @ledgerly/app/collections/page.tsx, and Customer Detail is a new route. Ask clarifying questions, including the open questions in section 10.`}
          />
          <Field label="What you see">
            Agent reads the PRD, both frames, and the current page, then asks clarifying questions on the Customer Detail
            route, open-dispute handling, and the payment method list before it edits any files.
          </Field>
        </Step>
        <Divider />
        <Step n={6} title="Answer the clarifying questions to set prototype boundaries">
          <ChatBox label="Chat">Design 2 Prototype</ChatBox>
          <Prompt
            label="Prompt"
            text="Build Customer Detail at a /customers/[id] route, opened by selecting a row on /collections. Use client-side prototype state with no database changes. Show amounts on Starter, Growth, and Scale. Treat an open dispute as a warning only."
          />
          <Field label="What you see">
            The plan groups the seeded overdue invoices by customer and stores notes, Nudge, and payment confirmation in
            client-side state.
          </Field>
        </Step>
        <Divider />
        <Step n={7} title="Approve the plan and build on a feature branch">
          <ChatBox label="Chat">Design 2 Prototype (approve the plan or switch back to Agent mode)</ChatBox>
          <Prompt
            label="Prompt"
            text={`Save the plan and build the Overdue Book and Customer Detail on branch ${BRANCH}.`}
          />
          <Field label="What you see">
            Agent saves the plan under `ledgerly/.cursor/plans/`, creates branch `{BRANCH}`, and builds the prototype.
          </Field>
          <Field label="Verify in browser">
            Reload `http://localhost:43173/collections`. Select Cobalt Goods to open Customer Detail. Enter a collection
            note and select **Send Nudge**, then confirm both appear in the activity timeline. Open `INV-1043`, select
            **Record Payment**, confirm, and check that the invoice shows PAID and leaves the Overdue Book.
          </Field>
        </Step>
      </Section>

      <Section title="How do you refine and hand off?" slide="Slide 17 · Refine the prototype in Design Mode and generate a handoff spec">
        <Step n={8} title="Batch three visual notes in Design Mode and apply them">
          <Field label="Do">
            In the built-in browser on `http://localhost:43173/collections`, turn on Design Mode and attach three notes:
          </Field>
          <Stack gap={6}>
            <Text>1. Overdue Book row: `Tighten vertical padding so all four customers fit above the fold.`</Text>
            <Text>2. Send Nudge button on Customer Detail: `Use primary indigo emphasis so it reads as the next action.`</Text>
            <Text>3. Days-past-due label: `Increase text contrast and bold the overdue day count.`</Text>
          </Stack>
          <ChatBox label="Chat">Design 2 Prototype</ChatBox>
          <Prompt label="Prompt" text="Apply my three Design Mode notes to @ledgerly/app/collections/page.tsx and the Customer Detail route." />
          <Field label="What you see">
            The live prototype updates in place with tighter row spacing, primary indigo Nudge placement, and stronger
            overdue day-count contrast.
          </Field>
          <Field label="Fallback">
            If multi-note batching behaves differently in your build, enter the three notes directly in `Design 2
            Prototype`.
          </Field>
        </Step>
        <Divider />
        <Step n={9} title="Audit and redirect drift against your design system rule">
          <ChatBox label="Chat">Design 2 Prototype</ChatBox>
          <Prompt
            label="Prompt"
            text="Audit @ledgerly/app/collections/page.tsx and the Customer Detail route against the ledgerly-design-system rule and fix any drift."
          />
          <Field label="What you see">
            Agent finds any hardcoded hex colors, off-token spacing, or raw HTML controls and replaces them with
            `ledgerly/app/globals.css` tokens and `ledgerly/components/ui` primitives.
          </Field>
        </Step>
        <Divider />
        <Step n={10} title="Sync the refined layout and copy back to Figma">
          <Callout tone="warning" title="Unverified">
            Confirm Figma write permissions in rehearsal before you present this step.
          </Callout>
          <ChatBox label="Chat">Design 2 Prototype</ChatBox>
          <Prompt
            label="Prompt"
            text="Update the Overdue Book and Customer Detail Figma frames to match the refined @ledgerly/app/collections/page.tsx and customer route layouts and copy."
          />
          <Field label="What you see">
            Agent updates both staged Figma frames, or places synced variants beside them, through Figma MCP.
          </Field>
          <Field label="Fallback">
            If Figma MCP is read-only, ask Agent for a token and copy delta checklist, or post a comment on the Figma
            frame.
          </Field>
        </Step>
        <Divider />
        <Step n={11} title="Generate the engineering handoff spec and open a draft PR">
          <ChatBox label="Chat">Design 2 Prototype</ChatBox>
          <Prompt
            label="Prompt"
            text={`Write a handoff spec with states and tokens, then push branch ${BRANCH} and open a draft PR titled "[demo-delete-me] Collections Command Center prototype".`}
          />
          <Field label="What you see">
            Agent writes a handoff spec covering UI states, exact CSS tokens, component mapping, and the payment confirmation,
            then pushes the branch and opens a draft PR.
          </Field>
          <Prompt
            label="Fallback, if GitHub push is unavailable"
            text="Write a handoff spec with states and tokens to ledgerly/docs/handoff-collections-command-center.md."
          />
        </Step>
      </Section>

      <Card>
        <CardHeader>Post-demo reset</CardHeader>
        <CardBody>
          <Stack gap={12}>
            <Code style={{ display: "block", whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{RESET_COMMANDS}</Code>
            <Text>
              Close the draft PR on GitHub if one was opened. Restore both `Collections Command Center` frames in
              Figma from your `Pre-demo baseline` version checkpoint, if you made one.
            </Text>
          </Stack>
        </CardBody>
      </Card>
    </Stack>
  );
}
