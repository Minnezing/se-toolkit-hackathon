# Quick Start Guide - Assignment Deadline Manager

## For TA Demo

### 1. Start the Application
```bash
cd assignment-deadline-manager
docker compose up -d
```

### 2. Wait for Services (30-60 seconds)
```bash
# Check if services are running
docker compose ps

# You should see:
# - backend (healthy)
# - postgres (healthy)
# - caddy
# - client-web-react
```

### 3. Access the Web Interface
- Open browser: `http://localhost:42002`
- Enter your LMS API key
- Click "Connect"

### 4. Navigate to Assignments
- Click the **"Assignments"** tab (between Items and Dashboard)
- You should see:
  - Summary statistics at the top
  - Assignments table with color-coded rows
  - Status filter dropdown

### 5. Demo Features
**Show the TA:**
- ✅ Color-coded urgency (red/yellow/green rows)
- ✅ Time remaining calculation
- ✅ Status filtering (try different statuses)
- ✅ Summary statistics (total, due soon, completed)
- ✅ Responsive table layout

### 6. Show the API (Optional)
- Open: `http://localhost:42002/docs` (Swagger UI)
- Find `/assignments/` endpoints
- Try `GET /assignments/upcoming` → Execute
- Show the JSON response

## If No Data Appears

The database needs items/learners first. Two options:

### Option 1: Seed Sample Data
```bash
# First, ensure you have at least 1 item and 1 learner in the database
# Then run the seeder:
docker compose exec backend uv run python -m lms_backend.seed_assignments
```

### Option 2: Manual Test Data via API
```bash
# Create a test assignment (replace YOUR_API_KEY)
curl -X POST http://localhost:42002/assignments/ \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "item_id": 1,
    "learner_id": 1,
    "title": "Test Assignment - Due Soon",
    "due_date": "2026-04-10T23:59:59",
    "max_score": 100.0
  }'
```

## API Endpoints Reference

All endpoints require: `Authorization: Bearer <YOUR_API_KEY>`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/assignments/` | List all assignments |
| GET | `/assignments/?status=pending` | Filter by status |
| GET | `/assignments/upcoming` | **Core feature** - upcoming sorted by urgency |
| GET | `/assignments/1` | Get assignment by ID |
| POST | `/assignments/` | Create new assignment |
| PATCH | `/assignments/1` | Update assignment |

## Troubleshooting

**Problem: Backend not starting**
```bash
# Check logs
docker compose logs backend

# Common issue: database not ready
docker compose restart backend
```

**Problem: Can't see Assignments tab**
- Hard refresh browser (Ctrl+Shift+R)
- Check browser console for errors (F12)

**Problem: 401 Unauthorized**
- Make sure you're entering the correct API key
- Check `.env` file has `LMS_API_KEY` set

**Problem: Empty assignments table**
- This is expected if no assignments exist yet
- Use the seed script or create manually (see above)

## Key Points to Tell TA

1. **"This is a fully functional product, not a prototype"**
2. **"The core feature is the assignment dashboard with urgency tracking"**
3. **"It reuses the existing LMS infrastructure (auth, database, items)"**
4. **"All three required components are present: backend, database, client"**
5. **"Version 2 will add AI chat agent for natural-language queries"**
