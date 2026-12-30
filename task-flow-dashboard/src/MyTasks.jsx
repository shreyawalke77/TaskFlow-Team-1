
import { useEffect, useState } from 'react'
import { readWorkspace, formatDate, todayValue } from './data.js'
import { theme } from './theme.js'
import './MyTasks.css'

const pageLinks = [
  { label: 'Dashboard', page: '' },
  { label: 'Board', page: 'Board' },
  { label: 'My tasks', page: 'Tasks' },
  { label: 'Projects', page: 'Projects' },
  { label: 'Team', page: 'Team' },
  { label: 'Reports', page: 'Reports' }
]

function initials(name = '') {
  return name.trim().split(/\s+/).filter(Boolean)
    .slice(0, 2).map(part => part[0]).join('').toUpperCase()
}

export default function MyTasks({ user, onLogout, onOpenPage }) {
  const [workspace, setWorkspace] = useState(readWorkspace)
  const [searchTerm, setSearchTerm] = useState('')
  const [ststusFilter, setStatusFilter] = useState('All')
  const today = todayValue()

  useEffect(() => {
    function refresh() {
      setWorkspace(readWorkspace())
    }

    window.addEventListener('storage', refresh)
    window.addEventListener('focus', refresh)

    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [])

  const myTasks = (workspace.tasks || []).filter(
    task => task.assignee === user.name
  )

  const completed = myTasks.filter(task => task.status === 'Done').length
  const pending = myTasks.filter(task => task.status !== 'Done').length
  const overdue = myTasks.filter(
  task => task.due && task.due < today && task.status !== 'Done'
).length
  const filteredTasks = myTasks.filter(task => task.title.toLowerCase().includes(searchTerm.toLowerCase()) && (ststusFilter === 'All' || task.status === setStatusFilter)
  )
  filteredTasks.sort((a, b) =>
  (a.due || '9999').localeCompare(b.due || '9999')
)

  const dateLabel = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date())

  return (
    <div className="app-shell" style={{ backgroundColor: theme.page, color: theme.text }}>

      <aside className="sidebar" style={{ backgroundColor: theme.navigation, color: theme.paleText }}>
        <div className="brand-lockup">
          <div className="brand-symbol" style={{ backgroundColor: theme.accent, color: theme.paleText }}>TF</div>
          <div className="brand-copy">
            <strong>Task Flow</strong>
            <span>Team workspace</span>
          </div>
        </div>

        <p className="sidebar-caption">WORKSPACE</p>

        <nav className="side-navigation" aria-label="Main navigation">
          {pageLinks.map(link => {
            const active = link.page === 'Tasks'

            return (
              <button
                className={`sidebar-link ${active ? 'selected' : ''}`}
                key={link.label}
                type="button"
                onClick={() => onOpenPage(link.page)}
                style={active
                  ? { backgroundColor: theme.accent, color: theme.paleText }
                  : { color: theme.paleText }}
              >
                <span className="nav-indicator" />
                {link.label}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-profile" style={{ borderColor: theme.paleBorder }}>
            <div className="user-avatar" style={{ backgroundColor: theme.accent, color: theme.paleText }}>
              {initials(user.name)}
            </div>
            <div className="sidebar-user">
              <strong>{user.name}</strong>
              <span>{user.role}</span>
            </div>
          </div>

          <button className="logout-button" onClick={onLogout} style={{ borderColor: theme.paleBorder }}>
            Log out
          </button>
        </div>
      </aside>

      <main className="dashboard-main">

        <header className="topbar">
          <div>
            <p className="page-overline" style={{ color: theme.accent }}>TEAM WORKSPACE</p>
            <h1>My Tasks</h1>
            <p className="topbar-subtitle">Here are all the tasks assigned to you.</p>
          </div>

          <div className="topbar-right">
            <p className="today-label">{dateLabel}</p>
            <div className="topbar-user">
              <div className="user-avatar small-avatar" style={{ backgroundColor: theme.accent, color: theme.paleText }}>
                {initials(user.name)}
              </div>
              <div className="topbar-user-copy">
                <strong>{user.name}</strong>
                <span>{user.role}</span>
              </div>
            </div>
          </div>
        </header>

        <section className="my-tasks-summary" style={{ borderColor: theme.border, backgroundColor: theme.page, boxShadow: theme.shadow }}>
          <div>
            <h2>My Tasks Overview</h2>
            <p>Manage and track your assigned work.</p>
          </div>

          <span className="task-count" style={{ backgroundColor: theme.paleSoft, color: theme.accent }}>
            Total Tasks: {myTasks.length}
          </span>
        </section>

        <section className="my-task-stats">
          <article className="my-task-stat" style={{ borderColor: theme.border, backgroundColor: theme.page, boxShadow: theme.shadow }}>
            <span>Total Tasks</span>
            <strong>{myTasks.length}</strong>
          </article>

          <article className="my-task-stat" style={{ borderColor: theme.border, backgroundColor: theme.page, boxShadow: theme.shadow }}>
            <span>Pending Tasks</span>
            <strong>{pending}</strong>
          </article>

          <article className="my-task-stat" style={{ borderColor: theme.border, backgroundColor: theme.page, boxShadow: theme.shadow }}>
            <span>Completed Tasks</span>
            <strong>{completed}</strong>
          </article>
          <article className="my-task-stat" style={{ borderColor: theme.border, backgroundColor: theme.page, boxShadow: theme.shadow }}>
  <span>Overdue Tasks</span>
  <strong>{overdue}</strong>
</article>
        </section>

        <section className="my-task-section">
          <div className="panel-heading">
            <div>
              <h2>Assigned Tasks</h2>
              <p>All tasks assigned to you</p>
              <input type='text' className='task-search' placeholder='Search tasks by title...' value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
              <select className='task-filter' value={ststusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="All">All</option>
                {[...new Set(myTasks.map(task => task.status))].map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
              <button
  type="button"
  className="task-filter task-clear"
  onClick={() => {
    setSearchTerm('')
    setStatusFilter('All')
  }}
>
  Clear
</button>
            </div>
          </div>


          {filteredTasks.length > 0 ? (
            <div className="my-task-list">
              {filteredTasks.map(task => (
                <article
                  className="my-task-card"
                  key={task.id}
                  style={{
                    backgroundColor: theme.page,
                    borderColor: theme.border,
                    boxShadow: theme.shadow
                  }}
                >
                  <div className="my-task-card-top">
                    <h3>{task.title}</h3>
                    <span className={`task-status ${task.status.toLowerCase().replaceAll(' ', '-')}`}>
                      {task.status}
                    </span>
                  </div>

                  <div className="my-task-details">
                    <p>
                      Priority:
                      <span className={`task-priority ${task.priority.toLowerCase()}`}>
                        {task.priority}
                      </span>
                    </p>

                    <p>
                      Due Date:
                      <strong>{formatDate(task.due)}</strong>
                    </p>
                  </div>

                  {task.due && task.due < today && task.status !== 'Done' && (
                    <p className="task-overdue">Overdue task</p>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="my-task-empty" style={{ borderColor: theme.border, backgroundColor: theme.page }}>
              <h3>{myTasks.length === 0 ? 'No tasks assigned yet' : 'No matching tasks'}</h3>
              <p>{myTasks.length === 0 ? 'Try assigned tasks will appear here.' : 'Try different search or filter.'}</p>
            </div>
          )}
        </section>

        <footer className="dashboard-footer" style={{ backgroundColor: theme.navigation, color: theme.paleText }}>
          <span>© {new Date().getFullYear()} Task Flow</span>
          <span>Team Management System</span>
        </footer>

      </main>
    </div>
  )
}
