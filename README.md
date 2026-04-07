# Assignment Deadline Manager

An intelligent assignment tracker that aggregates all your deadlines in one place and helps students manage their coursework across multiple courses.

## Demo

![Login Page](./docs/screenshots/login.png)
![Dashboard](./docs/screenshots/dashboard.png)

## Product Context

### End Users
Students managing multiple courses and assignments who need help tracking deadlines and prioritizing their work.

### Problem
Students struggle to keep track of upcoming deadlines across courses and often waste time deciding what to work on next, leading to missed deadlines and poor time management.

### Solution
A web-based dashboard that displays all upcoming assignments sorted by urgency with color-coded deadlines. Students can create courses, add assignments with due dates, and track their workload. Completed assignments move to an archive for future reference.

## Features

### Implemented
- ✅ User authentication (register, login, logout)
- ✅ Course management (create, edit, delete courses with custom colors)
- ✅ Assignment management (create, edit, delete assignments)
- ✅ Dashboard with assignments sorted by urgency
- ✅ Color-coded urgency indicators (🔴 red = overdue, 🟡 yellow = due soon, 🟢 green = plenty of time)
- ✅ Archive for completed assignments
- ✅ Data persistence across container restarts
- ✅ Dockerized services (PostgreSQL, FastAPI backend, React frontend, Caddy reverse proxy)

### Not Implemented
- ⏳ AI chat agent for natural-language queries (planned for future)
- ⏳ Priority scoring based on difficulty and past performance
- ⏳ Smart notification reminders

## Architecture

### Components
| Component | Technology | Description |
|-----------|------------|-------------|
| Backend | FastAPI (Python 3.14) | REST API with JWT authentication |
| Database | PostgreSQL 18 | Persistent storage with cascading deletes |
| Frontend | React 18 + TypeScript | Responsive web dashboard |
| Gateway | Caddy 2.11 | Reverse proxy and static file server |

### Service Ports
| Service | Port | Description |
|---------|------|-------------|
| Caddy (main entry) | 42002 | Web UI + API routing |
| Backend API | 42001 | Direct API access |
| PostgreSQL | 42004 | Database (internal) |

## Usage

### First Time Setup
1. Open the web UI in your browser
2. Click "Sign up" to create an account
3. Create your first course
4. Add assignments with due dates

### Managing Assignments
- **Add assignment**: Click "+ Add Assignment" on the Dashboard tab
- **Mark as complete**: Click ✏️ to edit, check "Completed" → moves to archive
- **View archive**: Click "📁 Archive" button to see completed work
- **Filter courses**: Go to the Courses tab to manage your courses

### API Endpoints
All endpoints require `Authorization: Bearer <JWT_TOKEN>` header (except `/auth/*`).

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Create new account |
| POST | `/auth/login` | Login and get JWT token |
| GET | `/auth/me` | Get current user profile |
| GET | `/courses/` | List user's courses |
| POST | `/courses/` | Create a course |
| PATCH | `/courses/{id}` | Update a course |
| DELETE | `/courses/{id}` | Delete a course |
| GET | `/assignments/` | List user's assignments |
| GET | `/assignments/upcoming` | Get upcoming (non-completed) sorted by due date |
| POST | `/assignments/` | Create an assignment |
| PATCH | `/assignments/{id}` | Update an assignment |
| DELETE | `/assignments/{id}` | Delete an assignment |

## Deployment

### Requirements
- **OS:** Ubuntu 24.04 (or compatible Linux distribution)
- **Docker:** Version 24.0 or later
- **Docker Compose:** Version 2.20 or later

### Step-by-Step Instructions

1. **Clone the repository:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/se-toolkit-hackathon.git
   cd se-toolkit-hackathon
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.docker.example .env
   # Edit .env and set appropriate values
   ```

3. **Create data directory:**
   ```bash
   mkdir -p data/postgres
   chmod 777 data/postgres
   ```

4. **Start all services:**
   ```bash
   docker compose -f docker-compose.v1.yml up -d --build
   ```

5. **Wait for services to initialize:**
   ```bash
   docker compose -f docker-compose.v1.yml ps
   # All services should show "healthy" or "Up" status
   ```

6. **Access the application:**
   - Web UI: `http://<YOUR_VM_IP>:42002`
   - API Docs: `http://<YOUR_VM_IP>:42002/docs`

### Production Notes
- Change `JWT_SECRET` in `.env` for production
- Use HTTPS with Caddy's automatic TLS (configure domain in Caddyfile)
- The PostgreSQL data volume persists across restarts at `data/postgres/`

## Technology Stack

- **Backend:** FastAPI (Python 3.14), async SQLAlchemy, PyJWT, bcrypt
- **Database:** PostgreSQL 18
- **Frontend:** React 18, TypeScript, Vite
- **API Gateway:** Caddy reverse proxy
- **Containerization:** Docker Compose
- **Package Management:** uv (Python), pnpm (Node.js)

## License

MIT License - see LICENSE file for details.
