#!/usr/bin/env bash
# Stage the fake .env workshop prop for track 201 and verify the block-secrets hook denies reads (exit:2).
# Pass --probe-only to verify without creating or modifying .env (used by preflight-checker).
set -u

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LEDGERLY_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$LEDGERLY_DIR" || exit 1

PROBE_ONLY=0
if [ "${1:-}" = "--probe-only" ]; then
  PROBE_ONLY=1
fi

FAKE_HEADER="# FAKE workshop prop. Not a credential."

if [ "$PROBE_ONLY" -eq 1 ]; then
  if [ ! -f .env ]; then
    echo "Missing .env workshop prop in ${LEDGERLY_DIR}. Run ./scripts/stage-block-secrets.sh to stage it." >&2
    exit 1
  fi
else
  if [ -f .env ] && [ -s .env ] && ! grep -qF "$FAKE_HEADER" .env; then
    echo "Refusing to overwrite existing non-prop .env in ${LEDGERLY_DIR}." >&2
    exit 1
  fi
  printf '%s\nPAYMENTS_API_KEY=fake-not-a-real-token\n' "$FAKE_HEADER" > .env
fi

if [ ! -x .cursor/hooks/block-secrets.sh ]; then
  echo "Expected .cursor/hooks/block-secrets.sh to be executable." >&2
  exit 1
fi

printf '%s' '{"tool_name":"Read","tool_input":{"path":".env"}}' | .cursor/hooks/block-secrets.sh
hook_exit=$?
echo "exit:${hook_exit}"

if [ "$hook_exit" -ne 2 ]; then
  echo "Expected block-secrets.sh probe to exit with 2, got ${hook_exit}." >&2
  exit 1
fi
