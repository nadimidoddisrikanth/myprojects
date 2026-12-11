# Smart Surplus — Smart Surplus Food Management System

> **Tagline:** "Save Food. Save Money. Serve Humanity."

Smart Surplus is a full-stack digital food management and redistribution platform that connects restaurants with individuals and charitable organisations to sell safe, eligible surplus food at mandatory 50% discounts instead of allowing it to go to waste.

---

## 🌟 Key Features

1. **Mandatory 50% Discount System**
   - Every eligible surplus listing automatically receives an unalterable 50% discount (`original_price × 0.50`).
   - Prices, savings, and immutable order snapshots are calculated and enforced strictly on the backend.
   - Distinctive "50% OFF — SURPLUS DEAL" branding across cards and checkout.

2. **Mandatory 12-Hour Food Age Safety Limit**
   - Every listing tracks `prepared_at`, `expires_at` (`prepared_at + 12h`), and `collection_deadline`.
   - Ordering deadline is the earliest of the 12-hour limit and configured collection time.
   - Expired listings are filtered from search results and rejected by backend checkout logic.
   - Background cron worker (`expiryCron.js`) scans every 2 minutes to mark expired listings as `EXPIRED`.

3. **Role-Based Access Control (RBAC)**
   - **Customer:** Browse listings, filter, cart management, checkout with pickup/delivery, order tracking, cancel unexpired orders, view personal savings impact.
   - **Restaurant:** Manage kitchen profile, publish surplus dishes with real-time 50% discount preview, manage incoming orders, track daily revenue and waste diverted (kg) via Recharts graphs.
   - **Organisation (NGOs, Hostels, Shelters):** Browse bulk food listings (10–100+ portions), submit bulk batch orders, coordinate collections.
   - **Administrator:** Review and approve restaurant registrations, disable unsafe listings, audit orders, manage categories, investigate food safety reports.
   - *Security rule:* Public registration prohibits selecting the Administrator role.

4. **Robust Database & Transactions**
   - MySQL / Sequelize ORM models, foreign keys, and indexes.
   - Atomic database transactions (`sequelize.transaction`) and stock locking during checkout to prevent overselling.
   - Zero-config persistent SQLite fallback for seamless execution when MySQL server is offline.

5. **Simulated Payment Demonstration Gateway**
   - Local sandbox simulating Card, UPI, and Cash on Collection payment workflows.

---

## 🏗️ Project Architecture

```
the smart surplus/
├── client/                      # Frontend Application (React + Vite + Tailwind CSS)
│   ├── src/
│   │   ├── components/          # FoodCard, ExpiryCountdown, PriceBadge, Navbar, Footer, etc.
│   │   ├── context/             # AuthContext, CartContext
│   │   ├── pages/               # Home, BrowseFood, FoodDetail, Cart, Checkout, Dashboards
│   │   ├── services/            # REST API client
│   │   ├── utils/               # Currency and countdown formatters
│   │   ├── App.jsx              # Routing & RBAC ProtectedRoute
│   │   └── main.jsx
│   ├── tailwind.config.js       # Brand color palette (#103B2D, #2E9E5B, #E7F5EA, #FFF9F0)
│   └── vite.config.js
│
├── server/                      # Backend REST API (Node.js + Express + Sequelize)
│   ├── src/
│   │   ├── config/              # database.js, config.js
│   │   ├── controllers/         # Auth, Food, Restaurant, Order, Organisation, Admin, Impact
│   │   ├── middleware/          # Auth JWT, RBAC, Multer file upload, Central Error Handler
│   │   ├── models/              # User, Restaurant, Organisation, FoodListing, Order, etc.
│   │   ├── services/            # PricingService, FoodExpiryService, NotificationService
│   │   ├── jobs/                # ExpiryCron background scheduled worker
│   │   ├── seeders/             # Comprehensive database seeder with realistic test data
│   │   ├── app.js               # Express application configuration
│   │   └── server.js            # Server entrypoint
│   └── tests/                   # Automated Jest & Supertest test suite (18 test cases)
│
├── package.json                 # Monorepo command runner
└── README.md
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher (v20+ recommended)
- **npm**: v9.0.0 or higher
- **MySQL**: (Optional / Recommended for production) v8.0+. When MySQL is not running locally, the system automatically runs on persistent SQLite with zero configuration required.

---

### 2. Installation

From the project root directory:

```bash
# Install dependencies for both backend and frontend
npm run install:all
```

*(Alternatively, run `npm install` inside `server/` and `client/` individually)*

---

### 3. Environment Configuration

#### Backend (`server/.env`):
Create `server/.env` (a pre-configured one is already included):
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=smart_surplus_jwt_secret_dev_key_2026
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Database configuration
# Set DB_DIALECT=mysql when using local MySQL (create database 'smart_surplus' first)
# Set DB_DIALECT=sqlite for zero-config file-based SQL storage
DB_DIALECT=sqlite
DB_HOST=localhost
DB_PORT=3306
DB_NAME=smart_surplus
DB_USER=root
DB_PASSWORD=
```

---

### 4. Database Seeding

Populate the database with demo accounts, approved restaurants, food categories, and realistic live surplus listings:

```bash
# Seed the database
npm run seed
```

---

### 5. Running the Application

Open two terminal windows:

#### Terminal 1 — Start Backend Server:
```bash
cd server
npm start
```
*API runs at:* `http://localhost:5000`  
*Health Check:* `http://localhost:5000/api/health`

#### Terminal 2 — Start Frontend Client:
```bash
cd client
npm run dev
```
*Web App runs at:* `http://localhost:5173`

---

## 🔑 Pre-Configured Demo Accounts

For evaluation and testing, one-click demo login buttons are provided on the `/login` screen:

| Role | Email | Password | Access & Dashboard |
|---|---|---|---|
| **Administrator** | `nadimidoddisrikanthsrikanth@gmail.com` | `Password123!` | `/admin/dashboard` (Kitchen approvals, Safety reports, Audit) |
| **Restaurant 1** | `restaurant@greenleaf.com` | `Password123!` | `/restaurant/dashboard` (Green Leaf Kitchen, Live batches, Orders) |
| **Restaurant 2** | `chef@spicesymphony.com` | `Password123!` | `/restaurant/dashboard` (Spice Symphony Bistro) |
| **Organisation (NGO)** | `ngo@annapoorna.org` | `Password123!` | `/organisation/dashboard` (Bulk meal requests, Institutional impact) |
| **Customer** | `customer@gmail.com` | `Password123!` | `/browse`, `/cart`, `/my-orders` (Marketplace & personal savings) |

---

## 🧪 Automated Testing

The project includes unit and integration tests covering:
- Automatic 50% surplus pricing formulas and calculations
- Mandatory 12-hour food age limits and collection deadline checks
- Role-based access control (RBAC) security enforcement
- Concurrency and inventory decrementing during checkout
- Protection against negative stock / overselling
- Direct API prevention of expired food purchases
- Order cancellation stock restoration

To run the automated test suite:

```bash
cd server
npm test
```

**Results:**
```
PASS tests/api_business_rules.test.js
PASS tests/expiry.test.js
PASS tests/pricing.test.js

Test Suites: 3 passed, 3 total
Tests:       18 passed, 18 total
Snapshots:   0 total
Time:        ~14s
```

---

## 🛡️ Food Safety & Business Rules

1. **12-Hour Ceiling**: Food preparation timestamp (`prepared_at`) is validated on creation. The platform ordering cutoff is strictly `prepared_at + 12 hours`.
2. **Earliest Deadline Priority**: If a restaurant sets a collection time shorter than 12 hours (e.g. 4 hours), the earlier deadline applies.
3. **No Resale of Expired Food**: Once a listing expires, it cannot be edited, reactivated, or ordered.
4. **Stock Reservation**: Checkout runs inside an ACID database transaction with row locks, preventing race conditions.
5. **Safety Reporting**: Any customer can flag concerns, which immediately alert the platform administration.

---

## 🎨 Color Palette & Brand Identity

- **Forest Green**: `#103B2D` (Primary brand, navigation, cards)
- **Primary Green**: `#2E9E5B` (Buttons, highlights, badges)
- **Light Mint**: `#E7F5EA` (Background accents, pills)
- **Warm Cream**: `#FFF9F0` (Page background)
- **Charcoal**: `#26332D` (Headings, typography)

---

## 📝 License
Built with ❤️ for sustainable food redistribution.
"SMART SURPLUS — SAVE FOOD. SAVE MONEY. SERVE HUMANITY."
