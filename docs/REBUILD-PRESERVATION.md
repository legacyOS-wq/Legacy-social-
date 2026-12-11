# LEGACY SOCIAL ♧ — Clean Rebuild Preservation Notes

## Why this branch exists
This branch is the clean-rebuild workspace. The original `main` branch is left unchanged. A point-in-time safety branch named `archive/pre-rebuild-2026-12-11` preserves the pre-rebuild repository state.

## Product direction
LEGACY SOCIAL ♧ is a social platform combining cybersecurity, technology, music and entertainment. It should feel like a carefully art-directed, human-designed product rather than a generic AI-generated template.

Design principles:
- Premium, restrained dark interface; charcoal and deep navy with a controlled accent colour.
- Strong typography, deliberate spacing, consistent iconography and clear hierarchy.
- Avoid generic neon cyberpunk, excessive glow, stock-looking AI imagery, fake engagement counts, clutter and robotic copy.
- Responsive layouts for Android and iOS-sized screens.
- Use authentic content and honest empty states; never invent users, posts, metrics or feature availability.
- Brand consistently as LEGACY SOCIAL ♧.

## Product areas
1. Home feed: real posts, composer, likes and comments when backed by working API functionality.
2. Security Hub / LEGACY SHIELD: practical cybersecurity awareness, scam alerts, beginner guides, reporting and trust/safety tools.
3. Fan Zone: entertainment, artists, communities and media sharing.
4. Profiles: account identity, avatar, bio, followers/following and profile editing.
5. Legacy AI: owner-only assistant. Enforce ownership and authorization on the server for every request; hiding UI is not access control.
6. CEO account/portal: separate account capability with explicit role-based authorization. CEO status must not grant unrestricted access to private user content.
7. Notifications, search, groups, stories and direct messages may be phased in only when fully implemented and tested.

## Security and privacy requirements
- Preserve secure password hashing, session handling, CSRF protections and server-side authorization.
- Apply least privilege to all roles and endpoints.
- Emergency access to private conversations must require approval by two authorized people, including the CEO or designated safety officer; scope access to the relevant account, conversation and time period; record justification; keep a tamper-evident audit trail; and require post-access review.
- No default CEO access to private conversations.
- Do not expose secrets, database URLs, access keys, session tokens or private user data in source control, logs, screenshots or documentation.
- Validate uploads, enforce size/type limits, and keep object storage private/public access intentional.

## Infrastructure that must be preserved
- Existing Railway project and service configuration; do not create a replacement production project without approval.
- Existing PostgreSQL/Neon database, schema, user records and sessions. Do not reset, drop, migrate destructively or reseed production data.
- Existing Cloudflare R2 bucket, credentials, object keys, uploaded media and public URL configuration. Do not empty or recreate the bucket.
- Existing API and authentication logic where sound. Refactor only after tests and a documented migration plan.
- Keep production secrets in Railway variables; never copy secret values into GitHub.

## Known issue to verify and fix
A previous production audit found the website's `VITE_API_BASE_URL` variable empty, and browser requests such as `/api/auth/me` and `/api/posts` were receiving the website's HTML fallback instead of API JSON. Verify the actual API public domain and CORS/client-origin settings before setting the frontend variable. Rebuild the frontend after changing a Vite build-time variable. Do not guess the API URL.

## Rebuild quality gates
- Establish the actual deployed repository and Railway service-to-repository mapping before deployment.
- Run install, lint, type/build and test commands available in the repository.
- Add API health, auth/session, feed, profile and upload integration checks.
- Verify database connectivity and R2 upload/read paths without destructive tests.
- Test unauthorized access, role boundaries, owner-only Legacy AI, CSRF, input validation and upload restrictions.
- Test responsive layouts and keyboard/accessibility basics.
- Deploy to a non-production preview first. Keep the current live website and API untouched until the preview passes and the owner approves the production cutover.
- Keep rollback available through the archive branch and existing Railway deployment history.

## Rebuild rule
Preserve what works. Replace unstable code in the new branch in small, testable stages. Never claim a feature is complete until its real backend behavior and security checks pass.
