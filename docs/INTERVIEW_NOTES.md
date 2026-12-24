# Interview notes

**Why did a valid lookup fail?** The Mongoose 9 query hook treated its first argument as a completion callback. The hook now returns synchronously. Public reads explicitly require publication and a non-deleted state. Real database tests exercise both slug and ID access.

**What protects session rotation across replicas?** A conditional MongoDB update exchanges a digest once. Reuse revokes the matching session family and access checks consult the current session. This costs one database read and allows one session per account. Serialize refreshes across tabs to avoid replay revocation.

**Why avoid a transaction here?** Standalone MongoDB cannot offer multi-document transactions. A compound unique key identifies a reaction. Counts come from grouped interaction records. This avoids stale increments but concurrent delete and toggle can leave hidden records. Recheck the design before requiring strict cross-document serializability.

**How do you distinguish outages?** Liveness checks the process. Readiness checks MongoDB connectivity and draining state. Removing unready targets avoids a restart storm. Verify the service-specific ALB health paths and compare request counts with error rates.

**What would fail during an AZ loss?** The app pods can reschedule if capacity exists. A zonal EBS volume cannot simply attach in a different zone. Restore a snapshot or plan an approved multi-zone replica set.

**How do you prevent a PR from deploying?** Separate read-only validation from manually approved main staging. Restrict OIDC subject and audience, runner placement and Kubernetes RBAC. Promote the scanned artifacts and record previous digests. Historical secret findings keep the release blocked.