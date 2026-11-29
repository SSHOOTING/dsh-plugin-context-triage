# dsh-plugin-context-triage

**Read-only triage of large tool results: flags which ones are worth spilling to disk or compacting, with token size hints.**

This is one of 14 read-only observability plugins for the DSH agent lifecycle (theme: **Context Triage**). It reads only metadata from session events — never prompts, tool bodies, or file contents — and makes no network calls.

## Install

```powershell
dsh plugin --profile web add dsh-plugin-context-triage
```

Requires Node `^22.19.0 || >=24` and DSH `>=0.2.0-rc.2 <0.3.0`.

## 30-second demo

1. Use DSH normally for a few turns.
2. In any session, type `/context-triage`.
3. You get a compact, read-only report; use `/context-triage --json` for machine-readable output.

```text
[context-triage] 0 spill candidate(s) · ~340 tokens in tool results
  no oversized tool result observed
```

## What it reads

Session event metadata only: event types, tool names, token counts, and route names. Credential-looking values are redacted before display. No file contents or prompts are read, stored, or transmitted.

## License

MIT — SSHOOTING.
