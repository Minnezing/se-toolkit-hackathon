# ✅ V1 STATUS: WORKING & READY FOR TA DEMO

**Last Updated:** April 7, 2026, 08:30 UTC

---

## 🎯 What V1 Actually Is

**Assignment Deadline Manager** - A web app where students can:
1. **Add courses** (e.g., Python, Web Dev, Database Systems)
2. **Create assignments** with title, description, due date, and priority
3. **View upcoming deadlines** as color-coded cards sorted by urgency
4. **No API key needed** - just open the browser and use it

**This is a real, usable product** - not just an API preview.

---

## 🚀 What's Working (Tested & Verified)

### ✅ Backend API (FastAPI + PostgreSQL)

**Courses:**
- `GET /courses/` - List all courses
- `POST /courses/` - Create a course (name + color)

**Assignments:**
- `GET /assignments/` - List all assignments
- `GET /assignments/upcoming` - Upcoming assignments sorted by due date
- `POST /assignments/` - Create assignment
- `PATCH /assignments/{id}` - Update assignment
- `DELETE /assignments/{id}` - Delete assignment

### ✅ Web Interface (React)

**Dashboard Page:**
- Shows upcoming assignment cards with:
  - Course name (colored badge)
  - Assignment title & description
  - Due date + human-readable time remaining
  - Priority indicator (0-10)
  - Color-coded urgency:
    - 🔴 Red: <3 days or overdue
    - 🟡 Yellow: 3-7 days
    - 🟢 Green: 7+ days
- "+ Add Assignment" button with full form:
  - Select course dropdown
  - Title, description
  - Date/time picker for due date
  - Priority slider (0-10)

**Courses Page:**
- Shows course cards with colors
- "+ Add Course" button with form:
  - Course name input
  - Color picker (8 preset colors)

### ✅ Docker Services

| Service | Status | Port |
|---------|--------|------|
| postgres | ✅ healthy | 42004 |
| backend | ✅ running | 42001 |
| caddy + react | ✅ running | 42002 |

### ✅ Sample Data

**4 courses pre-seeded:**
1. Python Programming (blue)
2. Web Development (green)
3. Database Systems (orange)
4. Software Engineering (red)

---

## 🎮 How TA Will Test It

### Step 1: Open the App
```
http://localhost:42002
```

### Step 2: Add a Course (if needed)
1. Click "Courses" tab
2. Click "+ Add Course"
3. Enter name: "Machine Learning"
4. Pick a color
5. Click "Create Course"

### Step 3: Add an Assignment
1. Click "Dashboard" tab
2. Click "+ Add Assignment"
3. Fill form:
   - Course: Select from dropdown
   - Title: "Homework 3"
   - Description: "Complete exercises 1-5"
   - Due Date: Pick from calendar
   - Priority: 7
4. Click "Create Assignment"

### Step 4: View Results
- Assignment appears as a card
- Color-coded by urgency
- Shows time remaining
- Can add more to see sorting

### Step 5: Test API (optional)
```
http://localhost:42002/docs
```
- Swagger UI with all endpoints
- Try it out directly in browser

---

## 📁 Project Structure

```
assignment-deadline-manager/
├── backend/                          # FastAPI backend
│   └── src/lms_backend/
│       ├── main.py                   # App entry, routes registration
│       ├── settings.py               # Config (simplified)
│       ├── database.py               # DB connection
│       ├── data/init.sql             # Schema + seed courses
│       ├── models/
│       │   ├── course.py             # Course model
│       │   └── assignment.py         # Assignment models
│       ├── db/
│       │   ├── courses.py            # Course CRUD
│       │   └── assignments.py        # Assignment CRUD
│       └── routers/
│           ├── courses.py            # /courses/* endpoints
│           └── assignments.py        # /assignments/* endpoints
├── client-web-react/                 # React frontend
│   └── src/
│       ├── App.tsx                   # Main app + all pages
│       ├── App.css                   # All styles
│       └── main.tsx                  # Entry point
├── caddy/
│   └── Caddyfile                     # Reverse proxy config
├── docker-compose.v1.yml             # V1 services (3 services)
├── .env                              # Environment variables
└── README.md                         # Project documentation
```

---

## 📝 Git Commits

```
02e4458 - refactor: redesign V1 as usable assignment tracker web app
fd6a772 - feat: add V1 docker-compose and sample data script
0ef4237 - chore: add .env to .gitignore to prevent committing secrets
b408824 - docs: add V1 summary and quick start guide for TA demo
7db0b83 - feat: implement V1 assignment deadline tracker
9f7f821 - Initial commit: base from se-toolkit-lab-8
```

---

## ✨ vs. Approved Specification

| Requirement | Status | How It's Met |
|-------------|--------|--------------|
| **End user:** Students managing assignments | ✅ | Dashboard for tracking deadlines |
| **Problem:** Keep track of deadlines | ✅ | Visual cards with urgency colors |
| **Product idea:** Aggregate deadlines in one place | ✅ | All assignments shown on dashboard |
| **Core feature:** Dashboard sorted by urgency | ✅ | Auto-sorted by due date, color-coded |
| **Additional feature:** AI chat agent (V2) | ⏳ | Planned for V2 |
| **Backend** | ✅ | FastAPI with PostgreSQL |
| **Database** | ✅ | PostgreSQL with courses + assignments |
| **Client** | ✅ | React web app with full CRUD |

---

## 🚢 Deployment

### Local Testing (Currently Running)
```bash
cd assignment-deadline-manager
docker compose -f docker-compose.v1.yml up -d
# Open: http://localhost:42002
```

### VM Deployment
```bash
# Push to GitHub
git remote add origin https://github.com/YOUR_USERNAME/se-toolkit-hackathon.git
git push -u origin master

# On VM:
git clone <your-repo-url>
cd se-toolkit-hackathon/assignment-deadline-manager
docker compose -f docker-compose.v1.yml up -d
# Access at: http://<VM_IP>:42002
```

---

## 🎉 Ready for Task 3!

**Checklist:**
- ✅ Build one core feature (assignment dashboard with CRUD)
- ✅ Follow best practices and git workflow (6 commits, conventional messages)
- ✅ Test yourself and fix bugs (all endpoints verified, web UI working)
- ⏳ Have TA try it as user (NEXT STEP)
- ⏳ Take note of TA feedback
- ⏳ Get TA's approval for Task 3 DONE

---

**Status:** ✅ WORKING - TA can actually USE it now!
