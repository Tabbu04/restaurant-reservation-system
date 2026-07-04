# Restaurant Reservation Management System

A full-stack web application for managing restaurant table reservations, supporting both customer bookings and administrative oversight.

## Live Links

- **Frontend (live app):** https://restaurant-reservation-system-taupe.vercel.app/
- **Backend API:** https://restaurant-reservation-api-tsic.onrender.com/
- **GitHub Repo:** https://github.com/Tabbu04/restaurant-reservation-system

## Tech Stack

- **Frontend:** React (Vite), React Router, Axios
- **Backend:** Node.js, Express
- **Database:** MongoDB (hosted on Railway)
- **Authentication:** JWT (JSON Web Tokens), bcrypt for password hashing
- **Deployment:** Backend on Render, Frontend on Vercel

## Demo Credentials

**Admin account (seeded):**
- Email: `admin@restaurant.com`
- Password: `admin123`

**Customer account:** Sign up with any email/password via the Sign Up page.

## Setup Instructions (Local Development)

### Prerequisites
- Node.js installed
- A MongoDB connection string (Atlas, Railway, or local MongoDB)

### Backend Setup
```bash
cd server
npm install
```

Create a `.env` file in `server/` with:
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000

Seed the database with an admin user and sample tables:
```bash
node seed.js
```

Start the backend:
```bash
npm run dev
```

### Frontend Setup
```bash
cd client
npm install
```

Create a `.env` file in `client/` with:
VITE_API_URL=http://localhost:5000/api

Start the frontend:
```bash
npm run dev
```

Visit `http://localhost:5173`.

## Assumptions Made

- Single restaurant with a fixed set of tables (seeded via script, not managed through an admin UI).
- Reservation times are booked in fixed 1-hour time slots (e.g. `18:00-19:00`) rather than arbitrary custom time ranges. This significantly simplifies conflict detection while still fully satisfying the requirement to prevent overlapping bookings.
- Table capacity is checked as a simple "guests ≤ capacity" rule — the system does not attempt to optimize which table is assigned, customers select their own table from a list.
- Cancelled reservations are soft-deleted (marked with `status: 'cancelled'`) rather than removed from the database, preserving history and automatically freeing up that time slot for new bookings.
- Public signup always creates a `customer` role account. Admin accounts are created only via a seed script, not through public signup, as a security measure.

## Reservation & Availability Logic

When a customer attempts to book a table, the backend performs three checks in sequence:

1. **Table existence** — confirms the requested table ID is valid.
2. **Capacity check** — rejects the booking if `guests > table.capacity`.
3. **Conflict check** — queries for any existing reservation with the same `table`, `date`, and `timeSlot`, and a status of `confirmed`. If one exists, the booking is rejected with a `409 Conflict` status. Cancelled reservations are excluded from this check, so a freed-up slot becomes immediately available.

If all three checks pass, the reservation is created with `status: 'confirmed'`.

Admin updates to an existing reservation (date/time/table changes) re-run the same conflict check, excluding the reservation being edited itself, to prevent it from "conflicting with itself."

## Role-Based Access (Customer vs Admin)

Authentication uses JWT. On login/signup, a token is issued containing the user's `id` and `role`. This token must be included in the `Authorization: Bearer <token>` header for all protected routes.

Two middleware layers enforce access control on the backend:
- **`protect`** — verifies the token is valid and the user is logged in.
- **`authorize('admin')`** — checks the decoded role and rejects with `403 Forbidden` if it doesn't match.

Routes are structured so customer routes only allow access to a user's own data (e.g. a customer can only view/cancel their own reservations, enforced by comparing `reservation.user` against the logged-in user's ID), while admin routes bypass that ownership restriction entirely and allow viewing/modifying any reservation.

The frontend also implements role-aware routing (customers and admins are redirected to different dashboards after login), but this is a UX convenience only — the actual security boundary is enforced server-side via the middleware above.

## Known Limitations

- Time slots are fixed, predefined 1-hour buckets rather than fully flexible custom time ranges.
- No admin UI for managing tables (add/edit/remove) — tables are seeded via a script. The backend design supports adding this without schema changes.
- No email notifications or reminders (explicitly out of scope per assignment).
- Render's free tier spins down after inactivity; the first request after idle time may take 30-50 seconds to respond while the server wakes up.
- No automated test suite (manual API and UI testing was performed instead, given the project timeframe).

## Areas for Improvement (With Additional Time)

- Admin UI for full reservation editing (date/time/table changes), not just cancellation — the backend route already supports this.
- Admin UI for table management (add/remove tables, adjust capacity).
- Flexible time-range bookings instead of fixed slots, with proper overlap-interval logic.
- Automated tests (unit tests for the conflict-detection logic in particular, since it's the most critical business logic).
- Email confirmation on booking/cancellation.
- Pagination for the admin's "all reservations" view, for scalability with large data.