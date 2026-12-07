# Security report

Add from the local repository: **Customize → Plugins → Add → From Local Repository**, then choose this directory (`plugins/security-report`).

Leave `plugins/standard-bug-fix` installed. This plugin does not replace it.

Ships:

- Skill `/find-security-issues-in-linear` — search the app's existing Linear project for open issues labeled `security`, so the agent does not file a duplicate.
- Skill `/write-security-report` — read `.cursor/scratch/security-notes.md`, write the report in plain language, and create one issue in that project with the `security` label. Link an open issue that already covers the same finding.
- Linear MCP at `https://mcp.linear.app/mcp` (authenticate after import).

The project is the one already in the chat. If it is not, the skills ask which project to use. They do not invent a project name.
