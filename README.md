# Assignment Deadline Manager

An intelligent assignment tracker that aggregates all your deadlines in one place and helps students manage their coursework across multiple courses.

## Demo

![Assignments Dashboard](./docs/screenshots/assignments-dashboard.png)

## Product Context

### End Users
Students managing multiple courses and assignments who need help tracking deadlines and prioritizing their work.

### Problem
Students struggle to keep track of upcoming deadlines across courses and often waste time deciding what to work on next, leading to missed deadlines and poor time management.

### Solution
A dashboard that displays all upcoming assignments sorted by urgency with color-coded deadlines, integrated with an AI assistant (planned for V2) that can answer natural-language questions about workload and priorities.

## Features

### Implemented (Version 1)
- ✅ Assignment dashboard with all upcoming deadlines
- ✅ Color-coded urgency indicators (red = overdue/due soon, yellow = due within a week, green = plenty of time)
- ✅ Filter assignments by status (pending, submitted, graded, overdue)
- ✅ Summary statistics (total assignments, due soon, completed)
- ✅ Time remaining calculation for each assignment
- ✅ Backend API with CRUD operations for assignments
- ✅ PostgreSQL database integration
- ✅ React-based web interface

### Not Yet Implemented (Version 2)
- ⏳ AI chat agent for natural-language queries about assignments
- ⏳ AI-powered priority scoring based on difficulty and past performance
- ⏳ Estimated completion time predictions
- ⏳ Smart notification reminders

## Usage

### Starting the Application

1. **Start all services with Docker Compose:**
   ```bash
   docker compose up -d
   ```

2. **Access the application:**
   - Main UI: `http://localhost:42002`
   - API Documentation (Swagger): `http://localhost:42002/docs`
   - Direct API: `http://localhost:42001`

3. **Enter your API key** in the web interface to authenticate

4. **Navigate to the "Assignments" tab** to view your deadlines

### API Endpoints

All endpoints require `Authorization: Bearer <LMS_API_KEY>` header.

- `GET /assignments/` — List all assignments (optional query params: `?learner_id=&status=`)
- `GET /assignments/upcoming` — Get upcoming assignments sorted by urgency
- `GET /assignments/{id}` — Get a single assignment
- `POST /assignments/` — Create a new assignment
- `PATCH /assignments/{id}` — Update assignment status/score

### Seeding Sample Data

After the database is initialized and has items/learners (via ETL sync), you can seed sample assignment data:

```bash
# Enter the backend container
docker compose exec backend bash

# Run the seed script
uv run python -m lms_backend.seed_assignments
```

## Deployment

### Requirements
- **OS:** Ubuntu 24.04 (or compatible Linux distribution)
- **Docker:** Version 24.0 or later
- **Docker Compose:** Version 2.20 or later
- **Git:** For cloning the repository

### What's Included
The application consists of the following services (orchestrated via Docker Compose):
- **backend:** FastAPI application server (Python)
- **postgres:** PostgreSQL database
- **client-web-react:** React web interface
- **caddy:** Reverse proxy and static file server
- **pgadmin:** Database administration tool (optional)
- **otel-collector, victorialogs, victoriatraces:** Observability stack

### Step-by-Step Deployment

1. **Clone the repository:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/se-toolkit-hackathon.git
   cd se-toolkit-hackathon
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.docker.example .env
   # Edit .env and set appropriate values
   # At minimum, set:
   # - LMS_API_KEY=your_secret_api_key
   ```

3. **Start all services:**
   ```bash
   docker compose up -d
   ```

4. **Wait for services to initialize:**
   ```bash
   # Check service health
   docker compose ps
   
   # View logs
   docker compose logs -f backend
   ```

5. **Sync data from autochecker (if applicable):**
   ```bash
   curl -X POST http://localhost:42002/pipeline/sync \
     -H "Authorization: Bearer $LMS_API_KEY"
   ```

6. **Seed sample assignment data (optional):**
   ```bash
   docker compose exec backend uv run python -m lms_backend.seed_assignments
   ```

7. **Access the application:**
   - Web UI: `http://localhost:42002`
   - API Docs: `http://localhost:42002/docs`

### Port Mapping

| Service | Host Port | Container Port |
|---------|-----------|----------------|
| Caddy (main entry point) | 42002 | 80 |
| Backend API (direct) | 42001 | 8000 |
| PostgreSQL | 42004 | 5432 |
| pgAdmin | 42003 | 80 |

### Security Notes

- The API key should be kept secret and rotated regularly
- pgAdmin and observability tools are restricted to private networks only
- All services run on an isolated Docker network

## Technology Stack

- **Backend:** FastAPI (Python), async SQLAlchemy
- **Database:** PostgreSQL 18
- **Frontend:** React 18, TypeScript, Vite
- **API Gateway:** Caddy reverse proxy
- **Containerization:** Docker Compose
- **Observability:** OpenTelemetry, VictoriaLogs, VictoriaTraces

## License

MIT License - see LICENSE file for details.
