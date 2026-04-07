import { useState, useEffect, useReducer, FormEvent } from 'react'
import AuthPage from './AuthPage'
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
  const savedToken = localStorage.getItem('token')
  const [token, setToken] = useState<string | null>(
    savedToken && savedToken !== 'null' && savedToken.length > 10 ? savedToken : null
  )
  const [page, setPage] = useState<Page>('dashboard')
  const [courses, setCourses] = useState<Course[]>([])
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const headers = (extra: Record<string, string> = {}) => ({
    ...extra,
    Authorization: `Bearer ${localStorage.getItem("token")}`,
    'Content-Type': 'application/json',
  })

  // Check for existing token on mount
  useEffect(() => {
    if (token) {
      loadData()
    } else {
      setLoading(false)
    }
  }, [])

  async function loadData(authToken?: string) {
    const t = authToken || token
    if (!t) return

    setLoading(true)
    try {
      const [coursesRes, assignmentsRes] = await Promise.all([
        fetch('/courses/', { headers: { Authorization: `Bearer ${t}` } }),
        fetch('/assignments/upcoming', { headers: { Authorization: `Bearer ${t}` } }),
      ])

      if (coursesRes.status === 401 || assignmentsRes.status === 401) {
        logout()
        return
      }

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

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setCourses([])
    setAssignments([])
  }

  function handleLogin(newToken: string) {
    setToken(newToken)
    loadData(newToken)
  }

  if (!token) {
    return <AuthPage onLogin={handleLogin} />
  }

  const userStr = localStorage.getItem('user')
  const user = userStr ? JSON.parse(userStr) : null

  return (
    <div className="app">
      <header className="app-header">
        <h1>📅 Assignment Deadline Manager</h1>
        <div className="header-right">
          {user && <span className="user-greeting">Hi, {user.display_name}</span>}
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
          <button className="btn-logout" onClick={logout}>Sign Out</button>
        </div>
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
                onReload={loadData}
              />
            )}
            {page === 'courses' && (
              <Courses
                courses={courses}
                assignments={assignments}
                onCourseAdded={loadData}
              />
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
  onReload,
}: {
  assignments: Assignment[]
  courses: Course[]
  onReload: () => void
}) {
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null)
  const [showArchive, setShowArchive] = useState(false)
  const [archive, setArchive] = useState<Assignment[]>([])
  const [editingArchiveItem, setEditingArchiveItem] = useState<Assignment | null>(null)
  const [archiveLoading, setArchiveLoading] = useState(false)

  // Load archive count on mount
  useEffect(() => {
    loadArchiveCount()
  }, [])

  async function loadArchiveCount() {
    try {
      const res = await fetch('/assignments/?status=completed', {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      if (!res.ok) return
      const data = await res.json()
      setArchive(data)
    } catch (err) {
      // Silently fail
    }
  }

  async function loadArchive() {
    if (archive.length > 0) {
      setShowArchive(!showArchive)
      return
    }
    
    setArchiveLoading(true)
    try {
      const res = await fetch('/assignments/?status=completed', {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      if (!res.ok) throw new Error('Failed to load archive')
      const data = await res.json()
      setArchive(data)
      setShowArchive(true)
    } catch (err: any) {
      alert(`Error: ${err.message}`)
    } finally {
      setArchiveLoading(false)
    }
  }

  async function handleArchiveDelete(id: number) {
    if (!confirm('Delete this completed assignment?')) return

    try {
      const res = await fetch(`/assignments/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })

      if (!res.ok && res.status !== 204) {
        const err = await res.json()
        throw new Error(err.detail || 'Failed to delete')
      }

      setArchive(archive.filter(a => a.id !== id))
      onReload()
    } catch (err: any) {
      alert(`Error: ${err.message}`)
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Are you sure you want to delete this assignment?')) return

    try {
      const res = await fetch(`/assignments/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })

      if (!res.ok && res.status !== 204) {
        const err = await res.json()
        throw new Error(err.detail || 'Failed to delete assignment')
      }

      onReload()
    } catch (err: any) {
      alert(`Error: ${err.message}`)
    }
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Upcoming Assignments</h2>
        <div className="dashboard-actions">
          <button className="btn-secondary" onClick={loadArchive} disabled={archiveLoading}>
            {archiveLoading ? 'Loading...' : `📁 Archive (${archive.length})`}
          </button>
          <button className="btn-primary" onClick={() => {
            if (courses.length === 0) {
              alert('You need to create a course first! Go to the "Courses" tab to add one.')
              return
            }
            setEditingAssignment(null)
            setShowAddForm(!showAddForm)
          }}>
            {showAddForm ? 'Cancel' : '+ Add Assignment'}
          </button>
        </div>
      </div>

      {showAddForm && !editingAssignment && (
        <AddAssignmentForm
          courses={courses}
          onSuccess={() => {
            setShowAddForm(false)
            onReload()
          }}
          onCancel={() => setShowAddForm(false)}
        />
      )}

      {editingAssignment && (
        <EditAssignmentForm
          assignment={editingAssignment}
          courses={courses}
          onSuccess={() => {
            setEditingAssignment(null)
            onReload()
          }}
          onCancel={() => setEditingAssignment(null)}
        />
      )}

      <AssignmentList
        assignments={assignments}
        courses={courses}
        onEdit={setEditingAssignment}
        onDelete={handleDelete}
      />

      {showArchive && (
        <div className="archive-section">
          <div className="archive-header">
            <h3>📁 Completed Assignments</h3>
            <button className="btn-small" onClick={() => setShowArchive(false)}>
              Close
            </button>
          </div>

          {editingArchiveItem && (
            <EditAssignmentForm
              assignment={editingArchiveItem}
              courses={courses}
              onSuccess={() => {
                setEditingArchiveItem(null)
                loadArchive()
                onReload()
              }}
              onCancel={() => setEditingArchiveItem(null)}
            />
          )}

          {archive.length === 0 ? (
            <p className="no-data">No completed assignments yet.</p>
          ) : (
            <div className="archive-list">
              {archive.map((assignment) => (
                <div key={assignment.id} className="archive-item">
                  <span className="archive-course">
                    {courses.find((c) => c.id === assignment.course_id)?.name || 'Unknown'}
                  </span>
                  <span className="archive-title">{assignment.title}</span>
                  <span className="archive-date">
                    {formatDate(assignment.updated_at)}
                  </span>
                  <div className="archive-actions">
                    <button
                      className="btn-icon"
                      onClick={() => setEditingArchiveItem(assignment)}
                      title="Edit"
                    >
                      ✏️
                    </button>
                    <button
                      className="btn-icon btn-danger"
                      onClick={() => handleArchiveDelete(assignment.id)}
                      title="Delete"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Assignment List
function AssignmentList({
  assignments,
  courses,
  onEdit,
  onDelete,
}: {
  assignments: Assignment[]
  courses: Course[]
  onEdit: (assignment: Assignment) => void
  onDelete: (id: number) => void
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
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}

// Assignment Card
function AssignmentCard({
  assignment,
  course,
  onEdit,
  onDelete,
}: {
  assignment: Assignment
  course?: Course
  onEdit: (assignment: Assignment) => void
  onDelete: (id: number) => void
}) {
  const urgency = getUrgency(assignment.due_date, assignment.status)
  const courseColor = course?.color || '#3b82f6'

  return (
    <div className={`assignment-card ${urgency.class}`}>
      <div className="card-header">
        <div className="card-header-left">
          <span className="course-badge" style={{ backgroundColor: courseColor }}>
            {course?.name || 'Unknown'}
          </span>
          <span className={`status-badge status-${assignment.status}`}>
            {assignment.status === 'completed' ? '✅ completed' : 'pending'}
          </span>
        </div>
        <div className="card-actions">
          <button className="btn-icon" onClick={() => onEdit(assignment)} title="Edit">
            ✏️
          </button>
          <button className="btn-icon btn-danger" onClick={() => onDelete(assignment.id)} title="Delete">
            🗑️
          </button>
        </div>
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

// Edit Assignment Form
function EditAssignmentForm({
  assignment,
  courses,
  onSuccess,
  onCancel,
}: {
  assignment: Assignment
  courses: Course[]
  onSuccess: () => void
  onCancel: () => void
}) {
  const [formData, setFormData] = useState({
    title: assignment.title,
    description: assignment.description,
    due_date: assignment.due_date.slice(0, 16), // Format for datetime-local
    max_score: assignment.max_score,
    priority: assignment.priority,
    status: assignment.status,
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const res = await fetch(`/assignments/${assignment.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          ...formData,
          max_score: Number(formData.max_score),
          priority: Number(formData.priority),
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Failed to update assignment')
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
      <h3>Edit Assignment</h3>
      {error && <div className="form-error">{error}</div>}

      <form onSubmit={handleSubmit} className="assignment-form">
        <div className="form-group">
          <label>Title *</label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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

        <div className="form-group complete-toggle">
          <label className="complete-checkbox">
            <input
              type="checkbox"
              checked={formData.status === 'completed'}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  status: e.target.checked ? 'completed' : 'pending',
                })
              }
            />
            <span className="checkmark">
              {formData.status === 'completed' ? 'Completed' : 'Mark as completed'}
            </span>
          </label>
        </div>

        <div className="form-actions">
          <button type="submit" disabled={submitting}>
            {submitting ? 'Updating...' : 'Update Assignment'}
          </button>
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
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
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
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
  assignments,
  onCourseAdded,
}: {
  courses: Course[]
  assignments: Assignment[]
  onCourseAdded: () => void
}) {
  const [showForm, setShowForm] = useState(false)
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)

  async function handleDeleteCourse(id: number) {
    const course = courses.find(c => c.id === id)
    const hasAssignments = assignments.some(a => a.course_id === id)
    
    let confirmMsg = `Delete "${course?.name}"?`
    if (hasAssignments) {
      confirmMsg += '\n\n⚠️ This will also DELETE all assignments in this course!'
    }
    
    if (!confirm(confirmMsg)) return

    try {
      const res = await fetch(`/courses/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })

      if (!res.ok && res.status !== 204) {
        const err = await res.json()
        throw new Error(err.detail || 'Failed to delete course')
      }

      onCourseAdded()
    } catch (err: any) {
      alert(`Error: ${err.message}`)
    }
  }

  return (
    <div className="courses-page">
      <div className="courses-header">
        <h2>Your Courses</h2>
        <button className="btn-primary" onClick={() => {
          setEditingCourse(null)
          setShowForm(!showForm)
        }}>
          {showForm ? 'Cancel' : '+ Add Course'}
        </button>
      </div>

      {showForm && !editingCourse && (
        <AddCourseForm onSuccess={() => {
          setShowForm(false)
          onCourseAdded()
        }} />
      )}

      {editingCourse && (
        <EditCourseForm
          course={editingCourse}
          onSuccess={() => {
            setEditingCourse(null)
            onCourseAdded()
          }}
          onCancel={() => setEditingCourse(null)}
        />
      )}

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
              <div className="course-card-header">
                <h3>{course.name}</h3>
                <div className="card-actions">
                  <button
                    className="btn-icon"
                    onClick={() => setEditingCourse(course)}
                    title="Edit"
                  >
                    ✏️
                  </button>
                  <button
                    className="btn-icon btn-danger"
                    onClick={() => handleDeleteCourse(course.id)}
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>
              </div>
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

// Edit Course Form
function EditCourseForm({
  course,
  onSuccess,
  onCancel,
}: {
  course: Course
  onSuccess: () => void
  onCancel: () => void
}) {
  const [name, setName] = useState(course.name)
  const [color, setColor] = useState(course.color)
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
      const res = await fetch(`/courses/${course.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ name, color }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Failed to update course')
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
      <h3>Edit Course</h3>
      {error && <div className="form-error">{error}</div>}

      <form onSubmit={handleSubmit} className="course-form">
        <div className="form-group">
          <label>Course Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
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
            {submitting ? 'Updating...' : 'Update Course'}
          </button>
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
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
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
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
  if (status === 'completed') return { class: 'urgency-green', text: '✅ Completed' }

  const now = new Date()
  const due = new Date(dueDate)
  const diffDays = (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)

  if (diffDays < 0) {
    return { class: 'urgency-red', text: `🔴 ${Math.abs(Math.floor(diffDays))} days overdue` }
  }
  if (diffDays < 1) return { class: 'urgency-red', text: '🔴 Due today' }
  if (diffDays < 3) {
    return { class: 'urgency-red', text: `🟡 ${Math.ceil(diffDays)} days left` }
  }
  return { class: 'urgency-green', text: `🟢 ${Math.ceil(diffDays)} days left` }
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
