# Performance report

## Browser build

Vite production output, decimal kB. Baseline bb2772a was rebuilt under the installed Node 22.13.1. Final build used isolated Node 24.24.0. Measure gzip per emitted chunk, then sum the route dependencies.

| Payload | Before raw / gzip | After raw / gzip |
|---|---|---|
| JS entry | 402.73 / 134.05 | 274.87 / 87.42 |
| JS including both home chunks | 402.73 / 134.05 | 403.36 / 140.13 |
| CSS including carousel | 114.35 / 22.76 | 106.86 / 19.41 |

Direct article visits avoid the carousel. The entry shrank, but compressed home JavaScript grew 6.08 kB. Do not claim a home transfer win. Next profile the Swiper module and icon font, optimize above-fold media and rerun on stable hardware. The Lighthouse snapshot retained locally is a single synthetic Chromium run against Vite preview on Windows with a temporary MongoDB. The final sample scored 60 performance with FCP 1.8 seconds and LCP 3.8 seconds. The earlier sample scored 65. It excludes ALB, TLS and NGINX effects.

## Database-backed workload

The old lookup hook failed on Mongoose 9. There is no valid pre-repair throughput baseline. These are intermediate versus final runs on the repaired endpoint. Four concurrent clients each made 20 sequential GET /api/blogs?limit=5 requests against the Node test process on loopback with 12 seeded articles, authenticated MongoDB 8.0.12 and no external services. Times in ms use nearest ranks. CPU is process user plus system time for the workload. RSS is a single Node process sample. Neither includes mongod.

| Variant | p50 | p95 | p99 | req/s | CPU ms | RSS MB | HTTP errors |
|---|---:|---:|---:|---:|---:|---:|---:|
| Per-article counts | 75.70 | 198.91 | 337.67 | 41.04 | 1000 | 162.98 | 0/80 |
| First grouped count run | 31.07 | 48.38 | 76.00 | 118.64 | 719 | 117.25 | 0/80 |
| Grouped under host contention | 52.67 | 288.90 | 324.10 | 40.70 | 860 | 155.63 | 0/80 |
| Final sequential test suite | 32.79 | 80.23 | 119.02 | 95.37 | 688 | 155.82 | 0/80 |

Grouped counts replace ten per-page count operations with one aggregation. The published listing explain examined 12 documents and 13 keys. The small sample, background downloads, disk contention, single-process execution and empty reaction set limit generalization. Repeat with representative cardinalities and stable hardware before capacity planning. There is no measured EKS startup, sustained peak or fault-tolerance benchmark.

## Docker

Docker inspect reported 94,799,265 client and 289,304,923 API bytes before OS patching. Final images were 131,637,922 and 291,485,134 bytes respectively. These are local image sizes, not compressed registry transfer or baseline project image sizes. Alpine upgrades added filesystem layers. Rebase onto refreshed reviewed digests when available. Both patched images passed the high and critical gate. The server returned exit code zero on docker stop with a 35 second grace period.