| Affected file | Commit | Secret type | Required action |
|---|---|---|---|
| k8s-manifestfile/database/secrets.yaml | 498784d | Kubernetes MongoDB credentials | Rotate root and application credentials, revoke old access and review audit logs |
| server/.env | 2e979f6 | MongoDB URI and SMTP settings | Rotate any embedded database and SMTP credentials and invalidate app passwords |
| client/.env | 2e979f6, 87851c6 | Browser environment configuration | Review historical client variables and revoke any private keys ever bundled |
| k8s-manifestfile/server/server-secret.yaml | 62915c3, 5c50cc2 | Application Secret manifest | Confirm placeholder status, rotate any live SMTP or signing material and invalidate issued sessions |