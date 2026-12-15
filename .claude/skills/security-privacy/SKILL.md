---
name: security-privacy
description: "Secures Luminate against malicious imported JSON/media, XSS, path traversal, unsafe exports, data leakage, insecure auth, and privacy failures. Use during architecture, imports, deployment, and security review."
---

# Security and privacy

## Threat model
Treat all imported banks, question text, answer explanations, media filenames, metadata, ZIP entries, and remote references as untrusted. Protect question data, user notes, performance history, and any provider tokens.

## Required controls
- Render untrusted text as text; sanitize any supported rich content with a maintained allowlist sanitizer.
- Avoid arbitrary HTML, `eval`, dynamic function construction, unsafe URL schemes, and untrusted script insertion.
- Validate file size, MIME, parser limits, nesting depth, archive entry count, duplicate paths, and decompressed size.
- Prevent ZIP path traversal, symlink escapes, local file disclosure, and server-side path traversal.
- Do not fetch arbitrary remote URLs on import; protect against SSRF if a server fetch feature is added.
- Use CSP and secure headers appropriate to the hosting model; avoid leaking tokens in URLs/logs.
- Use HTTPS for any authenticated/cloud service; least-privilege OAuth scopes; secure token storage.
- Rate-limit or cap resource-heavy operations; avoid unbounded image/SVG decoding or large JSON recursion.
- Protect backups; warn that they include user data.
- Do not send exam answers, question banks, notes, or analytics to third-party analytics by default.

## Privacy by design
Local-first means no transmission by default. Clearly identify any optional sync/analytics and request consent. Provide export and delete controls with transparent scope. Logs must not contain full clinical question content unless explicitly needed for diagnostics and user-authorized.

## Verification
Run dependency audit, static checks, malicious fixture tests, headers review, import fuzz cases, and manual inspection of network requests. Record residual risk; do not claim security certification.
