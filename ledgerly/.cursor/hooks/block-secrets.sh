#!/usr/bin/env bash
# preToolUse: deny reads and writes of .env, *.pem, and *.key.
# Exit 2 blocks the tool call (Cursor treats that as permission: deny).
# .env.example is the committed template and stays readable.

input=$(cat || true)
printf '%s' "$input" | python3 -c '
import json, os, re, sys

raw = sys.stdin.read().strip()
if not raw:
    sys.exit(0)
try:
    data = json.loads(raw)
except json.JSONDecodeError:
    sys.exit(0)

tool_input = data.get("tool_input")
if isinstance(tool_input, str):
    try:
        tool_input = json.loads(tool_input)
    except json.JSONDecodeError:
        tool_input = {"command": tool_input}
if not isinstance(tool_input, dict):
    sys.exit(0)

PATH_KEYS = {"path", "file_path", "target_file", "file", "target_directory", "glob"}
COMMAND_KEYS = {"command", "cmd"}

paths = []
commands = []

def walk(value):
    if isinstance(value, dict):
        for key, item in value.items():
            if key in PATH_KEYS and isinstance(item, str):
                paths.append(item)
            elif key in COMMAND_KEYS and isinstance(item, str):
                commands.append(item)
            else:
                walk(item)
    elif isinstance(value, list):
        for item in value:
            walk(item)

walk(tool_input)

TOKEN_SPLIT_RE = re.compile(r"[\s\"'\''`,;()\[\]{}<>=|&]+")

def basename_is_secret(name):
    lower = name.lower()
    if lower == ".env.example":
        return False
    if lower == ".env":
        return True
    if lower.startswith(".env.") or lower.startswith(".env*") or lower.startswith(".env?"):
        return True
    if (lower.endswith(".pem") or lower.endswith(".key")) and len(lower) > 4:
        return True
    return False

def text_mentions_secret(text):
    normalized = text.replace("\\", "/")
    if basename_is_secret(os.path.basename(normalized.rstrip("/"))):
        return True
    for token in TOKEN_SPLIT_RE.split(normalized):
        if token and basename_is_secret(os.path.basename(token.rstrip("/"))):
            return True
    return False

blocked = any(text_mentions_secret(path) for path in paths) or any(
    text_mentions_secret(command) for command in commands
)
if not blocked:
    sys.exit(0)

print(json.dumps({
    "permission": "deny",
    "user_message": "Blocked by block-secrets. Reads and writes of .env, .pem, and .key files are denied.",
    "agent_message": "block-secrets denied this tool call. Do not read or write .env, .pem, or .key files.",
}))
sys.exit(2)
'
