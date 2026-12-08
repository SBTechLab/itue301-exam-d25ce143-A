# SwiftParcel – Courier Booking & Tracking System

ITUE301 Practical Examination Project built with React (Vite), React Router DOM, Context API, Express, and MongoDB/Mongoose.

## Task 1 Summary
- React + Vite frontend with `BrowserRouter`, `Routes`, and `Link`-based `NavBar`.
- `AuthContext` managing `customer`, `token`, `role`, `login()`, and `logout()`.
- `ProtectedRoute` redirecting unauthenticated users to `/` and restricting `/agent` to `role === "agent"`.
- Reusable `ParcelCard` component with status colour-map badges, `EXPRESS` tag, and `Cancel` button for `booked` parcels.
- `BookParcelPage` with live estimated charge calculation during rendering.

## Task 2 Summary
- Configured `VITE_API_URL=http://localhost:5000` in `frontend/.env` and created a reusable `apiRequest` helper in `frontend/src/api/api.js`.
- Connected `MyParcelsPage` to `GET /api/v1/parcels/my` with `loading`, `error`, and `parcels` states, `401` auto-logout/redirect, and frontend status filtering (`All`, `booked`, `in-transit`, `out-for-delivery`, `delivered`, `cancelled`).
- Connected `ParcelCard` Cancel action to `PATCH /api/v1/parcels/:id/cancel` in `MyParcelsPage` with in-place state updates and duplicate-click prevention.
- Connected `BookParcelPage` form submission to `POST /api/v1/parcels`, displaying the server-returned `trackingId`.
- Lazy-loaded `AgentPanel` via `React.lazy()` and `Suspense` with fallback `"Loading agent tools…"`.

## API Endpoints Used
- `GET /api/v1/parcels/my` — Fetch logged-in customer's parcels (`Authorization: Bearer <token>`).
- `PATCH /api/v1/parcels/:id/cancel` — Cancel a `booked` parcel by database `_id`.
- `POST /api/v1/parcels` — Book a new parcel and receive server-generated `trackingId` and `charge`.

## Environment Variable Configuration

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000
```

### Backend (`backend/.env` / `backend/.env.example`)
```env
MONGO_URI=mongodb://127.0.0.1:27017/my_project
PORT=5000
JWT_SECRET=your_jwt_secret_here
```

## How to Run

### Frontend
```powershell
cd frontend
npm install
npm run dev
```

### Backend
*(Backend Express server will be implemented in Task 3.)*

## Performance Evidence (Lazy Loading)

> **Note:** `React.lazy()` and `Suspense` for `AgentPanel` were already implemented in Task 1, so a pre-lazy-loading build was not separately measured. Below are the actual measured production build results from `npm run build`:

| Build | Main JS bundle size |
|---|---|
| Before lazy loading | Not measured (lazy loading was already implemented in Task 1) |
| After lazy loading | `274.27 kB` (`dist/assets/index-CkNL8DW0.js`, gzip: `86.92 kB`) |

- **Separate `AgentPanel` chunk:** `dist/assets/AgentPanel-CL7H29Oy.js` — `0.61 kB` (gzip: `0.36 kB`)

## Screenshot Instructions

1. **Terminal Build Output:**
   - Run `cd frontend && npm run build`.
   - Capture the terminal output showing `dist/assets/AgentPanel-CL7H29Oy.js` as a separate chunk.

2. **Browser DevTools Network Tab (Lazy Loading Verification):**
   - Open Browser DevTools (`F12`) and select the **Network** tab.
   - Set network throttling to **Slow 3G**.
   - Clear existing network requests.
   - Open `/my-parcels` and confirm the `AgentPanel` chunk has **not** downloaded.
   - Navigate to `/agent` (logged in as an agent) and confirm `AgentPanel-*.js` downloads on demand.
