# Obsidian — Real-Time Stock Simulator

A full-stack real-time stock trading simulator built around Indian equities (NSE symbols). Users start with a virtual balance of ₹10,00,000, watch live simulated price ticks streamed every 2 seconds over WebSockets, execute buy/sell orders, track portfolio P&L, and compete on a live net-worth leaderboard against seeded trading bots and other users.

---

## Tech Stack

### Frontend (`Stock-simulation/frontend`)
| Category | Technology |
| --- | --- |
| Framework & Build Tool | React 19 (`react`, `react-dom`), Vite 8 (`@vitejs/plugin-react`) |
| Routing | React Router v7 (`react-router-dom`) |
| State Management | Zustand (`zustand`) with `localStorage` persistence |
| Styling & UI | Tailwind CSS 3, PostCSS, Autoprefixer, Lucide React icons |
| Charts & Feedback | Recharts (`AreaChart`, `ComposedChart`), React Toastify, Framer Motion |
| Networking & Realtime | Axios (REST API), Socket.IO Client (`socket.io-client`) |

### Backend (`Stock-simulation/backend`)
| Category | Technology |
| --- | --- |
| Runtime & Web Framework | Node.js, Express 5 |
| Real-Time Engine | Socket.IO 4 (`socket.io`) over Node `http.Server` |
| Database & ODM | MongoDB via Mongoose 9, with automatic `mongodb-memory-server` fallback |
| Authentication & Security | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, CORS (`cors`), `dotenv`, `express-validator` |

---

## Architecture

### System Overview

```mermaid
flowchart LR
    subgraph Client["Frontend (React + Vite :3000)"]
        UI["Pages (Dashboard, Market, Terminal, Portfolio, Leaderboard)"]
        Store["Zustand Auth Store (JWT + User Balance)"]
        RestClient["Axios REST Client"]
        WSClient["Socket.IO Client"]
        UI --> Store
        UI --> RestClient
        UI --> WSClient
    end

    subgraph Server["Backend (Express + Socket.IO :5000)"]
        API["Express REST Routes (/api/*)"]
        AuthMW["JWT Auth Middleware (protect)"]
        Controllers["Controllers (Auth, Stock, Trade, Portfolio, Transaction, Leaderboard)"]
        Sim["Market Simulation Service (2s tick + seeding)"]
        WSServer["Socket.IO Server (market-update)"]
        API --> AuthMW --> Controllers
        Sim --> WSServer
    end

    subgraph Data["Persistence Layer"]
        Mongoose["Mongoose ODM"]
        Mongo["MongoDB (MONGO_URI) or In-Memory MongoDB"]
        Mongoose --> Mongo
    end

    RestClient -- "HTTP + Bearer JWT" --> API
    WSClient <-- "WebSocket" --> WSServer
    Controllers --> Mongoose
    Sim --> Mongoose
```

### Key Architectural Flows

1. **Database Connection & Fallback (`backend/config/db.js`)**
   - Attempts to connect to `process.env.MONGO_URI` with a 2-second server selection timeout.
   - If local/external MongoDB is unavailable or `MONGO_URI` is unset, automatically boots an in-memory instance via `MongoMemoryServer`.

2. **Market Seeding & Real-Time Simulation (`backend/services/socketService.js`)**
   - On server startup, `socketService.init(server)` attaches Socket.IO to the HTTP server and calls `startMarketSimulation()`.
   - `seedStocks()` resets `Stock`, `Portfolio`, and `Transaction` collections, seeds Indian equity tickers with 20 historical price points each, and creates 5 simulated bot accounts with initial holdings.
   - Every **2,000 ms**, the simulation loop applies a random walk (`±0.5%` volatility) to every stock, appends to a rolling 50-point `history` array, persists updates to MongoDB, and broadcasts the updated array via the `market-update` Socket.IO event.

3. **Authentication & Protected Routes (`backend/middleware/authMiddleware.js`, `frontend/src/store/authStore.js`)**
   - Registration (`POST /api/auth/register`) hashes passwords with `bcryptjs`, creates a `User` (default balance `1,000,000`) and an empty `Portfolio`, and returns a 30-day JWT signed with `JWT_SECRET`.
   - Protected backend endpoints verify `Authorization: Bearer <token>` and attach `req.user`.
   - On the frontend, `ProtectedRoute` in `App.jsx` checks `useAuthStore().token` and redirects unauthenticated users to `/login`.

4. **Trade Execution (`backend/controllers/tradeController.js`)**
   - **Buy (`POST /api/trade/buy`)**: Validates stock existence, positive quantity, and sufficient `user.balance`; deducts cost, records a `Transaction`, and creates or updates the holding's weighted `averagePrice` in `Portfolio`.
   - **Sell (`POST /api/trade/sell`)**: Validates holding quantity; credits revenue to `user.balance`, records a `Transaction`, and decrements or removes the holding from `Portfolio`.

---

## Project Structure

```text
Real-Time-stock-simulator/
└── Stock-simulation/
    ├── backend/
    │   ├── config/
    │   │   └── db.js                 # MongoDB connection + MongoMemoryServer fallback
    │   ├── controllers/              # Route handlers (auth, stock, trade, portfolio, transaction, leaderboard)
    │   ├── middleware/
    │   │   └── authMiddleware.js     # JWT Bearer verification (protect)
    │   ├── models/                   # Mongoose schemas: User, Stock, Portfolio, Transaction
    │   ├── routes/                   # Express routers mounted under /api/*
    │   ├── services/
    │   │   └── socketService.js      # Socket.IO server, stock/bot seeding, 2s price simulator
    │   ├── server.js                 # Express + HTTP + Socket.IO entrypoint
    │   └── package.json
    └── frontend/
        ├── src/
        │   ├── components/
        │   │   └── Navbar.jsx        # Sidebar navigation & logout
        │   ├── pages/                # Login, Register, Dashboard, Market, Terminal, Portfolio, Leaderboard
        │   ├── store/
        │   │   └── authStore.js      # Zustand auth & balance state
        │   ├── App.jsx               # BrowserRouter & ProtectedRoute layout
        │   └── main.jsx
        ├── tailwind.config.js
        ├── vite.config.js            # Dev server on port 3000 with /api proxy to :5000
        └── package.json
```

---

## Data Models

| Model | Key Fields |
| --- | --- |
| `User` | `name`, `email` (unique), `password` (hashed), `balance` (default `1000000`) |
| `Stock` | `symbol` (unique), `name`, `currentPrice`, `previousPrice`, `history[{ price, timestamp }]` |
| `Portfolio` | `userId` (`ref: User`), `holdings[{ stockId (ref: Stock), quantity, averagePrice }]` |
| `Transaction` | `userId` (`ref: User`), `stockId` (`ref: Stock`), `type` (`buy` \| `sell`), `quantity`, `price` |

---

## API & WebSocket Reference

### REST Endpoints (`/api/*`)

| Endpoint | Method | Auth | Description |
| --- | --- | --- | --- |
| `/api/auth/register` | `POST` | Public | Register a new user and initialize portfolio |
| `/api/auth/login` | `POST` | Public | Authenticate user and return JWT |
| `/api/stocks` | `GET` | Bearer JWT | List all stocks and price history |
| `/api/stocks/:id` | `GET` | Bearer JWT | Get a single stock by ID |
| `/api/trade/buy` | `POST` | Bearer JWT | Buy shares (`{ stockId, quantity }`) |
| `/api/trade/sell` | `POST` | Bearer JWT | Sell shares (`{ stockId, quantity }`) |
| `/api/portfolio` | `GET` | Bearer JWT | Fetch current user's populated holdings |
| `/api/transactions` | `GET` | Bearer JWT | Fetch user's trade history (newest first) |
| `/api/leaderboard` | `GET` | Bearer JWT | Top 10 users/bots ranked by cash + live portfolio value |

### WebSocket Events
- **`market-update`** (server -> client): Emitted every 2 seconds with the full array of updated `Stock` documents.

---

## Running Locally

### 1. Configure Backend Environment
Create `Stock-simulation/backend/.env`:

```env
PORT=5000
JWT_SECRET=your_jwt_secret
# Optional: omit to use the built-in in-memory MongoDB fallback
# MONGO_URI=mongodb://localhost:27017/stock-sim
```

### 2. Install & Start Backend
```bash
cd Stock-simulation/backend
npm install
node server.js
```

### 3. Install & Start Frontend
```bash
cd Stock-simulation/frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:3000` (or the next available port such as `3001` if `3000` is in use) and communicates with the backend on `http://localhost:5000`.
