import { useState, useEffect, useReducer, FormEvent } from 'react'
import './App.css'

// Types
interface Course {
  id: number
  name: string
  color: string
}

interface Assignment {
  id: number
  course_id: number
  course_name?: string
  title: string
  description: string
  due_date: string
  max_score: number
  status: string
  priority: number
  created_at: string
  updated_at: string
}

type Page = 'dashboard' | 'courses'

type FetchState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string }

function App() {
  const [page, setPage] = useState<Page>('dashboard')
  const [courses, setCourses] = useState<Course[]>([])
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)

  // Fetch data on mount
  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    try {
      const [coursesRes, assignmentsRes] = await Promise.all([
        fetch('/courses/'),
        fetch('/assignments/upcoming'),
      ])

      if (!coursesRes.ok || !assignmentsRes.ok) {
        throw new Error(`API error: ${coursesRes.status} / ${assignmentsRes.status}`)
      }

      const coursesData: Course[] = await coursesRes.json()
      const assignmentsData: Assignment[] = await assignmentsRes.json()

      setCourses(coursesData)
      setAssignments(assignmentsData)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>📅 Assignment Deadline Manager</h1>
        <nav className="nav-links">
          <button
            className={page === 'dashboard' ? 'nav-active' : ''}
            onClick={() => setPage('dashboard')}
          >
            Dashboard
          </button>
          <button
            className={page === 'courses' ? 'nav-active' : ''}
            onClick={() => setPage('courses')}
          >
            Courses
          </button>
        </nav>
      </header>

      <main className="app-main">
        {loading && <div className="loading">Loading...</div>}
        {error && <div className="error">Error: {error}</div>}

        {!loading && !error && (
          <>
            {page === 'dashboard' && (
              <Dashboard
                assignments={assignments}
                courses={courses}
                showAddForm={showAddForm}
                onToggleForm={() => setShowAddForm(!showAddForm)}
                onAddSuccess={() => {
                  setShowAddForm(false)
                  loadData()
                }}
              />
            )}
            {page === 'courses' && (
              <Courses courses={courses} onCourseAdded={loadData} />
            )}
          </>
        )}
      </main>
    </div>
  )
}

// Dashboard Page
function Dashboard({
  assignments,
  courses,
  showAddForm,
  onToggleForm,
  onAddSuccess,
}: {
  assignments: Assignment[]
  courses: Course[]
  showAddForm: boolean
  onToggleForm: () => void
  onAddSuccess: () => void
}) {
  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Upcoming Assignments</h2>
        <button className="btn-primary" onClick={onToggleForm}>
          {showAddForm ? 'Cancel' : '+ Add Assignment'}
        </button>
      </div>

      {showAddForm && (
        <AddAssignmentForm
          courses={courses}
          onSuccess={onAddSuccess}
          onCancel={onToggleForm}
        />
      )}

      <AssignmentList assignments={assignments} courses={courses} />
    </div>
  )
}

// Assignment List
function AssignmentList({
  assignments,
  courses,
}: {
  assignments: Assignment[]
  courses: Course[]
}) {
  if (assignments.length === 0) {
    return <p className="no-data">No upcoming assignments! 🎉</p>
  }

  return (
    <div className="assignment-list">
      {assignments.map((assignment) => (
        <AssignmentCard
          key={assignment.id}
          assignment={assignment}
          course={courses.find((c) => c.id === assignment.course_id)}
        />
      ))}
    </div>
  )
}

// Assignment Card
function AssignmentCard({
  assignment,
  course,
}: {
  assignment: Assignment
  course?: Course
}) {
  const urgency = getUrgency(assignment.due_date, assignment.status)
  const courseColor = course?.color || '#3b82f6'

  return (
    <div className={`assignment-card ${urgency.class}`}>
      <div className="card-header">
        <span className="course-badge" style={{ backgroundColor: courseColor }}>
          {course?.name || 'Unknown'}
        </span>
        <span className={`status-badge status-${assignment.status}`}>
          {assignment.status}
        </span>
      </div>

      <h3 className="card-title">{assignment.title}</h3>

      {assignment.description && (
        <p className="card-description">{assignment.description}</p>
      )}

      <div className="card-footer">
        <div className="due-info">
          <span className="due-date">
            {formatDate(assignment.due_date)}
          </span>
          <span className={`time-remaining ${urgency.class}`}>
            {urgency.text}
          </span>
        </div>

        {assignment.priority > 0 && (
          <span className="priority-badge">
            Priority: {assignment.priority}/10
          </span>
        )}
      </div>
    </div>
  )
}

// Add Assignment Form
function AddAssignmentForm({
  courses,
  onSuccess,
  onCancel,
}: {
  courses: Course[]
  onSuccess: () => void
  onCancel: () => void
}) {
  const [formData, setFormData] = useState({
    course_id: courses[0]?.id || '',
    title: '',
    description: '',
    due_date: '',
    max_score: 100,
    priority: 0,
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const res = await fetch('/assignments/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          course_id: Number(formData.course_id),
          max_score: Number(formData.max_score),
          priority: Number(formData.priority),
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Failed to create assignment')
      }

      onSuccess()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (courses.length === 0) {
    return (
      <div className="form-container">
        <p className="warning">
          Please add a course first before creating assignments.
        </p>
        <button onClick={onCancel}>Close</button>
      </div>
    )
  }

  return (
    <div className="form-container">
      <h3>Add New Assignment</h3>
      {error && <div className="form-error">{error}</div>}

      <form onSubmit={handleSubmit} className="assignment-form">
        <div className="form-group">
          <label>Course *</label>
          <select
            value={formData.course_id}
            onChange={(e) =>
              setFormData({ ...formData, course_id: e.target.value })
            }
            required
          >
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Title *</label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Assignment title"
            required
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            placeholder="Optional description"
            rows={2}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Due Date *</label>
            <input
              type="datetime-local"
              value={formData.due_date}
              onChange={(e) =>
                setFormData({ ...formData, due_date: e.target.value })
              }
              required
            />
          </div>

          <div className="form-group">
            <label>Priority (0-10)</label>
            <input
              type="number"
              min="0"
              max="10"
              value={formData.priority}
              onChange={(e) =>
                setFormData({ ...formData, priority: Number(e.target.value) })
              }
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create Assignment'}
          </button>
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

// Courses Page
function Courses({
  courses,
  onCourseAdded,
}: {
  courses: Course[]
  onCourseAdded: () => void
}) {
  const [showForm, setShowForm] = useState(false)

  return (
    <div className="courses-page">
      <div className="courses-header">
        <h2>Your Courses</h2>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Course'}
        </button>
      </div>

      {showForm && <AddCourseForm onSuccess={() => {
        setShowForm(false)
        onCourseAdded()
      }} />}

      {courses.length === 0 ? (
        <p className="no-data">No courses yet. Add your first course!</p>
      ) : (
        <div className="course-grid">
          {courses.map((course) => (
            <div
              key={course.id}
              className="course-card"
              style={{ borderLeftColor: course.color }}
            >
              <h3>{course.name}</h3>
              <span
                className="course-color"
                style={{ backgroundColor: course.color }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// Add Course Form
function AddCourseForm({ onSuccess }: { onSuccess: () => void }) {
  const [name, setName] = useState('')
  const [color, setColor] = useState('#3b82f6')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const colors = [
    '#3b82f6', '#22c55e', '#f59e0b', '#ef4444',
    '#8b5cf6', '#ec4899', '#14b8a6', '#f97316',
  ]

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const res = await fetch('/courses/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, color }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Failed to create course')
      }

      onSuccess()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="form-container">
      <h3>Add New Course</h3>
      {error && <div className="form-error">{error}</div>}

      <form onSubmit={handleSubmit} className="course-form">
        <div className="form-group">
          <label>Course Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Python Programming"
            required
          />
        </div>

        <div className="form-group">
          <label>Color</label>
          <div className="color-picker">
            {colors.map((c) => (
              <button
                key={c}
                type="button"
                className={`color-option ${color === c ? 'selected' : ''}`}
                style={{ backgroundColor: c }}
                onClick={() => setColor(c)}
              />
            ))}
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create Course'}
          </button>
        </div>
      </form>
    </div>
  )
}

// Utility Functions
function getUrgency(
  dueDate: string,
  status: string
): { class: string; text: string } {
  if (status === 'completed') return { class: 'urgency-green', text: 'Completed' }

  const now = new Date()
  const due = new Date(dueDate)
  const diffDays = (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)

  if (diffDays < 0) {
    return { class: 'urgency-red', text: `${Math.abs(Math.floor(diffDays))} days overdue` }
  }
  if (diffDays < 1) return { class: 'urgency-red', text: 'Due today' }
  if (diffDays < 3) {
    return { class: 'urgency-red', text: `${Math.ceil(diffDays)} days left` }
  }
  if (diffDays < 7) {
    return { class: 'urgency-yellow', text: `${Math.ceil(diffDays)} days left` }
  }
  return { class: 'urgency-green', text: `${Math.ceil(diffDays)} days left` }
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default App
