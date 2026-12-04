---
name: find-security-issues-in-linear
description: Search the app's existing Linear project for open issues labeled security so a new security report does not duplicate one. Use before filing a security issue, or when the user runs /find-security-issues-in-linear.
---

# Find security issues in Linear

Search. Do not create an issue. Do not change status, labels, or comments.

This plugin ships the Linear MCP server (`https://mcp.linear.app/mcp`). If Linear tools are missing, authenticate that MCP, then continue.

## 1. Resolve the project

Use the Linear project already in this chat (a project id, a pasted project URL or name, or an earlier confirmed board). If the project is not in the chat, ask which project to use and wait. Never invent a project name.

Public and private teams are both valid. Public and private projects are both valid. Confirm the team before you treat a result as the board.

## 2. List open security issues

Call `list_issues` on that project. Keep an issue when both are true:

- It carries the label `security`.
- It is still open (not Done, Completed, or Canceled).

If the tool can filter by label, filter on `security` and drop closed issues from the result. If it cannot, read the labels on each open issue and keep `security`.

## 3. Report

Reply with the open matches only:

- identifier
- title
- status
- url, when Linear returns one

If none match, say there is no open `security` issue on that project. Do not create one in this skill. `/write-security-report` files the report.

The seeded overlap for this demo, when the operator has created it, is titled `Invoices list returns customer email the page does not show`. Call that out when it is in the list. Do not assume an identifier such as `LY-003`. Use the identifier Linear assigned.
