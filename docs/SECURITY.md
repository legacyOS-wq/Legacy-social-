# Security and threat model
We never claim "unhackable". We aim for independently tested and regularly audited.

## Layers
1. Auth: Argon2id, passkeys, TOTP MFA, rotating sessions, device list, login history
2. Requests: validation (zod), CSRF, strict CSP, rate limits, parameterized SQL only
3. Uploads: type sniffing, size limits, re-encode images, malware scan, quarantine
4. Data: access checks on the server for every object, row-level security, encryption
5. Operations: audit log (append-only), alerts, backups, restore drills
6. CEO portal: separate identity, hardware key or passkey + MFA, re-auth for risky actions

## Main threats
Credential stuffing, session theft, IDOR, malicious uploads, prompt injection, insider abuse, DDoS

## Verification
Automated authorization tests, secret and dependency scanning in CI, OWASP ASVS checklist, external review before public launch
