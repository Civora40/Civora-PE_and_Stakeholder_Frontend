# Civora Vendor Marketplace (`civora-marketplace`)

Monorepo workspace for the **Civora Vendor Marketplace** — strictly partitioned into independent `frontend/` and `backend/` applications, completely isolated from `amijad-civora-frontend` and `Civora_Backend`.

## Folder Structure

```text
civora-marketplace/
├── frontend/                 # Next.js 16 App Router storefront + Buyer, Vendor & Admin portals
│   ├── app/                  # (landing_page), (auth), (buyer), (vendor), admin/, api/
│   ├── components/           # Brand, layout, dashboard, auth, interactive Leaflet maps
│   ├── lib/                  # Subdomain routing, geocoding, API adapter, marketplace context
│   ├── proxy.ts              # Subdomain routing for civora.ng / buyer / vendor / admin
│   ├── public/               # Self-contained Marketplace static assets
│   ├── tests/                # Unit, RBAC, and route contract tests
│   └── types/                # Marketplace domain contracts
└── backend/                  # Isolated Django + DRF + PostgreSQL API (api.civora.ng, port 8001)
    ├── config/               # Isolated settings, JWT auth, CORS, OpenAPI/Swagger, WSGI/ASGI
    ├── apps/
    │   ├── accounts/         # MarketplaceUser (buyer/vendor/admin), VendorProfile, KYC flow
    │   ├── locations/        # DeliveryAddress + Haversine closest-vendors lookup API
    │   ├── catalogue/        # Brands, Products, ProductVariants, VendorOffers & stock
    │   ├── procurement/      # RFQs, VendorQuotes, Orders & fulfilment stages
    │   └── governance/       # Audit logs & Marketplace policy settings
    ├── manage.py
    └── requirements.txt
```

## Quick Start

### Frontend (`http://localhost:3001`)
```bash
cd civora-marketplace/frontend
npm install
npm run dev
npm test
```

### Backend (`http://127.0.0.1:8001`)
```bash
cd civora-marketplace/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py makemigrations
python manage.py migrate
python manage.py runserver 127.0.0.1:8001
```
