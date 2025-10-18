## Validation Test #2 (Nexa)

Backend (Node.js 22, Express, SQLite3) + Frontend (React + Vite) implementing the flow: Create order → Assign master → Attach ADL → Complete order.

### Tech Stack
- Backend: Node.js 22 (ESM), Express, `sqlite3` with `sqlite` (async/await). Migrated from better-sqlite3.
- Frontend: React + Vite + TypeScript + TailwindCSS.

### URLs
- Backend base URL: `http://localhost:3000`
- Frontend base URL: `http://localhost:5173`
- API Documentation (Swagger UI): `http://localhost:3000/api-docs`

### Folder Structure
```
Validation Test #2/
  ├── controllers/
  ├── data/
  ├── db/
  ├── frontend/
  ├── models/
  ├── repositories/
  ├── routes/
  ├── services/
  ├── utils/
  ├── package.json
  ├── package-lock.json
  ├── seed.js
  ├── server.js
  └── README.md
```

---

### Prerequisites
- Node.js 22.x

### Quick Start (Recommended)

#### 1. Install Dependencies
```bash
# Install all dependencies for both backend and frontend
npm run install:all
```

#### 2. Start the Application
```bash
# Run both backend and frontend in parallel
npm run dev:all
```

This will start:
- **Backend** at `http://localhost:3000` (with auto-reload via nodemon)
- **Frontend** at `http://localhost:5173` (with Vite dev server)

#### 3. Access the Application
- Open your browser and go to `http://localhost:5173`
- The frontend will automatically connect to the backend API
- Backend API is available at `http://localhost:3000`

### How to Run and Start the App

**Complete setup and start in 2 commands:**
```bash
npm run install:all    # Install all dependencies
npm run dev:all        # Start both backend and frontend
```

**What happens when you run these commands:**
- `install:all` installs dependencies in both root directory (backend) and `frontend/` folder
- `dev:all` starts both services simultaneously with colored output for easy identification
- Backend runs with nodemon for automatic restart on file changes
- Frontend runs with Vite for hot module replacement

**To stop the application:**
- Press `Ctrl+C` in the terminal to stop both services

**Troubleshooting:**
- If ports 3000 or 5173 are already in use, stop other services or change ports in `.env` (backend) and `vite.config.ts` (frontend)
- Make sure Node.js 22.x is installed: `node --version`
- If you encounter permission issues, try running with `sudo` (macOS/Linux) or as Administrator (Windows)

### Manual Setup (Alternative)

#### 1) Install & Run Backend
```bash
npm install
npm start
```

Optional commands:
```bash
# Dev with auto-reload
npm run dev

# Seed sample masters
npm run seed
```

Environment (optional): create `.env`
```bash
PORT=3000
DB_PATH=./data/nexa.db
```

#### 2) Install & Run Frontend
```bash
cd frontend
npm install
npm run dev
```

Open the app at `http://localhost:5173` (it calls the backend at `http://localhost:3000`).

---

### SQLite Schema (reference)
```sql
-- masters
CREATE TABLE IF NOT EXISTS masters (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  rating REAL NOT NULL DEFAULT 0,
  isAvailable INTEGER NOT NULL DEFAULT 1,
  geo_lat REAL,
  geo_lng REAL
);

-- orders
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  customerName TEXT,
  customerPhone TEXT,
  geo_lat REAL,
  geo_lng REAL,
  assignedMasterId INTEGER,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  FOREIGN KEY (assignedMasterId) REFERENCES masters(id)
);

-- adl_media
CREATE TABLE IF NOT EXISTS adl_media (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  orderId INTEGER NOT NULL,
  type TEXT NOT NULL,
  url TEXT NOT NULL,
  gps_lat REAL,
  gps_lng REAL,
  capturedAt TEXT,
  meta TEXT,
  FOREIGN KEY (orderId) REFERENCES orders(id)
);
```

---

### API Documentation

The API documentation is available via Swagger UI at:
**http://localhost:3000/api-docs**

This interactive documentation provides:
- Complete API endpoint reference
- Request/response schemas
- Try-it-out functionality for testing endpoints
- Detailed parameter descriptions and examples

The documentation is automatically generated from JSDoc comments in the route files and includes all the main API endpoints for orders and masters management.

---

### REST API (curl examples)

Base URL: `http://localhost:3000`

#### Health
```bash
curl http://localhost:3000/health
```

#### List masters
```bash
curl http://localhost:3000/masters
```

#### Create order
```bash
curl -X POST http://localhost:3000/orders \
  -H "Content-Type: application/json" \
  -d '{
    "title":"Washer issue",
    "description":"Leaking water",
    "geo_lat":40.73061,
    "geo_lng":-73.935242,
    "customerName":"John",
    "customerPhone":"+1-555-0100"
  }'
```

#### Assign master
```bash
curl -X POST http://localhost:3000/orders/1/assign
```

#### Attach ADL
```bash
curl -X POST http://localhost:3000/orders/1/adl \
  -H "Content-Type: application/json" \
  -d '{
    "type":"photo",
    "url":"https://example.com/photo1.jpg",
    "gps_lat":40.7307,
    "gps_lng":-73.9353,
    "capturedAt":"2025-01-01T10:00:00.000Z",
    "meta":{"note":"initial"}
  }'
```

#### Complete order
```bash
curl -X POST http://localhost:3000/orders/1/complete
```

#### Get order details
```bash
curl http://localhost:3000/orders/1
```

#### Update order status
```bash
curl -X PATCH http://localhost:3000/orders/1/status \
  -H "Content-Type: application/json" \
  -d '{"status":"in_progress"}'
```

#### Cancel order (reject)
```bash
curl -X POST http://localhost:3000/orders/1/cancel
```

Notes:
- Assignment picks nearest available, tie-break by higher rating, then lower active load.
- Completion requires at least one ADL entry with GPS + timestamp.
- Distance calc uses Haversine in `utils/geo.js`.

---

### Code Organization
- routes/
- controllers/
- services/
- repositories/
- models/
- utils/
- db/

These layers are implemented at the root level of the project.

---

### Unit Tests

The project includes comprehensive unit tests covering key business logic and integration points.

#### Running Tests
```bash
npm run test
```

#### Test Coverage
The test suite covers the following features:

1. **Master Assignment Logic** (`tests/assignment.test.js`)
   - Tests the algorithm for assigning the nearest available master
   - Validates tie-breaking logic: distance → rating → active load
   - Covers error cases (no available masters, invalid order status, etc.)

2. **ADL Enforcement Logic** (`tests/adl-enforcement.test.js`)
   - Tests validation that ADL must include GPS coordinates and timestamp
   - Verifies order completion is blocked when ADL requirements are missing
   - Covers both direct completion and status update scenarios

3. **Swagger UI Integration** (`tests/swagger-integration.test.js`)
   - Verifies `/api-docs` endpoint returns HTTP 200 OK
   - Tests that Swagger UI loads correctly with proper documentation
   - Validates OpenAPI specification structure and completeness

#### Test Framework
- **Vitest**: Modern, fast test runner with ES modules support
- **Supertest**: HTTP assertion library for integration testing
- **Mocking**: Repository and service layer mocking for isolated unit tests

---

### Postman/Thunder Client (optional)
- You can import the curl requests above into Postman or Thunder Client. If a collection file is provided later, import it and set the base URL to `http://localhost:3000`.

