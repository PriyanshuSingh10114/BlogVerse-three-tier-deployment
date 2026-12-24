<div align="center">
  <h1>🚀 BlogVerse</h1>
  <p><strong>Three-tier publishing application for AWS</strong></p>

  ![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
  ![Express.js](https://img.shields.io/badge/Express.js-404D59?style=for-the-badge)
  ![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
  ![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
  ![Docker](https://img.shields.io/badge/Docker-2CA5E0?style=for-the-badge&logo=docker&logoColor=white)
  ![Kubernetes](https://img.shields.io/badge/Kubernetes-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)
  ![AWS](https://img.shields.io/badge/AWS-232F3E?style=for-the-badge&logo=amazon-aws&logoColor=white)
</div>

---

  <img src="three-tier-architecture.png" alt="BlogVerse Architecture" width="900" style="border-radius: 8px; margin-bottom: 20px;"/>

---

## BlogVerse hardening branch

React and NGINX serve the UI. Express owns the API and MongoDB stores stories, sessions and subscriptions. The EKS templates describe a target deployment. Standalone MongoDB remains a single point of failure. No deployment or live monitoring is certified here.

## Three-tier architecture

1. **Client tier** runs a React, Vite and Tailwind SPA with dark mode behind non-root NGINX. The ALB routes same-origin API traffic directly to Express.
2. **Application tier** separates controllers, services and repositories. The API validates JSON, checks bearer sessions and issues an HttpOnly refresh cookie. The EKS design uses rolling updates, disruption budgets and CPU-based autoscaling.
3. **Data tier** uses MongoDB indexes, soft deletion and separate interaction and comment collections. Unique reaction keys and bounded aggregations keep article documents small. A standalone volume still needs backup and restore drills.

The deployment design combines multi-AZ private nodes, public ECR images, ACM and ALB ingress. Prometheus scraping and an importable Grafana dashboard are provided for validation. WAF and live monitoring are unverified. The workflow requires approval and passing scans before staging.

<p align="center">
  <img src="three-tier.png" alt="BlogVerse Traffic Flow" width="900" style="border-radius: 8px;"/>

</p>

## Development and release

Use Node 24 and a disposable MongoDB instance. Run npm ci in both projects. From server run node seed.js then npm start. From client run npm run dev and open http://localhost:5173. For loopback IP access instead, set CLIENT_URL to the matching origin.

See the [deployment runbook](docs/DEPLOYMENT_RUNBOOK.md), [security findings](docs/SECURITY_AUDIT.md), [test evidence](docs/TEST_REPORT.md) and [cloud review](docs/AWS_INFRASTRUCTURE_AUDIT.md) before using any manifest. Both deployment images, the origin, host and ACM ARN require rendering. Never apply the entire manifest directory recursively.
