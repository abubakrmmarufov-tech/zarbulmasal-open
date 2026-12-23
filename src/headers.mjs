import { createHash } from "node:crypto"

const policy = styles => `default-src 'none'; script-src 'self'; style-src 'self'${styles}; font-src 'self'; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; worker-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'`

export const siteHeaders = {
  "Content-Security-Policy": policy(""),
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer"
}

// The page carries its styles inline to save a request; the policy allows exactly that text.
export function pageHeaders(html) {
  const hashes = [...html.matchAll(/<style>([\s\S]*?)<\/style>/gu)].map(match => ` 'sha256-${createHash("sha256").update(match[1]).digest("base64")}'`)
  return { ...siteHeaders, "Content-Security-Policy": policy(hashes.join("")), "Cache-Control": "public, max-age=0, must-revalidate" }
}
export const lasting = "public, max-age=31536000, immutable"
