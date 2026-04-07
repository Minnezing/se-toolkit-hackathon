#!/bin/bash
# Script to create sample test data for V1 demo

API_URL="http://localhost:42001"
API_KEY="dev-api-key-12345"

echo "Creating sample data for Assignment Deadline Manager..."

# Create sample items (labs)
echo "Creating items (labs)..."

ITEM1=$(curl -s -X POST "$API_URL/items/" \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"type": "lab", "title": "Lab 1: Introduction to Python", "description": "Basic Python concepts"}')
echo "Created item 1: $ITEM1"

ITEM2=$(curl -s -X POST "$API_URL/items/" \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"type": "lab", "title": "Lab 2: Web Development", "description": "HTML, CSS, JavaScript basics"}')
echo "Created item 2: $ITEM2"

ITEM3=$(curl -s -X POST "$API_URL/items/" \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"type": "lab", "title": "Lab 3: Database Design", "description": "SQL and database modeling"}')
echo "Created item 3: $ITEM3"

ITEM4=$(curl -s -X POST "$API_URL/items/" \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"type": "lab", "title": "Lab 4: Docker & Deployment", "description": "Containerization basics"}')
echo "Created item 4: $ITEM4"

# Create sample learner
echo "Creating learner..."
LEARNER1=$(curl -s -X POST "$API_URL/learners/" \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"external_id": "student-001", "student_group": "CS-2026"}')
echo "Created learner: $LEARNER1"

# Wait for learner to be created
sleep 1

# Create sample assignments
echo "Creating assignments..."

# Assignment 1: Due in 2 days (URGENT)
ASSIGN1=$(curl -s -X POST "$API_URL/assignments/" \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d "{
    \"item_id\": 1,
    \"learner_id\": 1,
    \"title\": \"Lab 1: Python Basics - Final Submission\",
    \"due_date\": \"$(date -u -d '+2 days' +%Y-%m-%dT%H:%M:%S)\",
    \"max_score\": 100.0
  }")
echo "Created assignment 1 (due in 2 days): $ASSIGN1"

# Assignment 2: Due in 5 days (MEDIUM)
ASSIGN2=$(curl -s -X POST "$API_URL/assignments/" \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d "{
    \"item_id\": 2,
    \"learner_id\": 1,
    \"title\": \"Lab 2: Web Dev - HTML/CSS Exercise\",
    \"due_date\": \"$(date -u -d '+5 days' +%Y-%m-%dT%H:%M:%S)\",
    \"max_score\": 100.0
  }")
echo "Created assignment 2 (due in 5 days): $ASSIGN2"

# Assignment 3: Due in 10 days (LOW)
ASSIGN3=$(curl -s -X POST "$API_URL/assignments/" \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d "{
    \"item_id\": 3,
    \"learner_id\": 1,
    \"title\": \"Lab 3: Database Design Project\",
    \"due_date\": \"$(date -u -d '+10 days' +%Y-%m-%dT%H:%M:%S)\",
    \"max_score\": 100.0
  }")
echo "Created assignment 3 (due in 10 days): $ASSIGN3"

# Assignment 4: Due in 14 days (LOW)
ASSIGN4=$(curl -s -X POST "$API_URL/assignments/" \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d "{
    \"item_id\": 4,
    \"learner_id\": 1,
    \"title\": \"Lab 4: Docker Deployment Assignment\",
    \"due_date\": \"$(date -u -d '+14 days' +%Y-%m-%dT%H:%M:%S)\",
    \"max_score\": 100.0
  }")
echo "Created assignment 4 (due in 14 days): $ASSIGN4"

# Assignment 5: Overdue (1 day ago)
ASSIGN5=$(curl -s -X POST "$API_URL/assignments/" \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d "{
    \"item_id\": 1,
    \"learner_id\": 1,
    \"title\": \"Lab 1: Python Warm-up Exercise (OVERDUE)\",
    \"due_date\": \"$(date -u -d '-1 day' +%Y-%m-%dT%H:%M:%S)\",
    \"max_score\": 50.0
  }")
echo "Created assignment 5 (overdue): $ASSIGN5"

# Assignment 6: Submitted (due in 3 days)
ASSIGN6=$(curl -s -X POST "$API_URL/assignments/" \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d "{
    \"item_id\": 2,
    \"learner_id\": 1,
    \"title\": \"Lab 2: JavaScript Basics\",
    \"due_date\": \"$(date -u -d '+3 days' +%Y-%m-%dT%H:%M:%S)\",
    \"max_score\": 100.0
  }")
echo "Created assignment 6 (submitted): $ASSIGN6"

# Update assignment 6 to "submitted" status
ASSIGN6_ID=$(echo $ASSIGN6 | python3 -c "import sys, json; print(json.load(sys.stdin)['id'])")
curl -s -X PATCH "$API_URL/assignments/$ASSIGN6_ID" \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"status": "submitted"}' > /dev/null
echo "Updated assignment 6 status to: submitted"

echo ""
echo "✅ Sample data created successfully!"
echo ""
echo "Test the assignments API:"
echo "  curl -H 'Authorization: Bearer $API_KEY' $API_URL/assignments/"
echo "  curl -H 'Authorization: Bearer $API_KEY' $API_URL/assignments/upcoming"
echo ""
echo "View in browser:"
echo "  http://localhost:42002"
