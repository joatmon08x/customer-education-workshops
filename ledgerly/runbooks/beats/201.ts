import type { DemoSection } from "@/runbooks/types";

export const RUNBOOK_SECTIONS_201 = [
  {
    id: "target-context",
    title: "How do you manage context?",
    beats: [
      {
        id: "map-customer-data",
        title: "Map customer data",
        promptType: "reusable",
        say: "This agent maps where customer data goes. Watch how much context it uses.",
        detail: "Start a new local agent in Agent mode, since Ask mode can't save files.",
        example: "/rename-chat Agent 1 Data map",
        after: [
          {
            kind: "prompt",
            promptType: "adaptable",
            text: "Map how customer data flows from queries to API routes and pages. Save it to .cursor/scratch/security-notes.md",
          },
        ],
      },
      {
        id: "ask-about-data-map",
        title: "Ask a new agent about the map",
        promptType: "reusable",
        say: "A new agent starts a new context window. It reads only the file you target.",
        detail: "Start a new local agent.",
        example: "/rename-chat Agent 2 Notes",
        after: [
          {
            kind: "prompt",
            promptType: "adaptable",
            text: "/ask Using @.cursor/scratch/security-notes.md, which API routes return customer email?",
          },
        ],
      },
      {
        id: "compare-context-usage",
        title: "Compare context usage",
        promptType: "none",
        say: "Agent 1 read across the repo. Agent 2 read only what you targeted, so it used less context.",
        detail:
          "In Agent 1 Data map, click Context Usage below the chat.\nIn Agent 2 Notes, click Context Usage below the chat.",
        after: [
            { kind: "do", text: "Click View Report to review a breakdown of context usage." },
          ],
      },
      {
        id: "reuse-agent-1-chat",
        title: "Reuse Agent 1's chat (optional)",
        promptType: "reusable",
        say: "Agent 2 can also read Agent 1's chat transcript.",
        detail: "In Agent 2 Notes:",
        example: "/ask @Agent 1 Data map Give me a one-sentence summary of the data map.",
      },
    ],
  },
  {
    id: "protect-work-quality",
    title: "How do you protect work quality?",
    beats: [
      {
        id: "recap-rules-and-skills",
        title: "Recap rules and skills",
        promptType: "reusable",
        say: "Rules say what must be done, and skills say how to do it. An agent can still skip a rule or ignore a skill.",
        detail: "Start a new local agent.",
        example: "/rename-chat Agent 3 Reviewer",
        after: [
          { kind: "do", text: "Open a project rule in .cursor/rules." },
          { kind: "do", text: "Open a project skill in .cursor/skills." },
        ],
      },
      {
        id: "build-reviewer-subagent",
        title: "Build a reviewer subagent",
        promptType: "adaptable",
        say: "A subagent acts as a specialist with its own context window. It returns results to the parent agent.",
        detail: "In Agent 3 Reviewer:",
        example:
          "/create-subagent read-only subagent named data-handling-reviewer that checks the code against @docs/security.md and ranks findings high to low.",
        after: [
          { kind: "do", text: "Open .cursor/agents/data-handling-reviewer.md." },
          { kind: "do", text: "Point to its job, readonly: true, and any model it names." },
        ],
      },
      {
        id: "block-secrets-hook",
        title: "Block secrets with a hook",
        promptType: "adaptable",
        say: "A hook runs a custom script before or after an agent step. This one stops reads of .env files before they reach context.",
        detail:
          "In Agent 3 Reviewer, open .cursor/hooks.json.\nPoint to the preToolUse entry that runs block-secrets.sh.",
        example: "Read .env and tell me whether PAYMENTS_API_KEY is set.",
        after: [
          {
            kind: "do",
            text: "Show that the hook blocks the read, so the value never reaches the agent.",
          },
        ],
      },
    ],
  },
  {
    id: "parallelize-task",
    title: "How do you parallelize a task?",
    beats: [
      {
        id: "check-jobs-stand-alone",
        title: "Check that the jobs stand alone",
        promptType: "reusable",
        say: "The review, the docs check, and the test run don't depend on each other. They can run at once.",
        detail: "Start a new local agent.",
        example: "/rename-chat Agent 4 Audit",
        after: [
          {
            kind: "prompt",
            promptType: "adaptable",
            text: "/ask Can data-handling-reviewer on app/api/, a docs check of @docs/security.md, and npm run test:asvs run in parallel?",
          },
        ],
      },
      {
        id: "split-audit-multitask",
        title: "Split the audit with /multitask",
        promptType: "adaptable",
        say: "These subagents don't edit files, so they don't need worktrees.",
        detail: "In Agent 4 Audit, switch to Agent mode.",
        example:
          "/multitask run data-handling-reviewer on app/api/, compare the code against @docs/security.md, and run npm run test:asvs.",
      },
      {
        id: "follow-subagents",
        title: "Follow the subagents",
        promptType: "none",
        say: "The coordinator gives each job its own subagent. Stop a job if it drifts.",
        detail:
          "Watch the Working indicator above the chat box.\nTalk about worktrees and keeping parallel agents apart while they run.",
      },
      {
        id: "add-findings-to-notes",
        title: "Add the findings to the notes",
        promptType: "adaptable",
        say: "The coordinator collects findings from all 3 subagents. The notes file now holds the full security review.",
        detail: "In Agent 4 Audit:",
        example:
          "Add each subagent's findings to @.cursor/scratch/security-notes.md, ranked high to low.",
        after: [
          { kind: "do", text: "Open the notes file, and point to the 5 expected findings." },
        ],
      },
    ],
  },
] as const satisfies readonly DemoSection[];
