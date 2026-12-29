# Civora Vendor Marketplace Backend

Isolated Django + Django REST Framework + PostgreSQL API serving `https://api.civora.ng` (port `8001`, database `civora_marketplace_db`).

## Endpoints
- `GET /health` — Service health & partition status
- `GET /api/docs/` — Interactive Swagger UI (OpenAPI 3)
- `POST /api/v1/auth/register/` — Buyer / Vendor registration (returns JWT access + refresh)
- `POST /api/v1/auth/login/` — JWT login
- `GET, PATCH /api/v1/auth/me/` — Current user profile
- `GET, POST /api/v1/auth/kyc/` — Submit / list KYC applications
- `POST /api/v1/auth/kyc/<id>/review/` — Admin KYC approval / rejection
- `GET, POST /api/v1/locations/addresses/` — Dynamic delivery site addresses
- `GET /api/v1/locations/closest-vendors/?lat=...&lng=...&radius_km=25` — Proximity vendor search
- `GET, POST /api/v1/catalogue/brands/`, `/products/`, `/offers/` — Catalogue & inventory
- `GET, POST /api/v1/procurement/rfqs/`, `GET /api/v1/procurement/orders/` — RFQs & orders
- `GET /api/v1/governance/audit-logs/`, `/policies/` — Admin governance & audit
