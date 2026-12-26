# TravelSync — Plan Smarter. Travel Better.

A modern, full-stack travel planning web application built with **React, Vite, Tailwind CSS, Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, Recharts, and Lucide Icons**.

### Local URLs
- **Frontend App:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:5001/api](http://localhost:5001/api)
- **API Health Check:** [http://localhost:5001/api/health](http://localhost:5001/api/health)

---

## Features

- **Landing Page**: Hero destination search bar, Popular & Trending destinations, Why Choose TravelSync, How It Works, Testimonials, CTA, and responsive Navbar/Footer.
- **Explore Destinations**: Live search, country/budget/category filters (Adventure, Beach, Mountains, Historical, Nature, City), sorting, destination detail pages, and bookmarking favourites.
- **Trip Planner**: Create, edit, and delete trips with dates, travellers, budget, and travel notes. Full **day-wise itinerary builder** to add, edit, complete, and remove activities.
- **Budget Management**: Track expenses across Transport, Hotel, Food, Activities, and Other with live remaining budget calculation and interactive Recharts pie & bar charts (planned vs. actual).
- **Authentication & Profile**: Registration, login/logout, bcrypt password hashing, JWT protected routes, profile editing, password change, and forgot-password flow.
- **User Dashboard**: Live MongoDB-backed stats (total trips, upcoming, completed, saved places, total budget), recent trip activity, and expense overview chart.
- **Admin Dashboard**: Role-protected admin console to view platform KPIs, registered users, user trips, and full CRUD for destinations and categories.

---

## Project Structure

```
TravelSync/
├── .env.example
├── package.json
├── README.md
├── backend/
│   ├── config/db.js          # MongoDB connection (with dev in-memory fallback)
│   ├── controllers/          # REST API controllers
│   ├── middleware/           # JWT auth, adminOnly, error handler
│   ├── models/               # Mongoose schemas (User, Destination, Category, Trip, Expense)
│   ├── routes/               # Express route definitions
│   ├── seed/seedData.js      # Realistic sample data seeder
│   ├── .env.example
│   └── server.js
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── .env.example
    └── src/
        ├── api/axios.js
        ├── context/          # AuthContext & ToastContext
        ├── components/       # Reusable UI & modals
        ├── pages/            # All public, user, and admin pages
        ├── App.jsx
        └── main.jsx
```

---

## Demo Accounts (Seeded Automatically)

| Role      | Email                   | Password       |
|-----------|-------------------------|----------------|
| Traveller | `demo@travelsync.com`   | `Password123!` |
| Admin     | `admin@travelsync.com`  | `Password123!` |

*(You can also click the quick demo buttons on the `/login` page.)*

---

## Quick Start (Local Development)

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Environment Variables
Copy `backend/.env.example` to `backend/.env` and set a strong `JWT_SECRET` and your `MONGO_URI`.

> **Note:** When `NODE_ENV=development` and `USE_MEMORY_DB_FALLBACK=true` (the default), if a local MongoDB daemon is not running, the backend automatically starts an in-memory MongoDB server and seeds realistic sample data so the app works immediately out of the box. To use persistent local or Atlas MongoDB, set `MONGO_URI` in `backend/.env`.

### 3. Seed Data (Optional when using persistent MongoDB)
```bash
npm run seed
```
Use `node backend/seed/seedData.js --force` to reset and re-seed.

### 4. Run Backend & Frontend
In two terminals:
```bash
npm run dev:backend   # http://localhost:5001
npm run dev:frontend  # http://localhost:5173
```

---

## REST API Overview

| Prefix | Description |
|--------|-------------|
| `/api/auth` | Register, login, forgot password, current user (`/me`) |
| `/api/users` | Profile, password update, dashboard statistics |
| `/api/destinations` | List, filter, search, categories, destination details |
| `/api/trips` | CRUD trips & day-wise itinerary items |
| `/api/expenses` | CRUD expenses & category/budget summaries |
| `/api/favourites` | List & toggle favourite destinations |
| `/api/admin` | Admin stats, users, trips, destinations & categories CRUD |
| `/api/health` | Service health check |
