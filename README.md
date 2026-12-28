# Civora Frontend Repository

This repository hosts two strictly isolated Next.js frontend applications:

| Folder | Application | Commercial / Functional Scope | Default Dev Port |
|---|---|---|---|
| `amijad-civora-frontend/` | **Amijad-Civora Core** | Construction field operations, engineer workspace, reporting studio, and stakeholder portal | `3000` |
| `civora-marketplace/` | **Civora Vendor Marketplace** | Construction materials/services discovery, vendor storefronts, inventory, RFQs, and fulfilment tracking | `3001` |

## Application Isolation Rules
- Each application maintains its own `package.json`, environment variables, session cookies, RBAC model, routes, and deployment lifecycle.
- Do not cross-import source files between `amijad-civora-frontend/` and `civora-marketplace/`.
- Changes to `civora-marketplace/` must never alter Amijad-Civora routes, authentication claims, branding, or existing test suites.

## Quick Start

### Amijad-Civora Core
```bash
cd amijad-civora-frontend
npm run dev      # http://localhost:3000
npm test
```

### Civora Vendor Marketplace
```bash
cd civora-marketplace
npm install
npm run dev      # http://localhost:3001
```
