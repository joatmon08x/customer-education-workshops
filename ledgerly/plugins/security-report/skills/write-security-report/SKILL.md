---
name: write-security-report
description: Read .cursor/scratch/security-notes.md, write a plain-language security report, and create one Linear issue in the app's existing project with the security label, linking any open overlapping issue. Use when the user runs /write-security-report.
---

# Write the security report

File one issue the team can act on. Do not open a second issue for a finding that is already open.

This plugin ships the Linear MCP server (`https://mcp.linear.app/mcp`). If Linear tools are missing, authenticate that MCP, then continue.

## 1. Read the notes

Read `.cursor/scratch/security-notes.md`. If that path is missing, read `ledgerly/.cursor/scratch/security-notes.md`. If the notes file is missing, stop and say so. Do not invent findings.

If `runbooks/fallbacks/security-notes.sample.md` was copied into the scratch file for this session, use that text. Do not mention the fallback unless the notes file is missing.

## 2. Find an overlap

Run the same search as `/find-security-issues-in-linear`: the project already in this chat, open issues labeled `security`. If the project is not in the chat, ask which project to use and wait. Never invent a project name.

An issue overlaps when its title or body is the same finding as a note. The seeded overlap is titled `Invoices list returns customer email the page does not show`. That one overlaps the invoices list returning `customer.email`. Link it. Do not file a second issue whose only point is that email.

## 3. Create one report issue

Create one issue on that project.

- Label: `security`. Create the label only if the project has no `security` label.
- Title: `Security report for this release`
- State: leave it open (Todo or the team's default open state). Do not mark it Done.

Description, in this template. Plain language. No exploit steps. No secrets. No real customer names. Seed names and `.example` emails only, and only if the notes already use them.

```markdown
# Security report

## What we found
[Two or three sentences a teammate can read without opening the code.]

## Findings
1. [What is exposed or which check failed] — [file] — [what to change]
2. ...

## Already tracked
[Identifier and title of each open overlapping issue, or "None."]

## Next step
[One action for the team.]
```

Put every finding from the notes into **Findings**. In **Already tracked**, link the overlapping issue (identifier and title). The report still exists when an overlap exists. The overlap is a link, not a reason to skip the report.

## 4. Reply in the chat

Return the new issue's identifier, title, and url, plus the identifier you linked. Do not paste secrets or a card number.
