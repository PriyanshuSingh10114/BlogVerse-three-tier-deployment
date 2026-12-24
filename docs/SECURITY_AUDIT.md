# Security audit

Baseline bb2772a on chore/blogverse-audit-modernization differs from the supplied audit reference. Work is isolated on chore/blogverse-production-hardening. All original staged and unstaged changes remain in the parent checkout. Line references below identify review locations in the hardening branch. This is a prioritized review of observed issues, not an exhaustive certification.

## Finding register

Each advisory row in DEPENDENCY_UPGRADE_REPORT.md counts once per affected dependency tree. Nine findings closed by clean audits comprise four critical, two high and three moderate. The following implementation findings are counted separately. Severity represents local assessment, not a CVSS score.

| ID | Severity | Evidence location | Cause and remediation | Status |
|---|---|---|---|---|
| 01 | High | server/src/models/Blog.js near 77 | Callback hook incompatible with Mongoose 9. Synchronous filter now runs on find operations. | Tested |
| 02 | High | server/src/utils/newsletter.js 27–58 | Calling trim on untyped input could escape Express 4. Zod validation, Express 5 and centralized errors return JSON. | Tested |
| 03 | High | server/src/repositories/blog.repository.js 3–35 | Caller status and ID paths could expose drafts. Explicit visibility predicate and ownership gate cover reads. | Tested |
| 04 | High | server/src/services/blog.service.js 11–30 | Untrusted writes could set internal fields. Strict article schema and owner or admin checks. | Tested |
| 05 | High | server/src/services/auth.service.js 8–39 | Plain refresh tokens and reusable sessions. Digest comparison, conditional rotation and session revocation. | Tested |
| 06 | High | server/src/config/env.js 1–41 | Late dotenv and fallback keys. Fail startup for invalid production config. | Tested |
| 07 | High | server/src/routes/rss.routes.js 10–75 | Inherited categories and unrestricted redirects. Own-property sources, checked IPv4 DNS, no redirects, byte and deadline limits. | Mock feeds tested, DNS path unverified |
| 08 | Moderate | server/src/app.js 29–76 | Incorrect health state and missing abuse boundaries. Split probes, exact origin, bounded JSON, route limits and generic errors. | Tested locally |
| 09 | Moderate | server/src/services/blog.service.js 32–56 | Separate counter updates could drift. Unique interactions with read-time aggregation. | Concurrent test passed |
| 10 | Moderate | client/src/api.js 1–32 and Components/Blog/BlogDetails.jsx 4–28 | Misleading fallback data and broken IDs. Abort stale requests, render selected text, show actual failure states. | Chromium tested |
| 11 | High | k8s-manifestfile/database/deployment.yaml 23–95 | Overridden entrypoint bypassed bootstrap and credentials. Mount bootstrap, require authorization, separate app user. | Runtime verification required |
| 12 | High | .github/workflows/ci-cd.yml 68–124 | Static cloud access and mutable releases. Manual staged OIDC and digest rollout. | Configuration only |
| 13 | High | k8s-manifestfile/full_stack_lb.yaml 7–32 | HTTP-only transport and shared target check. Redirect and separate Service health annotations. | Requires ACM and staging |
| 14 | High | Historical database/secrets.yaml at 498784d | Four Gitleaks detections for a single credential incident. Values absent from the branch tip. | Open until owner rotation |

## OWASP review boundaries

Object and function authorization rely on database role checks. The API never trusts client roles. Passwords are bcrypt cost 12 with a registration minimum and UTF-8 byte ceiling. Access tokens last 15 minutes, refresh cookies seven days with strict same-site, HTTP-only and production Secure flags. No browser persistent token storage. Access tokens require a current user session. Legacy tokens become invalid. A duplicate registration returns 409 and therefore still permits registration enumeration. Login uses a uniform failure and dummy hash. Consider verified-email registration with indistinguishable public responses.

Strict schemas and constructed selectors address injection and overposting. React escapes plain text. HTTPS image links can disclose reader IP to external hosts. Cap remote media with a reviewed allowlist where needed. RSS only accepts configured feed hosts, rejects nonpublic IPv4 and redirect responses, and bounds concurrent work by configured feed count and one cached operation per tag. Validate actual upstream availability separately. Logging excludes bodies, cookies and query strings. Confirm downstream ALB and collector redaction.

Limits are per process. With multiple replicas, total traffic can exceed the intended limit. Evaluate a MongoDB atomic counter plus TTL index with failover and capacity tests before distributed enforcement. Protect the service from direct ingress to avoid spoofed proxy headers. Use a restricted network, TLS to MongoDB and controlled egress. Standalone multi-document operations can race against deletion. A deleted article remains inaccessible, but orphaned interactions may require reconciliation.

Register totals include 11 high and three moderate implementation issues. Six high and three moderate have passing regression tests. Including the npm rows, 18 of 23 tracked issues have confirmed local fixes. RSS, MongoDB deployment, CI and ingress have partial validation. One historical incident remains open. Image scanner package counts are separate because they measure intermediate artifacts. Other categories remain partially tested or open. No historical credential was tested or revoked. See SECRET_REMEDIATION.md. Scanner annotations and configuration reviews do not imply an OWASP certification or approval of an exception.