# Verification record

Historical validation of the combined hardening implementation at 5ce19e2. The review branches start at approved main 95cf65f, whose tree differs from bb2772a only in README placement. Measurements apply to the combined implementation, not each draft branch. No remote push, merge, real email, AWS provisioning or cluster changes. The existing checkout had unrelated edits. All tests ran against the separate worktree.

| Check | Result and scope |
|---|---|
| npm ci, npm run lint, npm run build | Baseline installs and client build succeeded. Final Node 24 clean installs, ESLint and Vite build succeeded. Server executes JavaScript directly. |
| npm audit and npm audit --omit=dev | Four final scans returned zero. Generate CycloneDX inventories with npm sbom --sbom-format cyclonedx in each project. |
| node --test --test-concurrency=1 in server | 8 passed. Three unit tests plus five scenario tests against real standalone MongoDB. No code coverage percentage measured. |
| npm test in client after build | Three complete Playwright journeys passed at 1280, 768 and 390 CSS pixels. The desktop axe check returned zero violations after contrast and landmark fixes. |
| Lighthouse | Final performance 60, accessibility 100, best practices 100 and SEO 92. The snapshot is retained locally. Compare with the earlier scores of 65 performance, 100 accessibility, 100 best practices and 83 SEO. |
| docker build and docker run | Final non-root client and API started read-only with temporary /tmp and dropped capabilities. Frontend deep link returned the SPA. API connected through Docker Desktop to temporary authenticated MongoDB, reached readiness and exposed mongodb_ready 1. docker stop exited 0. NGINX syntax passed, existing nginx UID/GID confirmed 101. |
| Trivy 0.77 image --severity HIGH,CRITICAL --exit-code 1 | Initial UI 1 critical and 76 high, API 26 high package detections. After Alpine updates and runtime npm removal both images returned zero, exit 0. Retain image SBOMs as CI artifacts. No lower-severity clearance inferred. |
| Trivy config | Two initial highs. Read-only database root with writable mounts and projected secret bootstrap replaced a writable root and a flagged ConfigMap. The script contained a credential reference, not a literal secret. Final high and critical gate exited 0. |
| kubeconform -strict -kubernetes-version 1.35.0 | 17 standard resources valid. ServiceMonitor passed separately against the CRDs catalog. eksctl ClusterConfig remains unvalidated. Schema checks do not demonstrate runtime reconciliation. |
| actionlint and hadolint | Both exited zero. Runner label described in .github/actionlint.yaml. No Actions job was enabled or dispatched. Semgrep is configured in CI and was not run locally. |
| Gitleaks git --redact=100 --log-opts=--all | Four detections for one historical database Secret. See SECRET_REMEDIATION.md. The new commit range and staged evidence had zero detections. No exception approved. The pipeline will remain red on historical findings pending explicit handling. |

## Test details and gaps

Backend tests cover malformed newsletter input, throttling, mocked mail confirmation and unsubscribe, registration normalization, login, logout, invalid and expired access tokens, refresh reuse and family invalidation, origin rejection, role overposting, draft denial by ID and slug, cross-user writes, publication, grouped reaction counts, deletion, search, query plan, mocked RSS deduplication and upstream failure. A disposable authenticated database was stopped without deleting data, restarted, checked for anonymous denial and compared for record count. Readiness returned 503 while liveness stayed up. A first auth-enabled test failed because no test user was supplied. The fixture now creates a dedicated readWrite identity. One later run exceeded the 10-second MongoDB launch deadline under local contention. The fixture now allows 120 seconds and the sequential rerun passed.

Playwright exercised the built app with a real seeded test database and mocked RSS and mail. It checked article navigation and missing articles, remote search, theme switching, mobile menu, categories, latest stories, tags, newsletter feedback, a failed API response, page errors and home width overflow. Screenshots are retained locally. Integrated manual browser control was unavailable in this session. Headless automation and screenshot inspection do not substitute for a full manual keyboard, network, dark-mode and response-header review.

Docker Desktop initially had no daemon. Starting it allowed local builds. The official MongoDB image and kind node pulls stalled with Docker retry and timeout logs. Stopped those download processes after more than 13 minutes. The successful application image smoke used host.docker.internal with test-only MongoDB. Official MongoDB entrypoint, PVC persistence, isolated cluster rollout, disruption behavior, metrics discovery, ALB health, add-on compatibility and restore drills are outstanding. No live AWS test or production approval exists. CI smoke and rollback remain unexecuted. No signatures were created. All quantified workload results and limitations are in PERFORMANCE_REPORT.md.
## Additional checks

ESLint security plugin 4.2.1 recommended rules scanned 35 application files. Two dynamic-property warnings were reviewed. rss.routes.js line 80 follows an Object.hasOwn check. error.middleware.js line 10 uses a server-selected HTTP status as a key. No direct input selector was confirmed in either path. The warnings remain visible. Semgrep CI validation is separate.

The running read-only NGINX container returned 200 for /healthz and /blog/missing with no-cache, CSP, nosniff, DENY framing and HSTS. The client renders the article-level missing state. Requests to /.env returned 403 and missing /assets and /api paths returned 404. Local checks used ephemeral containers.
