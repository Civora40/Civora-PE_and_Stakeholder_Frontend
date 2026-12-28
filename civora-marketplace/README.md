# Civora Vendor Marketplace (`civora-marketplace`)

Independent Next.js App Router frontend for the **Civora Vendor Marketplace** (distinct functional, security, and commercial scope from `amijad-civora-frontend`).

## Folder Structure

```text
civora-marketplace/
├── app/
│   ├── (landing_page)/       # Public storefront: product discovery, categories, brands, vendors
│   ├── (auth)/               # Isolated marketplace sign-in & registration
│   ├── (buyer)/buyer/        # Buyer workspace: RFQs, orders, delivery addresses, vendor comparisons
│   ├── (vendor)/vendor/      # Vendor workspace: catalogue, inventory, RFQs, orders, performance
│   └── api/                  # Marketplace-only route handlers (e.g. /api/health)
├── components/               # Brand, layout, UI primitives, buyer/, vendor/
├── lib/                      # Isolated auth/RBAC, API client, mock-data, services, validation
├── types/                    # Marketplace domain contracts
├── public/                   # Self-contained Civora Marketplace static assets
└── tests/                    # Marketplace unit, RBAC, and contract tests
```

## Isolation Rules
- Dedicated port (`3001` in dev), dedicated environment namespace (`MARKETPLACE_*` / `NEXT_PUBLIC_MARKETPLACE_*`), and dedicated session cookie (`civora_mkt_session`).
- Zero imports from `../amijad-civora-frontend`.
- Existing Amijad roles do not automatically grant marketplace permissions.

## Commands
```bash
cd civora-marketplace
npm install
npm run dev      # http://localhost:3001
npm run lint
npm test
```
