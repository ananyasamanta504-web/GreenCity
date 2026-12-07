# GreenCity – One Earth, One Future

> **Think Global. Act Local. Protect Our Planet.**

GreenCity is a global environmental sustainability platform built for users in every country and city worldwide. It combines live environmental telemetry, a configurable global carbon footprint calculator, a personal green action planner, an interactive Leaflet + OpenStreetMap World Green Map, global community pledges, and an administrative moderation console.

---

## Key Features

- **Worldwide Location System**: Switch seamlessly between **Global View**, **Country View**, and **City View**, search any city or region globally via Open-Meteo Geocoding & Nominatim, or use optional browser geolocation.
- **Global Environmental Data Dashboard**: Live weather, 7-day forecast, US/EU AQI, PM2.5, PM10, and 24-hour trends via **Open-Meteo**, optional **WAQI** and **OpenAQ v3** ground stations, **World Bank Open Data** national climate indicators (CO2 per capita, renewable energy %, forest cover), and **NASA EONET v3** live Earth events. Explicitly shows `"Environmental data is currently unavailable for this location."` whenever coverage is missing—never fabricates data.
- **Global Carbon Footprint Calculator**: Supports transportation modes, country/regional electricity grid intensity factors (`kg CO2e/kWh`), dietary and consumption lifestyle choices, and waste methods across **Metric (`km`, `kg`)** and **Imperial (`mi`, `lb`)** units, with Recharts visualizations, documented assumptions, and saved calculation history.
- **Global Green Planner & Green Score**: Set personal eco-goals, join and complete weekly global challenges, earn achievement badges, and compete on Global, Country, Weekly, and Monthly participation leaderboards with duplicate-reward protection.
- **World Green Map**: Interactive **Leaflet.js + OpenStreetMap** map displaying verified OpenStreetMap parks, forests, recycling stations, renewable energy sites, transit hubs, GreenCity verified locations, plantation drives, and clearly badged unverified community submissions.
- **Global Community & Admin Console**: Privacy-safe pledge wall, country participation charts, global plantation drives, content reporting, contact messages, and role-based Admin moderation (`user` / `admin`).
- **Internationalization (i18n)**: Built-in support for **English (`en`)**, **Bengali (`bn`)**, and **Hindi (`hi`)**, localized number/date/timezone formatting, and unit switching.

---

## Project Structure

```text
greencity/
├── backend/
│   ├── config/          # Environment validation & MongoDB connection
│   ├── controllers/     # Route business logic
│   ├── middleware/      # JWT auth, RBAC, validation, error handling
│   ├── models/          # Mongoose schemas (12 models incl. User, CarbonCalculation, GreenGoal, Pledge, etc.)
│   ├── routes/          # Express REST API routers
│   ├── services/        # Open-Meteo, NASA EONET, World Bank, WAQI, OpenAQ, Nominatim, Overpass OSM
│   ├── tests/           # Node test runner + Supertest integration tests
│   ├── utils/           # Carbon calculation engine, idempotent scoring, seeding
│   ├── app.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/  # Navbar, GlobalLocationBar, ModalDialog, GlobalHeroIllustration, Footer
│   │   ├── context/     # AuthContext, LocationContext, I18nContext
│   │   ├── i18n/        # en.json, bn.json, hi.json
│   │   ├── layouts/     # MainLayout
│   │   ├── pages/       # Route-split React pages
│   │   └── services/    # API client
│   ├── vercel.json
│   └── vite.config.js
├── .env.example
├── render.yaml
└── package.json
```

---

## Local Development Setup

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` at the project root:

```bash
cp .env.example .env
```

- **MongoDB Atlas**: Set `MONGODB_URI` to your MongoDB Atlas SRV connection string.
  - For local testing without MongoDB installed, you may set `USE_IN_MEMORY_DB=true` in `.env` (development only).
- **Optional Environmental API Keys**:
  - `WAQI_API_TOKEN`: Request a free token at https://aqicn.org/data-platform/token/
  - `OPENAQ_API_KEY`: Register at https://explore.openaq.org/register
  - **Open-Meteo**, **World Bank Open Data**, **NASA EONET v3**, **Nominatim**, and **Overpass API** work out-of-the-box without API keys.
- **Optional Sample Demo Data**: Set `SEED_DEMO_DATA=true` if you want initial sample map markers/pledges/drives (all clearly labeled `Sample Demo` in the UI). Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` to auto-create an initial administrator account.

### 3. Run Backend & Frontend

In terminal 1:
```bash
npm run dev:backend
```

In terminal 2:
```bash
npm run dev:frontend
```

Frontend runs on `http://localhost:5173` (proxying `/api` to `http://localhost:5000`).

---

## Testing & Production Build

Run backend integration tests (9 full-stack API test cases):
```bash
npm test --prefix backend
```

Build optimized frontend production bundle:
```bash
npm run build
```

---

## Production Deployment Guide

### 1. Database — MongoDB Atlas
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow network access (`0.0.0.0/0` or Render outbound IPs).
3. Copy the `mongodb+srv://...` connection string for `MONGODB_URI`.

### 2. Backend — Render
1. Push this repository to **GitHub**.
2. Create a new **Web Service** on [Render](https://render.com) connected to your GitHub repo (or use `render.yaml` Blueprint).
3. Set Root Directory to `backend`, Build Command `npm install`, Start Command `npm start`.
4. Add Environment Variables:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your-atlas-uri>`
   - `JWT_SECRET=<strong-random-64-char-secret>`
   - `CLIENT_URL=https://your-vercel-domain.vercel.app`
   - Optional: `WAQI_API_TOKEN`, `OPENAQ_API_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`

### 3. Frontend — Vercel
1. Import the GitHub repo in [Vercel](https://vercel.com).
2. Set **Root Directory** to `frontend`.
3. Vercel auto-detects Vite (`npm run build`, output `dist`). `frontend/vercel.json` handles SPA client routing.
4. Set Environment Variable:
   - `VITE_API_BASE_URL=https://your-render-backend.onrender.com/api`
5. Deploy and update `CLIENT_URL` on Render to include your custom domain and Vercel URL.

### 4. Custom Domain Guidance
- In Vercel Project Settings -> **Domains**, add your custom domain (e.g., `greencity.example.org`) and configure the `A`/`CNAME` DNS records.
- Add the custom domain to `CLIENT_URL` in Render (comma-separated if supporting multiple origins) so CORS permits production requests.
