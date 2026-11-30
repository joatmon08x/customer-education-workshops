import {
  Button,
  Card,
  CardBody,
  Checkbox,
  H1,
  H2,
  Row,
  Stack,
  Text,
  useCanvasState,
  useHostTheme,
  useState,
} from "cursor/canvas";

type Step = {
  id: string;
  title: string;
  meta: string;
  say: string;
  tell: string;
  show: string;
  doLines: string[];
  prompt?: string;
};
type Demo = {
  id: string;
  slide: string;
  title: string;
  open: string;
  steps: Step[];
  close: string;
  check: string;
};
type Fallback = { id: string; title: string; text: string; command?: string };
type CustomerPrompt = { id: string; title: string; text: string };
type PreflightState = Record<string, boolean>;

const RUNBOOK_TITLE = "Cloud Agents, Automations, and Projects Runbook";
const RUNBOOK_SUBTITLE = "Build Cloud Agents and Automations: Ledgerly sprint runbook";
const HERO = "Avery Quinn, Tech Lead at Ledgerly";
const GOAL =
  "Ship fixes for two sprint user interface (UI) bugs in parallel, fix a failing continuous integration (CI) check caused by the v2 dispute cap bug, automate pull request (PR) review and daily test coverage checks, and kick off the multi-PR Collections Command Center feature without blocking local engineering work.";
const STEEL_THREAD =
  "When Ledgerly's sprint backlog piles up with well-defined bugs, a failing CI check from the v2 dispute cap bug, unreviewed agent PRs, and a multi-PR Collections Command Center feature, the tech lead hands two UI bugs to parallel Cloud Agents, fixes the CI failure and automates PR review and test coverage with `/autopilot`, `/automate`, and the `Add test coverage` template with `Memories`, and launches a Project to coordinate the feature, finishing with green, reviewed PRs and an active multi-agent plan without blocking local work.";
const TOOLS_USED = "GitHub and Linear Model Context Protocol (MCP).";

const PREFLIGHT: { id: string; text: string }[] = [
  {
    id: "fork-files",
    text: "Confirm the presenter's forked `customer-education-workshops` repository has `ledgerly/.cursor/environment.json`, `ledgerly/.cursor/agents/change-reviewer.md`, and the CI workflow commit on `main` (`.github/workflows/` is not on upstream `xai-org/customer-education-workshops` `main`), with `ledgerly/tests/suggested-credit-api.test.ts` failing as the v2 dispute cap CI check.",
  },
  {
    id: "saved-build",
    text: "Go to `https://cursor.com/dashboard/cloud-agents` and confirm a green saved Build exists for the forked repository.",
  },
  {
    id: "stage-linear",
    text: "Run `stage-linear` on your Linear team so the invoice filtering bug, contrast bug, and nine Collections Command Center slices exist.",
  },
  {
    id: "permissions",
    text: "Confirm Linear MCP access for Cloud Agents and GitHub PR and CI permissions are active.",
  },
  {
    id: "backup-pr",
    text: "Pre-run one backup `Invoice Filter Fix` Cloud Agent PR with screenshot and red v2 dispute cap CI check.",
  },
  {
    id: "projects-on",
    text: "Confirm `Projects` is turned on in team settings and no leftover `Reviewer` or `Add test coverage` Automations are active.",
  },
];

const DEMOS: Demo[] = [
  {
    id: "demo-1",
    slide: "Slide 7",
    title: "Demo 1 - Run parallel Cloud Agents and review PRs",
    open: "We have well-defined sprint bugs ready to delegate. Instead of fixing them one by one on our laptop, we hand two of them to parallel Cloud Agents running in a prepared cloud environment.",
    steps: [
      {
        id: "1a",
        title: "Step 1a: Check the prepared Build and launch `Invoice Filter Fix`",
        meta: "Chat: `Invoice Filter Fix` | Surface: `cursor.com/dashboard/cloud-agents` and Desktop `Agents Window > Cloud` | Mode: `Agent`",
        say: "Because our backlog has well-defined bugs with clear verification, we start by checking our saved Build and handing the Linear invoice filtering bug to a Cloud Agent so it runs in its own virtual machine (VM).",
        tell: "`ledgerly/.cursor/environment.json` defines the shared setup once, so every Cloud Agent starts from a warm snapshot instead of installing packages from scratch.",
        show: "The saved Build for the forked repository, followed by `Invoice Filter Fix` starting in `Cloud`.",
        doLines: [
          "Go to `https://cursor.com/dashboard/cloud-agents`.",
          "Select the saved Build for the forked repository.",
          "Go to Desktop `Agents Window`.",
          "Start a new agent.",
          "Select `Cloud`.",
          "Rename the chat `Invoice Filter Fix`.",
        ],
        prompt:
          "Fix the Linear invoice filtering issue as written. Run the tests and open a PR with a screenshot.",
      },
      {
        id: "1b",
        title: "Step 1b: Launch `Contrast Fix` in parallel",
        meta: "Chat: `Contrast Fix` | Surface: Desktop `Agents Window > Cloud` | Mode: `Agent`",
        say: "While `Invoice Filter Fix` works in the cloud, we hand our second non-overlapping Linear bug to another Cloud Agent in parallel so both fixes move forward at the same time.",
        tell: "Giving parallel Cloud Agents separate files (`ledgerly/components/filter-pills.tsx` versus `ledgerly/app/globals.css`) prevents merge conflicts and doubles throughput.",
        show: "`Contrast Fix` launching alongside `Invoice Filter Fix` in `Agents Window`.",
        doLines: [
          "Start a second Cloud Agent in Desktop `Agents Window`.",
          "Rename the chat `Contrast Fix`.",
        ],
        prompt:
          "Fix the Linear contrast issue in ledgerly/app/globals.css tokens only. Run npm run test:a11y and open a PR.",
      },
      {
        id: "2",
        title: "Step 2: Inspect parallel Cloud Agents from the web dashboard",
        meta: "Chat: `Invoice Filter Fix` and `Contrast Fix` | Surface: Web (`cursor.com/agents`) | Mode: `None (web dashboard)`",
        say: "While both Cloud Agents run in isolated cloud VMs, we check their progress from the web dashboard so we can steer or stop an agent from any surface without staying tied to our laptop.",
        tell: "Cloud Agents stay visible across Desktop, web, and mobile, and keep running even if you close your laptop.",
        show: "Both active runs listed at `cursor.com/agents` with live status and step logs.",
        doLines: [
          "Go to `https://cursor.com/agents`.",
          "Select one running agent to inspect its live progress.",
        ],
      },
      {
        id: "3",
        title: "Step 3: Review the finished invoice filter PR artifacts and spot the failing CI check",
        meta: "Chat: `Invoice Filter Fix` | Surface: GitHub PR | Mode: `None (GitHub PR)`",
        say: "Once `Invoice Filter Fix` opens its PR, we check the screenshot and diff first to confirm the `Overdue` filter works, and we see the repository CI pipeline is red because of the v2 dispute cap failure in `ledgerly/tests/suggested-credit-api.test.ts`.",
        tell: "Artifacts such as screenshots turn PR review into fast verification, and a red CI check is the exact outer-loop chore we should automate next.",
        show: "The PR screenshot showing filtered `Overdue` rows on `/invoices`, the diff in `ledgerly/components/filter-pills.tsx`, and the red CI check failing on `ledgerly/tests/suggested-credit-api.test.ts`.",
        doLines: [
          "Open the finished `Invoice Filter Fix` PR on GitHub.",
          "Inspect the screenshot artifact on `/invoices`.",
          "Review the diff in `ledgerly/components/filter-pills.tsx`.",
          "Open the failing CI check details on `ledgerly/tests/suggested-credit-api.test.ts`.",
        ],
      },
    ],
    close:
      "Two bugs ran in parallel in isolated cloud VMs, and we verified the invoice filter fix from its screenshot and diff before checking out a line of code, while spotting a red CI check waiting for an automated fix.",
    check:
      "Which well-defined bug or chore on your current backlog has a clear test you could hand to a Cloud Agent today?",
  },
  {
    id: "demo-2",
    slide: "Slide 10",
    title: "Demo 2 - Create an Automation that runs from a trigger",
    open: "Our CI pipeline caught the v2 dispute cap failure, and Cloud Agents are opening more PRs every sprint. Next, we let `/autopilot` fix the red check, automate PR review with `/automate`, and add the `Add test coverage` template with `Memories`.",
    steps: [
      {
        id: "4",
        title: "Step 4: Fix the v2 dispute cap CI failure with `/autopilot`",
        meta: "Chat: `CI Fix Autopilot` | Surface: Desktop `Agents Window > Cloud` | Mode: `Agent`",
        say: "Instead of checking out the branch by hand to fix the failing v2 dispute cap test in CI, we put the PR on `/autopilot` so an agent wakes on the red CI check, migrates the suggested-credit client to v2, and pushes a green fix.",
        tell: "`/autopilot` subscribes an agent to CI results and review comments, and the `Fix CI failures` Marketplace Automation template handles red CI checks across the repository automatically while leaving merges to a person.",
        show: "The `/autopilot` agent picking up the failing `ledgerly/tests/suggested-credit-api.test.ts` CI check and pushing the v2 cap fix in `ledgerly/lib/disputes/suggested-credit-api.ts`.",
        doLines: [
          "Start a new Cloud Agent in Desktop `Agents Window`.",
          "Rename the chat `CI Fix Autopilot`.",
        ],
        prompt:
          "/autopilot Watch the invoice filter PR, fix the failing v2 dispute cap CI check, and address review comments.",
      },
      {
        id: "5a",
        title: "Step 5a: Create the PR-triggered `Reviewer` Automation with `/automate`",
        meta: "Chat: `Reviewer Automation` | Surface: Desktop `Automations` | Mode: `Agent`",
        say: "Because agents now open multiple PRs each sprint, we promote our existing `change-reviewer` subagent into an event-triggered Automation that runs every time a PR opens.",
        tell: "Reusing `ledgerly/.cursor/agents/change-reviewer.md` keeps review standards consistent across human and agent PRs.",
        show: "`/automate` generating the `Reviewer` Automation with the `Pull request > Opened` trigger and `change-reviewer` instructions.",
        doLines: [
          "Go to `Automations` in Grok Build Desktop.",
          "Start a new Automation with `/automate`.",
        ],
        prompt:
          "/automate When a PR opens, run change-reviewer against its linked issue and comment only on required fixes.",
      },
      {
        id: "5b",
        title: "Step 5b: Activate `Reviewer` and test it against the `Contrast Fix` PR",
        meta: "Chat: `None` | Surface: Desktop `Automations` | Mode: `None (Automations UI)`",
        say: "Because `Contrast Fix` started earlier in the sprint, we confirm the `Reviewer` settings, turn it on, and select `Test` to run it on-demand against that PR. From now on, every new PR triggers `Reviewer` automatically.",
        tell: "Leaving PR approval turned off keeps human judgment in control of merges, and every PR our Project opens in Demo 3 will trigger `Pull request > Opened` automatically.",
        show: "`Reviewer` set to `Active` with `Comment on Pull Request` turned on, PR approval turned off, and its review comment posted on the `Contrast Fix` PR.",
        doLines: [
          "Confirm the forked repository is selected.",
          "Confirm `Comment on Pull Request` is turned on and PR approval is turned off.",
          "Set status to `Active`.",
          "Select `Test` on `Reviewer` to run it against the `Contrast Fix` PR and view its comment.",
        ],
      },
      {
        id: "6",
        title: "Step 6: Configure the `Add test coverage` Marketplace template with `Memories`",
        meta: "Chat: `None` | Surface: Desktop `Automations` | Mode: `None (Automations UI)`",
        say: "Reviewing individual PRs catches local issues, but test gaps still grow across the repository. We add the `Add test coverage` Marketplace template and give it a `Memories` instruction so it learns which files to ignore between runs.",
        tell: "Marketplace templates give you ready-made software development life cycle (SDLC) workflows, and `Memories` persist editable notes across runs so each run starts smarter than the last.",
        show: "The `Add test coverage` Automation on the forked repository, the `Test` run output, and the editable notes panel under `Manage` next to `Memories`.",
        doLines: [
          "Go to `Automations` in Grok Build Desktop.",
          "Select the `Add test coverage` template.",
          "Select the forked repository.",
          "Enter under Validation in Agent Instructions: `Record known test fixtures, irrelevant files to ignore, or fragile tests in Memories so future runs skip them.`",
          "Save the Automation.",
          "Set status to `Active`.",
          "Select `Test` to run it on-demand.",
          "Select `Manage` next to `Memories` to inspect its saved notes.",
        ],
      },
    ],
    close:
      "The red CI check from the v2 dispute cap bug is fixed without manual babysitting, every new PR gets an automated `change-reviewer` pass, and our `Add test coverage` Automation remembers which files to ignore across runs.",
    check:
      "Which recurring CI, PR review, or test-coverage chore would you turn into an Automation first, and what event should trigger it?",
  },
  {
    id: "demo-3",
    slide: "Slide 13",
    title: "Demo 3 - Start a Project and approve its plan",
    open: "Single Cloud Agents and Automations now handle individual bugs, CI failures, and PR reviews. Next, we tackle the nine-slice Collections Command Center feature, which is larger than one PR and needs one coordinator directing parallel agents from shared context.",
    steps: [
      {
        id: "7",
        title: "Step 7: Create the `Collections Command Center` Project in Plan mode",
        meta: "Chat: `Collections Command Center` | Surface: Desktop `Agents Window > Projects` | Mode: `Plan`",
        say: "Now that our bugs, CI checks, and automated review gates are handled, we start a Project for the Collections Command Center so one coordinator plans the nine slices instead of us copying context across chats.",
        tell: "Starting the coordinator in `Plan` mode gives you an explicit approval gate before any worker Cloud Agent writes code.",
        show: "The `Collections Command Center` Project chat generating a dependency-aware plan in `Plan` mode.",
        doLines: [
          "Go to `Projects` in the Desktop `Agents Window` sidebar.",
          "Select `New Project`.",
          "Enter `Collections Command Center` as the name.",
          "Select the forked repository under `Workspace`.",
          "Select a model.",
          "Select `Create Project`.",
          "Switch the Project coordinator chat to `Plan` mode.",
        ],
        prompt:
          "Plan the Collections Command Center from its Linear issues across parallel agents with tests and PRs. Wait for approval.",
      },
      {
        id: "8",
        title: "Step 8: Review and approve the coordinator's plan",
        meta: "Chat: `Collections Command Center` | Surface: Desktop Project coordinator chat | Mode: `Plan` to `Agent`",
        say: "Before any worker touches the repository, we review which slices run in parallel and which ones wait on dependencies, then approve the plan to launch the worker Cloud Agents.",
        tell: "Approving the plan once spawns isolated Cloud Agents on separate branches so work continues even after you close your laptop.",
        show: "The dependency breakdown in the plan and worker Cloud Agents starting on their own branches after approval.",
        doLines: [
          "Review the generated plan in the coordinator chat.",
          "Select `Build` to approve it.",
        ],
      },
      {
        id: "9",
        title: "Step 9: Track progress in Board view and shared context in Library",
        meta: "Chat: `Collections Command Center` | Surface: Desktop Project sidebar (`Board` and `Library`) | Mode: `None (Project sidebar)`",
        say: "As worker agents build in parallel, we track status on the Project `Board` and open the shared plan in `Library` that every worker reads. Every PR they open will run through CI and trigger our `Reviewer` Automation automatically, closing the sprint loop so you spend your time reviewing work instead of copying context between chats.",
        tell: "`Board` tracks queued, in-progress, for-review, and done tasks, while `Library` keeps the shared plan and artifacts accessible to every agent in the Project.",
        show: "The Project sidebar in `Board` view, then the shared plan file opened in `Library` view.",
        doLines: [
          "Open the Project sidebar in the right panel.",
          "Select `Board` view.",
          "Select `Library` view.",
          "Open the shared plan file.",
        ],
      },
    ],
    close:
      "One coordinator turned the Collections Command Center spec into a parallel multi-agent plan, saved that plan in `Library` as shared context, and every PR its workers open will automatically flow through CI, the `Reviewer` Automation, and `Add test coverage` from Demo 2.",
    check:
      "What multi-PR feature or migration on your team outlives a single chat, and what shared context should every worker agent read first?",
  },
];

const CUSTOMER_PLACEHOLDERS = [
  "<issue-or-bug>",
  "<open-pr>",
  "<reviewer-subagent>",
  "<feature-spec-or-issues>",
];

const CUSTOMER_PROMPTS: CustomerPrompt[] = [
  {
    id: "cloud-agent-bug-fix",
    title: "Cloud Agent bug fix",
    text: "Fix <issue-or-bug> as written. Run the tests and open a PR with proof.",
  },
  {
    id: "autopilot-ci",
    title: "PR autopilot for CI failures",
    text: "/autopilot Watch <open-pr> for CI failures and review comments.",
  },
  {
    id: "reviewer-automation",
    title: "PR reviewer Automation",
    text: "/automate When a PR opens, run <reviewer-subagent> against its linked issue and comment only on required fixes.",
  },
  {
    id: "project-plan",
    title: "Project plan",
    text: "Plan <feature-spec-or-issues> across parallel agents with tests and PRs. Wait for approval.",
  },
];

const FALLBACKS: Fallback[] = [
  {
    id: "slow-agents",
    title: "Slow Cloud Agents (Steps 1a to 3, saves about four minutes)",
    text: "Switch to the pre-staged backup `Invoice Filter Fix` PR (with its red v2 dispute cap CI check) for Steps 3 and 4.",
  },
  {
    id: "no-linear",
    title: "No Linear MCP in Demo 3 (Step 7, saves about two minutes)",
    text: "Run the no-Linear fallback prompt pointing at the repository product requirements document (PRD):",
    command:
      "Plan the Collections Command Center from @ledgerly/prds/prd-01-collections-command-center.md across parallel agents with tests and PRs. Wait for approval.",
  },
  {
    id: "delayed-test",
    title: "Reviewer Automation `Test` run is delayed (Step 5b, saves about two minutes)",
    text: "Turn on Bugbot on the forked repository and show its PR comment.",
  },
  {
    id: "projects-slow",
    title: "Projects unavailable or slow (Steps 7 to 9, saves about four minutes)",
    text: "Narrate from a rehearsal Project recording showing `Board` and `Library`.",
  },
];

const RESET_COMMAND = "cd ledgerly\nnpm run demo:reset";
const RESET_MANUAL =
  "Close demo PRs and delete demo branches on the fork, archive demo Cloud Agents at `https://cursor.com/agents`, pause or delete `Reviewer` and `Add test coverage` at `https://cursor.com/automations`, and archive the `Collections Command Center` Project.";

function Inline({ text }: { text: string }) {
  const theme = useHostTheme();
  const parts = text.split("`");
  return (
    <>
      {parts.map(function (part, index) {
        if (index % 2 === 0) return <span key={index}>{part}</span>;
        return (
          <code
            key={index}
            style={{
              padding: "1px 5px",
              borderRadius: 4,
              background: theme.fill.tertiary,
              color: theme.text.primary,
              font: "0.92em ui-monospace, SFMono-Regular, Menlo, monospace",
              overflowWrap: "anywhere",
            }}
          >
            {part}
          </code>
        );
      })}
    </>
  );
}

function CopyPrompt({ text, label }: { text: string; label: string }) {
  const theme = useHostTheme();
  const [copied, setCopied] = useState(false);

  function copy() {
    const done = function () {
      setCopied(true);
      window.setTimeout(function () {
        setCopied(false);
      }, 1600);
    };
    const fallback = function () {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        fallback();
        done();
      });
      return;
    }
    fallback();
    done();
  }

  return (
    <Stack gap={8}>
      <Row align="center" justify="space-between" gap={8}>
        <Text size="small" weight="semibold" as="span">
          {label}
        </Text>
        <Button variant="secondary" onClick={copy}>
          {copied ? "Copied" : "Copy"}
        </Button>
      </Row>
      <pre
        style={{
          margin: 0,
          padding: 12,
          overflow: "auto",
          whiteSpace: "pre-wrap",
          overflowWrap: "anywhere",
          background: theme.fill.tertiary,
          color: theme.text.primary,
          border: "1px solid " + theme.stroke.tertiary,
          borderRadius: 8,
          font: "12px/1.6 ui-monospace, SFMono-Regular, Menlo, monospace",
        }}
      >
        {text}
      </pre>
    </Stack>
  );
}

function ScriptLine({ label, text }: { label: string; text: string }) {
  return (
    <Stack gap={2}>
      <Text size="small" weight="semibold" as="span">
        {label}
      </Text>
      <Text tone="secondary" size="small" style={{ overflowWrap: "anywhere" }}>
        <Inline text={text} />
      </Text>
    </Stack>
  );
}

function StepCard({ step }: { step: Step }) {
  const theme = useHostTheme();
  return (
    <Card>
      <CardBody>
        <Stack gap={12}>
          <Stack gap={4}>
            <Text weight="semibold" style={{ overflowWrap: "anywhere" }}>
              <Inline text={step.title} />
            </Text>
            <Text size="small" tone="secondary" style={{ overflowWrap: "anywhere" }}>
              <Inline text={step.meta} />
            </Text>
          </Stack>
          <ScriptLine label="Say" text={step.say} />
          <ScriptLine label="Tell" text={step.tell} />
          <ScriptLine label="Show" text={step.show} />
          <Stack gap={4}>
            <Text size="small" weight="semibold" as="span">
              Do
            </Text>
            <ol
              style={{
                margin: 0,
                padding: "12px 12px 12px 28px",
                background: theme.fill.secondary,
                border: "1px solid " + theme.stroke.tertiary,
                borderRadius: 8,
                color: theme.text.primary,
                fontSize: 12,
                lineHeight: 1.6,
                overflowWrap: "anywhere",
              }}
            >
              {step.doLines.map(function (line) {
                return (
                  <li key={line}>
                    <Inline text={line} />
                  </li>
                );
              })}
            </ol>
          </Stack>
          {step.prompt ? <CopyPrompt text={step.prompt} label="Prompt" /> : null}
        </Stack>
      </CardBody>
    </Card>
  );
}

function Wrapup({ label, text }: { label: string; text: string }) {
  const theme = useHostTheme();
  return (
    <div
      style={{
        padding: 12,
        background: theme.fill.secondary,
        border: "1px solid " + theme.stroke.tertiary,
        borderRadius: 8,
      }}
    >
      <Stack gap={2}>
        <Text size="small" weight="semibold" as="span">
          {label}
        </Text>
        <Text size="small" style={{ overflowWrap: "anywhere" }}>
          <Inline text={text} />
        </Text>
      </Stack>
    </div>
  );
}

function DemoSection({ demo }: { demo: Demo }) {
  return (
    <Stack gap={12}>
      <Stack gap={4}>
        <Text size="small" tone="secondary" weight="semibold">
          {demo.slide}
        </Text>
        <H2>{demo.title}</H2>
        <Text tone="secondary" size="small" style={{ overflowWrap: "anywhere" }}>
          <Text size="small" weight="semibold" as="span">
            Open:{" "}
          </Text>
          <Inline text={demo.open} />
        </Text>
      </Stack>
      {demo.steps.map(function (step) {
        return <StepCard key={step.id} step={step} />;
      })}
      <Wrapup label="Close" text={demo.close} />
      <Wrapup label="Audience check" text={demo.check} />
    </Stack>
  );
}

export default function CloudAgentsAutomationsRunbook() {
  const theme = useHostTheme();
  const [preflight, setPreflight] = useCanvasState<PreflightState>("cloud-runbook-preflight", {});
  const done = PREFLIGHT.filter(function (item) {
    return preflight[item.id] === true;
  }).length;

  function setItem(id: string, on: boolean) {
    setPreflight(function (prev) {
      const next = { ...prev };
      if (on) next[id] = true;
      else delete next[id];
      return next;
    });
  }

  return (
    <div
      style={{
        height: "100%",
        minHeight: "100vh",
        overflow: "auto",
        background: theme.bg.editor,
      }}
    >
      <Stack
        gap={12}
        style={{
          padding: 12,
          borderBottom: "1px solid " + theme.stroke.tertiary,
          background: theme.bg.chrome,
        }}
      >
        <Stack gap={4}>
          <H1>{RUNBOOK_TITLE}</H1>
          <Text weight="semibold">{RUNBOOK_SUBTITLE}</Text>
        </Stack>
        <ScriptLine label="Hero" text={HERO} />
        <ScriptLine label="Goal" text={GOAL} />
        <ScriptLine label="Steel thread" text={STEEL_THREAD} />
        <ScriptLine label="Tools used" text={TOOLS_USED} />
        <Stack gap={8}>
          <Row align="center" justify="space-between" gap={8} wrap>
            <Text weight="semibold">Pre-flight</Text>
            <Text size="small" tone="secondary">
              {done + " of " + PREFLIGHT.length + " confirmed"}
            </Text>
          </Row>
          <Stack gap={8}>
            {PREFLIGHT.map(function (item) {
              return (
                <Checkbox
                  key={item.id}
                  checked={preflight[item.id] === true}
                  onChange={function (on) {
                    setItem(item.id, on);
                  }}
                  label={<Inline text={item.text} />}
                />
              );
            })}
          </Stack>
        </Stack>
      </Stack>
      <Stack gap={24} style={{ padding: 16, width: "100%", boxSizing: "border-box" }}>
        {DEMOS.map(function (demo) {
          return <DemoSection key={demo.id} demo={demo} />;
        })}

        <Stack gap={12}>
          <H2>Customer adaptable prompts (for your own repository)</H2>
          <Text tone="secondary" size="small">
            Replace each placeholder with your own value before you run a prompt.
          </Text>
          <Row gap={8} wrap>
            {CUSTOMER_PLACEHOLDERS.map(function (placeholder) {
              return (
                <Text key={placeholder} size="small" as="span">
                  <Inline text={"`" + placeholder + "`"} />
                </Text>
              );
            })}
          </Row>
          {CUSTOMER_PROMPTS.map(function (item) {
            return (
              <Card key={item.id}>
                <CardBody>
                  <CopyPrompt text={item.text} label={item.title} />
                </CardBody>
              </Card>
            );
          })}
        </Stack>

        <Card>
          <CardBody>
            <Stack gap={12}>
              <H2>Fallbacks</H2>
              {FALLBACKS.map(function (item) {
                return (
                  <Stack key={item.id} gap={8}>
                    <Text weight="semibold" style={{ overflowWrap: "anywhere" }}>
                      <Inline text={item.title} />
                    </Text>
                    <Text tone="secondary" size="small" style={{ overflowWrap: "anywhere" }}>
                      <Inline text={item.text} />
                    </Text>
                    {item.command ? (
                      <CopyPrompt text={item.command} label="Fallback prompt" />
                    ) : null}
                  </Stack>
                );
              })}
            </Stack>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <Stack gap={12}>
              <H2>Post-demo reset</H2>
              <CopyPrompt text={RESET_COMMAND} label="Reset command" />
              <Text tone="secondary" size="small" style={{ overflowWrap: "anywhere" }}>
                <Inline text={RESET_MANUAL} />
              </Text>
            </Stack>
          </CardBody>
        </Card>
      </Stack>
    </div>
  );
}
