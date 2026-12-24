# Dependency upgrade report

Node 24.24.0, npm 11.13.0. Baseline bb2772a. npm outdated was run before installing in the fresh worktree, so Current showed MISSING. Versions below come from the two lockfile snapshots. Each row represents one npm package finding, possibly with multiple advisory IDs. The last version is the installed resolution, not the minimum secure release.

## client

| Package | Baseline | Scope | Severity | Advisory | Resolved |
|---|---|---|---|---|---|
| cross-spawn | 7.0.6 | development | critical | [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m), [GHSA-m6qr-m48x-3xhh](https://github.com/advisories/GHSA-m6qr-m48x-3xhh), [GHSA-w3gc-668g-rf8f](https://github.com/advisories/GHSA-w3gc-668g-rf8f) | 7.1.2 |
| postcss-selector-parser | 6.1.5 | development | moderate | [GHSA-67xj-gfww-g738](https://github.com/advisories/GHSA-67xj-gfww-g738) | 6.1.6 |
| swiper | 11.2.10 | runtime | critical | [GHSA-hmx5-qpq5-p643](https://github.com/advisories/GHSA-hmx5-qpq5-p643) | 14.5.0 |
| vite | 7.3.7 | development | critical | [GHSA-p4f5-76q4-ffq7](https://github.com/advisories/GHSA-p4f5-76q4-ffq7) | 7.3.8 |

Direct version changes

- bootstrap-icons 1.13.1 ? 1.13.2
- dotenv 17.2.3 ? removed
- react 19.1.0 ? 19.3.1
- react-dom 19.1.0 ? 19.3.1
- react-router-dom 7.18.5 ? 7.18.8
- swiper 11.2.10 ? 14.5.0
- @eslint/js 9.31.0 ? 10.0.1
- @types/react 19.1.8 ? 19.3.4
- @types/react-dom 19.1.6 ? 19.3.0
- autoprefixer 10.4.21 ? 10.7.1
- eslint 9.31.0 ? 10.17.0
- eslint-plugin-react-hooks 5.2.0 ? 7.1.1
- eslint-plugin-react-refresh 0.4.20 ? 0.5.8
- globals 16.3.0 ? 16.5.0
- postcss 8.5.32 ? 8.5.35
- prettier 3.8.3 ? 3.10.3
- tailwindcss 3.4.17 ? 3.4.19
- vite 7.3.7 ? 7.3.8
- @axe-core/playwright absent ? 4.14.1
- @playwright/test absent ? 1.66.1

## server

| Package | Baseline | Scope | Severity | Advisory | Resolved |
|---|---|---|---|---|---|
| cross-spawn | 7.0.6 | development | critical | [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m), [GHSA-m6qr-m48x-3xhh](https://github.com/advisories/GHSA-m6qr-m48x-3xhh), [GHSA-w3gc-668g-rf8f](https://github.com/advisories/GHSA-w3gc-668g-rf8f) | 7.1.2 |
| mongodb | 7.8.0 | runtime | moderate | [GHSA-c5cf-gf4q-92vj](https://github.com/advisories/GHSA-c5cf-gf4q-92vj) | 7.10.1, 7.9.1 |
| mongoose | 9.12.0 | runtime | high | [GHSA-25v4-hrwm-qj9f](https://github.com/advisories/GHSA-25v4-hrwm-qj9f), [GHSA-xfcm-rmv3-crmq](https://github.com/advisories/GHSA-xfcm-rmv3-crmq), [GHSA-5554-xpxf-j3jr](https://github.com/advisories/GHSA-5554-xpxf-j3jr), mongodb | 9.13.6 |
| nodemailer | 7.0.13 | runtime | high | [GHSA-c7w3-x93f-qmm8](https://github.com/advisories/GHSA-c7w3-x93f-qmm8), [GHSA-vvjj-xcjg-gr5g](https://github.com/advisories/GHSA-vvjj-xcjg-gr5g), [GHSA-268h-hp4c-crq3](https://github.com/advisories/GHSA-268h-hp4c-crq3), [GHSA-wqvq-jvpq-h66f](https://github.com/advisories/GHSA-wqvq-jvpq-h66f), [GHSA-p6gq-j5cr-w38f](https://github.com/advisories/GHSA-p6gq-j5cr-w38f), [GHSA-8m3c-c648-2xjj](https://github.com/advisories/GHSA-8m3c-c648-2xjj), [GHSA-wmmp-3585-3rmp](https://github.com/advisories/GHSA-wmmp-3585-3rmp), [GHSA-2x7j-588g-ccc2](https://github.com/advisories/GHSA-2x7j-588g-ccc2), [GHSA-cc9r-2j5m-2m83](https://github.com/advisories/GHSA-cc9r-2j5m-2m83), [GHSA-6vj9-mwq6-2f5v](https://github.com/advisories/GHSA-6vj9-mwq6-2f5v), [GHSA-8vvx-rff5-p5rq](https://github.com/advisories/GHSA-8vvx-rff5-p5rq), [GHSA-v53p-9fqp-m79j](https://github.com/advisories/GHSA-v53p-9fqp-m79j), [GHSA-r7g4-qg5f-qqm2](https://github.com/advisories/GHSA-r7g4-qg5f-qqm2), [GHSA-39m8-27wv-hr27](https://github.com/advisories/GHSA-39m8-27wv-hr27), [GHSA-8c8m-p3m8-cjg8](https://github.com/advisories/GHSA-8c8m-p3m8-cjg8), [GHSA-m943-m63m-w62w](https://github.com/advisories/GHSA-m943-m63m-w62w), [GHSA-85x2-q946-cp5h](https://github.com/advisories/GHSA-85x2-q946-cp5h), [GHSA-4ffr-jq9g-5ffx](https://github.com/advisories/GHSA-4ffr-jq9g-5ffx), [GHSA-g73g-hqqh-jr95](https://github.com/advisories/GHSA-g73g-hqqh-jr95), [GHSA-4g23-2xm8-66gc](https://github.com/advisories/GHSA-4g23-2xm8-66gc) | 11.1.0 |
| semver | 7.8.1 | runtime | moderate | [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) | 6.3.2, 7.8.6 |

Direct version changes

- cors 2.8.5 ? 2.8.6
- dotenv 17.2.3 ? 17.4.2
- express 4.22.3 ? 5.3.0
- express-mongo-sanitize 2.2.0 ? removed
- express-rate-limit 8.5.2 ? 8.7.6
- helmet 8.2.0 ? 8.3.1
- mongoose 9.12.0 ? 9.13.6
- morgan 1.12.1 ? removed
- nodemailer 7.0.13 ? 11.1.0
- winston 3.19.0 ? removed
- @eslint/js 9.39.5 ? 10.0.1
- eslint 9.39.5 ? 10.17.0
- prettier 3.8.3 ? 3.10.3
- @prometheus-io/client absent ? 0.16.1
- ipaddr.js 1.9.1 ? 2.5.0
- mongodb-memory-server-core absent ? 12.1.0

Both final npm ci runs and four full/production audit runs returned zero findings. The first integration harness introduced a second vulnerable driver. Updating mongodb-memory-server-core to 12 resolved it. Express 5 forwards rejected promises. Strict DTOs replace request mutation. Mongoose hooks return synchronously. Recheck SMTP compatibility before enabling external delivery. Swiper navigation and route loading were exercised in Chromium. Monitor upstream changes through [Node](https://nodejs.org/en/about/previous-releases), [Mongoose](https://mongoosejs.com/docs/migrating_to_9.html), [Swiper](https://github.com/nolimits4web/swiper/releases), [Vite](https://github.com/vitejs/vite/releases) and [Nodemailer](https://github.com/nodemailer/nodemailer/releases).
