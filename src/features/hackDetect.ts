// Pattern check for the "Hack this" practice form. It runs only in the browser and sends
// nothing anywhere. It's a teaching demo of input filtering, not a real WAF: real protection is
// parameterized queries and output encoding, which is what the reasons hint at.

export type Verdict = { blocked: true; reason: string } | { blocked: false }

const RULES: { reason: string; pattern: RegExp }[] = [
  { reason: 'UNION SELECT injection', pattern: /\bunion\b(?:\s+all)?\s+select\b/i },
  // ' OR 1=1, ' or 'a'='a (the query supplies the last quote), and 1=1 … same value on both sides
  { reason: 'SQL tautology', pattern: /\b(?:or|and)\b\s+(['"]?)(\w+)\1\s*=\s*\1\2(?:\1)?(?!\w)/i },
  // A quote followed by a comment or a new statement, or a trailing comment.
  {
    reason: 'SQL comment or statement break',
    pattern: /['"]\s*(?:--|#|\/\*|;)|;\s*(?:drop|delete|insert|update|select|shutdown|exec)\b|\/\*.*\*\//i,
  },
  { reason: '<script> tag', pattern: /<\s*script\b/i },
  // An on…= attribute inside a tag, or right after a quote that closes an attribute.
  { reason: 'inline event handler (on…=)', pattern: /(?:<[^>]*\s|["']\s*)on[a-z]+\s*=/i },
  { reason: 'javascript: URL', pattern: /javascript\s*:/i },
]

const decoded = (input: string) => {
  try {
    return decodeURIComponent(input)
  } catch {
    return input
  }
}

export const detectAttack = (input: string): Verdict => {
  for (const candidate of new Set([input, decoded(input)]))
    for (const rule of RULES) if (rule.pattern.test(candidate)) return { blocked: true, reason: rule.reason }
  return { blocked: false }
}
