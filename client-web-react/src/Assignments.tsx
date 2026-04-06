import { useState, useEffect, useReducer } from 'react'

interface Assignment {
  id: number
  item_id: number
  learner_id: number
  title: string
  due_date: string
  max_score: number
  status: string
  score: number | null
  created_at: string
}

type FetchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; assignments: Assignment[] }
  | { status: 'error'; message: string }

type FetchAction =
  | { type: 'fetch_start' }
  | { type: 'fetch_success'; data: Assignment[] }
  | { type: 'fetch_error'; message: string }

function fetchReducer(_state: FetchState, action: FetchAction): FetchState {
  switch (action.type) {
    case 'fetch_start':
      return { status: 'loading' }
    case 'fetch_success':
      return { status: 'success', assignments: action.data }
    case 'fetch_error':
      return { status: 'error', message: action.message }
  }
}

interface AssignmentsProps {
  token: string
}

function getUrgencyClass(dueDate: string, status: string): string {
  if (status === 'completed' || status === 'graded') return 'urgency-green'
  
  const now = new Date()
  const due = new Date(dueDate)
  const diffDays = (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  
  if (diffDays < 0) return 'urgency-red'
  if (diffDays < 3) return 'urgency-red'
  if (diffDays < 7) return 'urgency-yellow'
  return 'urgency-green'
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function daysRemaining(dueDate: string): string {
  const now = new Date()
  const due = new Date(dueDate)
  const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  
  if (diffDays < 0) return `${Math.abs(diffDays)} days overdue`
  if (diffDays === 0) return 'Due today'
  if (diffDays === 1) return '1 day left'
  return `${diffDays} days left`
}

export default function Assignments({ token }: AssignmentsProps) {
  const [fetchState, dispatch] = useReducer(fetchReducer, { status: 'idle' })
  const [statusFilter, setStatusFilter] = useState<string>('')

  useEffect(() => {
    dispatch({ type: 'fetch_start' })

    const url = statusFilter
      ? `/assignments/?status=${statusFilter}`
      : '/assignments/upcoming/'

    fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data: Assignment[]) => dispatch({ type: 'fetch_success', data }))
      .catch((err: Error) =>
        dispatch({ type: 'fetch_error', message: err.message }),
      )
  }, [token, statusFilter])

  if (fetchState.status === 'loading') {
    return <p>Loading assignments...</p>
  }

  if (fetchState.status === 'error') {
    return <p className="error">Error: {fetchState.message}</p>
  }

  if (fetchState.status === 'success') {
    const assignments = fetchState.assignments
    
    return (
      <div className="assignments-page">
        <div className="assignments-header">
          <h2>Assignments</h2>
          <div className="filter-controls">
            <label htmlFor="status-filter">Filter by status:</label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All</option>
              <option value="pending">Pending</option>
              <option value="submitted">Submitted</option>
              <option value="graded">Graded</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>
        </div>

        <div className="assignments-stats">
          <div className="stat-card">
            <span className="stat-number">{assignments.length}</span>
            <span className="stat-label">Total assignments</span>
          </div>
          <div className="stat-card urgency-red-stat">
            <span className="stat-number">
              {assignments.filter(a => {
                const days = (new Date(a.due_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                return days < 3 && a.status !== 'graded' && a.status !== 'completed'
              }).length}
            </span>
            <span className="stat-label">Due soon</span>
          </div>
          <div className="stat-card urgency-green-stat">
            <span className="stat-number">
              {assignments.filter(a => a.status === 'graded' || a.status === 'completed').length}
            </span>
            <span className="stat-label">Completed</span>
          </div>
        </div>

        {assignments.length === 0 ? (
          <p className="no-data">No assignments found.</p>
        ) : (
          <table className="assignments-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Due Date</th>
                <th>Time Remaining</th>
                <th>Status</th>
                <th>Score</th>
                <th>Max Score</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map((assignment) => {
                const urgencyClass = getUrgencyClass(assignment.due_date, assignment.status)
                return (
                  <tr key={assignment.id} className={urgencyClass}>
                    <td className="title-cell">{assignment.title}</td>
                    <td>{formatDate(assignment.due_date)}</td>
                    <td className="time-cell">{daysRemaining(assignment.due_date)}</td>
                    <td>
                      <span className={`status-badge status-${assignment.status}`}>
                        {assignment.status}
                      </span>
                    </td>
                    <td className="score-cell">
                      {assignment.score !== null ? assignment.score.toFixed(1) : '-'}
                    </td>
                    <td>{assignment.max_score.toFixed(0)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    )
  }

  return null
}
