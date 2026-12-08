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
```powershell
cd backend
npm install
npm run seed
npm run dev
```

## Performance Evidence (Lazy Loading)

> **Note:** `React.lazy()` and `Suspense` for `AgentPanel` were already implemented in Task 1, so a pre-lazy-loading build was not separately measured. Below are the actual measured production build results from `npm run build`:

| Build | Main JS bundle size |
|---|---|
| Before lazy loading | Not measured (lazy loading was already implemented in Task 1) |
| After lazy loading | `284.46 kB` (`dist/assets/index-D57pGuqu.js`, gzip: `89.22 kB`) |

- **Separate `AgentPanel` chunk:** `dist/assets/AgentPanel-DgRQ9XNA.js` — `5.59 kB` (gzip: `1.77 kB`)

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

## Task 3 Summary (Express REST API, Middleware Pipeline & JWT Authentication)
- Built the Express + Mongoose backend in `backend/` connected to `mongodb://127.0.0.1:27017/my_project` with explicit collection names `Customer`, `Hub`, and `Parcel`.
- Implemented global `requestLogger` (`[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` via `res.on('finish')`), `authGuard` (JWT verification), `authorize(...roles)` (403 role guard), `validateParcel` (400 validation before DB queries), `notFoundHandler` (404), and `errorHandler` (global safe JSON errors).
- Implemented all 8 `/api/v1/` endpoints for auth, hubs, and parcels.

### Backend Run Command
```powershell
cd backend
npm install
npm run dev
```

## Richardson Maturity Model (RMM)

**Level 2 (HTTP Verbs + Resources + Status Codes)**

This API is at **Richardson Maturity Model Level 2** because it exposes distinct resource URIs (`/api/v1/auth/*`, `/api/v1/hubs/*`, `/api/v1/parcels/*`), uses standard HTTP methods semantically (`GET`, `POST`, `PATCH`), and returns appropriate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It is not Level 3 because responses do not include HATEOAS hypermedia links or action controls.

## Task 4 Summary (MongoDB + Mongoose Schema Design, Validation & Business Rules)

### Schemas & Validation
- **Customer (`Customer` collection):** `name` (required), `email` (required, unique, lowercase), `password` (required, `select: false`), `phone`, `role` (`customer`, `agent`, `admin`, default `customer`), `{ timestamps: true }`. Login uses `.select('+password')`.
- **Hub (`Hub` collection):** `name` (required), `city` (required), `pincode` (required, `/^[0-9]{6}$/`), `isOperational` (default `true`), `{ timestamps: true }`.
- **Parcel (`Parcel` collection):** `trackingId` (required, unique), `customerId` (ref `Customer`), `originHubId` (ref `Hub`), `destinationCity` (required), `weightKg` (`0.1`–`30`), `serviceType` (`standard`/`express`, default `standard`), `charge` (min `0`), `status` (`booked`, `in-transit`, `out-for-delivery`, `delivered`, `cancelled`), `{ timestamps: true }`.
- **Compound Index:** `{ customerId: 1, createdAt: -1 }` on `Parcel`.

### Hub Seed Data (`backend/seedHubs.js`)
Run `npm run seed` in `backend/` to idempotently insert 3 hubs:
- `Ahmedabad Central` (`380001`, `isOperational: true`)
- `Surat Hub` (`395003`, `isOperational: true`)
- `Pune Hub` (`411001`, `isOperational: false`)

To view them in MongoDB Compass: connect to `mongodb://127.0.0.1:27017`, open `my_project`, and select the `Hub` collection.

### Business Rules & Error Mapping
- **Charge Calculation:** Standard `50 + (20 * weightKg)`, Express `(50 + (20 * weightKg)) * 1.5`, rounded to nearest rupee (2 kg express = `₹135`). Server ignores client-supplied `charge`.
- **Tracking ID:** `SP` + timestamp + 4 random digits (e.g. `SP17967205485311464`).
- **Cancellation Rule:** Only the owning customer can cancel a parcel, and only while `status === 'booked'`.
- **Forward-Only Status Flow:** `['booked', 'in-transit', 'out-for-delivery', 'delivered']`. Rejects skipped, backward, or post-`delivered`/`cancelled` updates with HTTP `400`.
- **Database Error Mapping:**
  - `ValidationError` → HTTP `400` `{ success: false, message: "Validation failed", errors: [...] }`
  - Duplicate key (`11000`) → HTTP `409`
  - `CastError` (invalid ObjectId) → HTTP `400` `{ "success": false, "message": "Invalid ID format" }`

### Task 4 Actual Test Results
| Test Case | Expected | Actual Result |
|---|---|---|
| Seed 3 hubs (1 non-operational) | 3 hubs, `Pune Hub` false | Passed (3 hubs: `Ahmedabad Central`, `Surat Hub`, `Pune Hub`) |
| Parcel compound index `{ customerId: 1, createdAt: -1 }` | Index present in MongoDB | Passed (`[{"_id":1},{"trackingId":1},{"customerId":1,"createdAt":-1}]`) |
| Book 2 kg express parcel (with fake client charge `999`) | `201`, charge `135` | Passed (`201`, `Charge: 135`, `SP17967205485311464`) |
| Book using non-operational hub (`Pune Hub`) | `400` | Passed (`400`, `"Selected origin hub is currently not operational"`) |
| Book using nonexistent hub | `400` | Passed (`400`, `"Origin hub does not exist"`) |
| Weight `< 0.1` or `> 30` | `400` | Passed (`400` for `0.05` and `35`) |
| Cancel booked parcel, then cancel again | `200`, then `400` | Passed (`200` `cancelled`, then `400`) |
| Invalid ObjectId (`CastError`) | `400` | Passed (`400`, `{ "success": false, "message": "Invalid ID format" }`) |

### Task 4 Screenshots to Capture
1. **MongoDB Compass — Collections:** `my_project` showing `Customer`, `Hub`, and `Parcel`.
2. **MongoDB Compass — Seeded Hubs:** `Hub` collection showing all 3 hubs including `Pune Hub` (`isOperational: false`).
3. **MongoDB Compass — Parcel Document:** `Parcel` document showing `trackingId`, `charge`, `status`, `createdAt`, `updatedAt`.
4. **MongoDB Compass — Parcel Indexes:** `Parcel` Indexes tab showing `customerId_1_createdAt_-1`.
5. **Postman — Non-Operational Hub Rejection:** `POST /api/v1/parcels` with `Pune Hub` returning HTTP `400`.
6. **Postman — Database Error Mapping:** `PATCH /api/v1/parcels/invalid-id/cancel` returning HTTP `400` (`Invalid ID format`) or duplicate email returning HTTP `409`.

## Task 5 Summary (Caching, Event-Driven Processing & Scaling Analysis)

### In-Memory Caching (`node-cache`)
- Shared cache instance in `backend/config/cache.js` with `stdTTL: 60` (60 seconds) and cache key `hubs:all`.
- `GET /api/v1/hubs` checks `cache.get('hubs:all')`: returns `X-Cache: HIT` from memory without querying MongoDB, or queries MongoDB on `X-Cache: MISS` and stores the result for 60s.
- `PATCH /api/v1/hubs/:id` calls `cache.del('hubs:all')` only after a successful database update so subsequent `GET /api/v1/hubs` requests return fresh data.

### Hub Cache Response-Time Measurements
Measured locally against `GET /api/v1/hubs` (note: you can also replace these with your own Postman response times if required):

| Request | Cache status | Response time (ms) |
|---|---|---:|
| 1 | MISS | 7.95 |
| 2 | MISS | 4.35 |
| 3 | MISS | 3.54 |
| 4 | HIT | 2.20 |
| 5 | HIT | 2.00 |
| 6 | HIT | 1.81 |
| Average | MISS | 5.28 |
| Average | HIT | 2.00 |

Cache HIT requests were faster on average (`2.00 ms` vs `5.28 ms`) because the server returned previously stored hub data from memory instead of querying MongoDB.

### Asynchronous EventEmitter & Notification Listener
- `backend/events/parcelEvents.js` exports a single shared `ParcelEvents` (`EventEmitter`) instance.
- `backend/listeners/notificationListener.js` is registered once at startup in `backend/server.js` and listens for `parcel-booked` with `{ trackingId, destinationCity, customerEmail }`, simulating a 2-second SMS notification with `try/catch` error isolation.
- `POST /api/v1/parcels` emits `parcel-booked` after saving the parcel and immediately returns HTTP `201` without waiting for the 2-second listener.

Actual terminal timing output from booking test:
```text
[NOTIFY] start - 2026-12-08T09:08:49.210Z - SP17967209292062215 (cust5_1796720929006@example.com -> Surat)
[POST] [/api/v1/parcels] [201] [6 ms]
[NOTIFY] done - 2026-12-08T09:08:51.221Z - SP17967209292062215
```

## Scaling Analysis – Three Backend Instances

With 3 load-balanced instances, `node-cache` keeps separate per-instance memory, so invalidating `hubs:all` on instance A leaves stale data on instances B and C; replace it with **Redis** as a shared distributed cache. Similarly, in-process `EventEmitter` events emitted on instance A are invisible to instances B and C and are lost if the process crashes; replace it with a durable message broker like **RabbitMQ** or **Redis Streams** consumed by background workers. In a stateless service design, instances must not hold shared application state or pending work in local memory so any instance can handle any request reliably.

### Task 5 Screenshots to Capture
1. **Postman (`X-Cache: MISS`):** First `GET http://localhost:5000/api/v1/hubs` showing `X-Cache: MISS` in Response Headers.
2. **Postman (`X-Cache: HIT`):** Second `GET http://localhost:5000/api/v1/hubs` showing `X-Cache: HIT` in Response Headers.
3. **Postman Response Times:** Response times for 3 `MISS` and 3 `HIT` requests.
4. **Postman Cache Invalidation:** Agent `PATCH /api/v1/hubs/:id` followed by `GET /api/v1/hubs` returning `X-Cache: MISS` with updated `isOperational`.
5. **Backend Terminal:** Console showing `[NOTIFY] start`, `[POST] [/api/v1/parcels] [201]`, and `[NOTIFY] done` (~2s later).
6. **README.md:** Showing the response-time table and 3-instance scaling analysis.
