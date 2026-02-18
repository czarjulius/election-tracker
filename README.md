# 🗳️ Election Results Tracker

A full-stack application for ingesting, processing, and displaying UK election results in real-time.

## Features

- **File Upload**: Upload election result files via drag-and-drop or file picker
- **Real-time Updates**: Process new results that update or correct existing data
- **Constituency View**: Detailed results per constituency with vote distribution (paginated with "Load More")
- **Parliament View**: National seat allocation with hemicycle visualization
- **Modern UI**: React/Next.js frontend with Tailwind CSS
- **Sequelize ORM**: Type-safe database operations with model associations
- **Modular Architecture**: Clean separation with modules pattern (controller, service, interface, route)
- **Large Data Support**: Streaming parser and batch processing for handling large election files
- **Production Ready**: Connection pooling, graceful shutdown, memory monitoring

## Quick Start with Docker (Single Command)

The entire system runs locally using Docker Compose with a **single command**:

```bash
# Start all services (PostgreSQL + API + Frontend)
docker compose up --build -d
```

This single command will:
1. **Build** the backend API (Express + Sequelize)
2. **Build** the frontend (Next.js)
3. **Start** PostgreSQL database with schema initialization
4. **Start** the API server (waits for healthy database)
5. **Start** the frontend (waits for API)

### Access the application:
| Service | URL |
|---------|-----|
| **Frontend** | http://localhost:3001 |
| **API** | http://localhost:3000 |
| **Database** | localhost:5432 |

### Docker Commands

```bash
# Start all services (single command startup)
docker compose up --build -d

# View logs
docker compose logs -f

# View logs for specific service
docker compose logs -f api
docker compose logs -f frontend

# Stop all services
docker compose down

# Stop and remove volumes (clean slate)
docker compose down -v
```

## Architecture

```
┌─────────────────┐     ┌─────────────┐     ┌─────────────┐
│   Next.js       │────▶│  Express    │────▶│ PostgreSQL  │
│   Frontend      │◀────│    API      │◀────│   Database  │
│   (port 3001)   │     │ (port 3000) │     │ (port 5432) │
└─────────────────┘     └─────────────┘     └─────────────┘
                              │
                        ┌─────┴─────┐
                        │ Sequelize │
                        │    ORM    │
                        └───────────┘
```

### Backend Module Structure

Each feature module follows a consistent pattern:

```
modules/<feature>/
├── <feature>.interface.ts   # TypeScript interfaces & types
├── <feature>.service.ts     # Business logic & database operations
├── <feature>.controller.ts  # HTTP request handlers
├── <feature>.route.ts       # Express route definitions
└── index.ts                 # Barrel export
```

## Web UI Pages

### Constituency View (`/constituencies`)
- Search constituencies by name
- View all constituencies in a grid
- Click on any constituency to see detailed results:
  - Winning party with badge
  - Vote distribution bar chart
  - Full breakdown table with percentages

### Parliament Distribution (`/parliament`)
- Summary statistics (total seats, votes, constituencies)
- Leading party banner with majority status
- Hemicycle visualization of seat distribution
- Side-by-side comparison of seats vs vote share

### Upload Results (`/upload`)
- Drag-and-drop file upload
- Processing status with statistics
- Error reporting for malformed data
- Automatic streaming mode for large files (>5MB)

## Large Data Handling

The application is optimized to handle very large election result files without crashing or blocking:

### Streaming Parser
- Files >5MB are automatically processed using a streaming parser
- Line-by-line processing prevents memory overload
- Progress logging for large file uploads

### Batch Database Operations
- Constituencies are processed in batches of 100
- Uses `bulkCreate` with `updateOnDuplicate` for efficient upserts
- Yields to event loop between batches to prevent blocking

### Connection Pooling
- Production: 20 concurrent database connections
- Development: 10 concurrent database connections
- Statement timeout: 30 seconds (prevents long-running query blocks)
- Automatic retry for transient connection errors

### Request Handling
- Request timeout: 2 minutes for file uploads
- Memory monitoring with warnings at 500MB (production) / 200MB (development)
- Request body size limit: 10MB for JSON payloads
- File upload limit: 50MB (memory) / 500MB (disk storage)

### Graceful Shutdown
- Proper handling of SIGTERM/SIGINT signals
- Database connections are closed cleanly
- Uncaught exceptions trigger graceful shutdown

### Health Monitoring

```bash
# Check server health with memory stats
curl http://localhost:3000/api/health

# Response includes:
{
  "status": "ok",
  "timestamp": "2026-02-15T10:00:00.000Z",
  "uptime": 3600,
  "memory": {
    "heapUsed": "45.23MB",
    "heapTotal": "65.00MB",
    "rss": "95.12MB"
  }
}

# Check database connection with pool stats
curl http://localhost:3000/api/db-test

# Response includes pool status:
{
  "status": "connected",
  "databaseTime": "2026-02-15T10:00:00.000Z",
  "pool": {
    "size": 10,
    "available": 8,
    "pending": 0
  }
}
```

## API Endpoints

### Upload Results

```bash
# Upload a file
curl -X POST -F "file=@election-results-sample.txt" http://localhost:3000/api/upload

# Upload raw text data
curl -X POST -H "Content-Type: application/json" \
  -d '{"data": "Cambridge,9789,C,8708,L,410,LD"}' \
  http://localhost:3000/api/upload/text
```

### Get Constituencies

```bash
# Get all constituencies (paginated, 9 per page)
curl http://localhost:3000/api/constituencies

# Get page 2
curl http://localhost:3000/api/constituencies?page=2

# Search constituencies (paginated)
curl http://localhost:3000/api/constituencies?search=Cambridge

# Search with pagination
curl http://localhost:3000/api/constituencies?search=London&page=2

# Get a specific constituency by ID or name
curl http://localhost:3000/api/constituencies/1
curl http://localhost:3000/api/constituencies/Cambridge
```

**Paginated Response Format:**
```json
{
  "success": true,
  "count": 9,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 9,
    "total": 650,
    "totalPages": 73,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Get National Results

```bash
curl http://localhost:3000/api/results
```

Response includes:
- Total votes by party
- MPs (seats) by party
- Total constituencies
- Total votes cast

## Data Format

Election result files use CSV format with the following structure:

```
constituency_name,votes1,party_code1,votes2,party_code2,...
```

Example:
```
Cambridge,9789,C,8708,L,410,LD,158,Ind,2054,UKIP,3416,G
Bedford,6643,C,5276,L,2049,LD,266,Ind,2531,UKIP,2671,G
```

**Note**: Commas within constituency names are escaped as `\,`

### Party Codes

| Code | Party |
|------|-------|
| C | Conservative |
| L | Labour |
| LD | Liberal Democrats |
| G | Green |
| UKIP | UKIP |
| Ind | Independent |

## Update Logic

When processing new files:

1. **New constituencies** are added to the database
2. **Existing constituencies** are updated:
   - Party results in the new file **override** existing values
   - Party results **not** in the new file remain unchanged

This allows for corrections and partial updates throughout election night.

## Development Setup

### Prerequisites

- Node.js 20+
- PostgreSQL 16+

### Local Development

```bash
# Install dependencies
npm install
cd frontend && npm install && cd ..

# Copy environment file
cp .env.example .env
cp frontend/.env.local.example frontend/.env.local

# Start API server (terminal 1) - Sequelize auto-initializes the database
npm run dev

# Start frontend (terminal 2)
cd frontend && npm run dev
```

**Access:**
- Frontend: http://localhost:3001
- API: http://localhost:3000

### Available Scripts

**API (root directory):**

| Command | Description |
|---------|-------------|
| `npm run dev` | Start API development server with hot reload |
| `npm run build` | Build TypeScript to JavaScript |
| `npm start` | Start production API server |
| `npm run typecheck` | Check TypeScript types |
| `npm test` | Run all tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with coverage report |
| `npm run test:unit` | Run unit tests only |
| `npm run test:integration` | Run integration tests only |

**Frontend (`frontend/` directory):**

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production frontend |
| `npm start` | Start production frontend server |
| `npm run lint` | Run ESLint |

**Docker (root directory):**

| Command | Description |
|---------|-------------|
| `npm run docker:up` | Start all Docker containers |
| `npm run docker:down` | Stop all Docker containers |
| `npm run docker:logs` | View Docker logs |

## Project Structure

```
├── src/                          # Backend API
│   ├── index.ts                  # Express app entry point
│   ├── db/
│   │   ├── index.ts              # DB initialization & model exports
│   │   ├── sequelize.ts          # Sequelize connection configuration
│   │   ├── Constituency.ts       # Constituency Sequelize model
│   │   └── PartyResult.ts        # PartyResult Sequelize model
│   ├── helpers/
│   │   ├── parser.ts             # Election results file parser
│   │   └── streamParser.ts       # Streaming parser for large files
│   ├── middlewares/
│   │   ├── upload.ts             # Multer file upload middleware
│   │   └── errorHandler.ts       # Global error & timeout handlers
│   ├── modules/
│   │   ├── constituencies/
│   │   │   ├── index.ts                      # Barrel export
│   │   │   ├── constituencies.interface.ts   # TypeScript interfaces
│   │   │   ├── constituencies.service.ts     # Business logic
│   │   │   ├── constituencies.controller.ts  # Request handlers
│   │   │   └── constituencies.route.ts       # Route definitions
│   │   ├── results/
│   │   │   ├── index.ts                      # Barrel export
│   │   │   ├── results.interface.ts          # TypeScript interfaces
│   │   │   ├── results.service.ts            # Business logic
│   │   │   ├── results.controller.ts         # Request handlers
│   │   │   └── results.route.ts              # Route definitions
│   │   └── upload/
│   │       ├── index.ts                      # Barrel export
│   │       ├── upload.interface.ts           # TypeScript interfaces
│   │       ├── upload.service.ts             # Business logic (batch processing)
│   │       ├── upload.controller.ts          # Request handlers
│   │       └── upload.route.ts               # Route definitions
│   ├── routes/
│   │   └── index.ts              # Main router aggregating module routes
│   └── schema.sql                # Database schema (for reference)
├── frontend/                     # Next.js React Frontend
│   ├── src/
│   │   ├── app/                  # Next.js App Router pages
│   │   │   ├── page.tsx                  # Home page
│   │   │   ├── constituencies/           # Constituency view (paginated)
│   │   │   ├── parliament/               # Parliament distribution
│   │   │   └── upload/                   # File upload
│   │   ├── components/           # Reusable React components
│   │   ├── lib/                  # API client & utilities
│   │   └── types/                # TypeScript type definitions
│   ├── package.json
│   └── Dockerfile
├── public/                       # Legacy static UI (optional)
├── docker-compose.yml            # Docker services configuration
├── Dockerfile                    # Node.js API container
└── package.json
```

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Browser   │────▶│  Express    │────▶│ PostgreSQL  │
│     UI      │◀────│    API      │◀────│   Database  │
└─────────────┘     └─────────────┘     └─────────────┘
                          │
                    ┌─────┴─────┐
                    │ Sequelize │
                    │    ORM    │
                    └───────────┘
```

## Tech Stack

### Backend
- **Express.js** - Web framework
- **Sequelize** - ORM for PostgreSQL
- **TypeScript** - Type safety
- **Multer** - File upload handling
- **Streaming Parser** - Memory-efficient large file processing

### Frontend
- **Next.js 14** - React framework with App Router
- **Tailwind CSS** - Utility-first styling
- **TypeScript** - Type safety

### Infrastructure
- **PostgreSQL 16** - Database with connection pooling
- **Docker Compose** - Container orchestration
- **Graceful Shutdown** - Clean process termination

## Testing the Application

1. Start the application with Docker Compose
2. Open http://localhost:3001
3. Upload the sample file `election-results-sample.txt`
4. Navigate to "National Overview" to see aggregated results
5. Navigate to "Constituencies" to browse individual results
6. Upload the same file again to verify update logic works correctly

## Automated Testing

The backend includes comprehensive test coverage using Jest.

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode (re-runs on file changes)
npm run test:watch

# Run tests with coverage report
npm run test:coverage

# Run only unit tests
npm run test:unit

# Run only integration tests
npm run test:integration
```

### Test Structure

```
src/__tests__/
├── setup.ts                      # Jest setup configuration
├── helpers/
│   ├── parser.test.ts            # Parser unit tests (24 tests)
│   └── streamParser.test.ts      # Streaming parser tests (9 tests)
├── middlewares/
│   └── errorHandler.test.ts      # Middleware tests (7 tests)
├── modules/
│   ├── constituencies.controller.test.ts  # Controller tests (11 tests)
│   └── upload.controller.test.ts          # Upload tests (10 tests)
├── integration/
│   └── api.test.ts               # API integration tests (15 tests)
├── mocks/
│   └── db.mock.ts                # Database mocks
└── utils/
    └── testApp.ts                # Test utilities
```

### Test Coverage

Current coverage (78 tests):
- **Lines**: ~80%
- **Branches**: ~65%
- **Functions**: ~67%
- **Statements**: ~79%

Coverage reports are generated in the `coverage/` directory.

### What's Tested

| Category | Tests | Description |
|----------|-------|-------------|
| Parser | 24 | File parsing, escaped commas, error handling |
| Streaming Parser | 9 | Batch processing, generators, large files |
| Middlewares | 7 | Timeout, error handling, memory monitoring |
| Controllers | 21 | Request/response handling, validation |
| API Integration | 15 | Full request cycle with mocked database |

### Testing Large File Handling

To test the streaming parser and batch processing:

```bash
# Generate a large test file (10,000 constituencies)
for i in $(seq 1 10000); do
  echo "Test Constituency $i,$((RANDOM % 10000)),C,$((RANDOM % 8000)),L,$((RANDOM % 3000)),LD"
done > large-test.txt

# Upload the large file
curl -X POST -F "file=@large-test.txt" http://localhost:3000/api/upload

# Response will show streaming mode was used:
{
  "success": true,
  "message": "File processed successfully",
  "stats": {
    "fileSize": "450.23KB",
    "processingMode": "streaming",
    "validResults": 10000,
    ...
  }
}
```
