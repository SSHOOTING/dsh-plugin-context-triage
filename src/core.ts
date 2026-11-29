/**
 * Pure, dependency-free core for dsh-plugin-context-triage (Context Triage).
 * Reads only metadata from session events; never prompts, tool bodies or file contents.
 */

const SECRET_RE = /((?:token|key|secret|password|authorization|bearer)[^\s:=]{0,24}[:=]\s*)[^\s&]+/gi
const QUERY_RE = /([?&](?:token|key|secret|password|auth)=)[^&#\s]+/gi
/** Strip credential-looking substrings before anything is printed. */
export function redact(value: unknown): string {
  const text = value instanceof Error ? value.stack || value.message : String(value)
  return text.replace(SECRET_RE, '$1[redacted]').replace(QUERY_RE, '$1[redacted]')
}
export function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function analyze(events: readonly unknown[]): any {
  const list = Array.isArray(events) ? events : []
  const large: any[] = []
  let totalTokens = 0
  for (const e of list) {
    if (!isRecord(e) || !isRecord(e.data)) continue
    const t = typeof e.type === 'string' ? e.type : ''
    if (!(t.includes('tool') && (t.includes('result') || t.includes('end')))) continue
    const tokens = typeof e.data.tokens === 'number' ? e.data.tokens : 0
    totalTokens += tokens
    if (tokens >= 2000) large.push({ name: typeof e.data.name === 'string' ? e.data.name : 'tool', tokens })
  }
  large.sort((a, b) => b.tokens - a.tokens)
  return { sampledEvents: list.length, totalTokens, candidates: large, count: large.length }
}

export function formatReport(a: any, opts: { json?: boolean } = {}): string {
  if (opts.json) return JSON.stringify(a, null, 2)
  const head = '[context-triage] ' + a.count + ' spill candidate(s) · ~' + a.totalTokens + ' tokens in tool results'
  if (a.candidates.length === 0) return head + '\n  no oversized tool result observed'
  return [head, ...a.candidates.slice(0, 12).map(c =>
    '  ~' + c.tokens + ' tokens  ' + redact(c.name) + '  → spill/compact')].join('\n')
}
