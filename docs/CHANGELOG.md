# Hardening branch

- Move builds and local tooling to Node 24. Replace unsupported callback handling with Express 5 and Mongoose 9 compatible routes. Update both dependency trees and add CycloneDX inventories.
- Add strict request schemas, role and owner checks, token rotation, consent records, bounded feeds and sanitized request metrics.
- Use published blogs across API and UI. Add local seed, draft import, paged list, real search and explicit error states. Remove obsolete layouts and static fallback paths. Keep the original architecture illustrations.
- Run as non-root with temporary volumes. Split probes, add secure deployment templates and separate storage creation. Replace credential manifests with external injection. Add protected staging workflow and Dependabot.
- Breaking changes include JSON-only writes, stricter registration, one active session, refresh cookie path /api/auth, explicit HTTPS origin and authenticated database configuration, bounded /api/posts compatibility reads, and no automatic static fallback. Existing users must sign in again. Existing MongoDB volumes require a reviewed migration. No workflow was enabled or AWS resource changed.