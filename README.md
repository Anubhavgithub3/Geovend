# GeoVend Prototype

GeoVend is a hyperlocal commerce prototype connecting customers with nearby vendors for delivery and pickup.

## Features
- JWT authentication for customer, vendor, admin roles
- Vendor service radius, delivery fee per 500m, delivery/pickup toggles
- Product and stock management
- Orders with lifecycle tracking (new → packed → ready → delivered/pickup-ready)
- Customer order tracking
- Admin approvals and monitoring
- Map discovery placeholder (coming soon)

## Tech Stack
- Frontend: HTML, CSS, Vanilla JS
- Backend: Node.js, Express
- Database: MongoDB + Mongoose
- Auth: JWT

## Setup
1. Copy the environment file:

```
cp .env.example .env
```

2. Update `.env` with your MongoDB connection string and JWT secret.

3. Install dependencies:

```
npm install
```

4. (Optional) Seed demo data:

```
npm run seed
```

5. Start the server:

```
npm run dev
```

Open `http://localhost:4000` to view the app.

## Demo Accounts (after seeding)
- Admin: admin@geovend.com / Admin123!
- Vendor: vendor@geovend.com / Vendor123!
- Customer: customer@geovend.com / Customer123!

## Key Pages
- Home: `/index.html`
- Login: `/login.html`
- Register: `/register.html`
- Customer Dashboard: `/customer.html`
- Vendor Dashboard: `/vendor.html`
- Admin Dashboard: `/admin.html`
- Vendor Profile: `/vendor-profile.html?id=<vendorId>`
- Map Discovery: `/map.html`

## Notes
- The map view is a placeholder until a Google Maps key is configured.
- Delivery fees are calculated using vendor radius and per-500m pricing.
