import { useEffect, useMemo, useState } from 'react'
import { formatDate, readWorkspace, todayValue } from './data.js'
import { theme } from './theme.js'

const pageLinks = [
  { label: 'Dashboard', page: '' },
  { label: 'Board', page: 'Board' },
  { label: 'My tasks', page: 'Tasks' },
  { label: 'Projects', page: 'Projects' },
  { label: 'Team', page: 'Team' },
  { label: 'Reports', page: 'Reports' }
]

function initials(name = '') {
  return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase()
}

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function Dashboard({ user, onLogout, onOpenPage }) {
  const [workspace, setWorkspace] = useState(readWorkspace)
  const today = todayValue()

  useEffect(() => {
    function refresh(event) {
      if (!event || event.key === 'tf-db') setWorkspace(readWorkspace())
    }
    window.addEventListener('storage', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [])

  const tasks = workspace.tasks || []
  const projects = workspace.projects || []
  const activity = workspace.activity || []
  const total = tasks.length
  const inProgress = tasks.filter(task => task.status === 'In Progress').length
  const completed = tasks.filter(task => task.status === 'Done').length
  const overdue = tasks.filter(task => task.status !== 'Done' && task.due && task.due < today).length
  const completion = total ? Math.round(completed / total * 100) : 0

  const upcomingTasks = useMemo(() => tasks
    .filter(task => task.status !== 'Done' && task.due)
    .sort((first, second) => first.due.localeCompare(second.due))
    .slice(0, 4), [tasks])

  const dateLabel = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date())

  function projectName(projectId) {
    const project = projects.find(item => item.id === projectId)
    return project ? project.name : 'General'
  }

  function dueLabel(task) {
    if (task.due < today) return `Overdue · ${formatDate(task.due)}`
    if (task.due === today) return 'Due today'
    return formatDate(task.due)
  }

  const stats = [
    { label: 'Total tasks', value: total, note: 'Across all projects', mark: '01' },
    { label: 'In progress', value: inProgress, note: 'Currently being worked on', mark: '02' },
    { label: 'Overdue', value: overdue, note: 'Past their due date', mark: '03' },
    { label: 'Completed', value: completed, note: 'Marked as done', mark: '04' }
  ]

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
            const active = link.label === 'Dashboard'
            return (
              <button
                className={`sidebar-link ${active ? 'selected' : ''}`}
                key={link.label}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => link.page && onOpenPage(link.page)}
                style={active ? { backgroundColor: theme.accent, color: theme.paleText } : { color: theme.paleText }}
              >
                <span className="nav-indicator" aria-hidden="true" />
                {link.label}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-profile" style={{ borderColor: theme.paleBorder }}>
            <div className="user-avatar" style={{ backgroundColor: theme.accent, color: theme.paleText }}>{initials(user.name)}</div>
            <div className="sidebar-user">
              <strong>{user.name}</strong>
              <span>{user.role}</span>
            </div>
          </div>
          <button className="logout-button" type="button" onClick={onLogout} style={{ borderColor: theme.paleBorder }}>Log out</button>
        </div>
      </aside>

      <main className="container-fluid dashboard-main">
        <header className="topbar">
          <div className="topbar-heading">
            <p className="page-overline" style={{ color: theme.accent }}>TEAM WORKSPACE</p>
            <h1>Dashboard</h1>
            <p className="topbar-subtitle">A clear view of what your team is working on.</p>
          </div>
          <div className="topbar-right">
            <p className="today-label">{dateLabel}</p>
            <div className="topbar-user">
              <div className="user-avatar small-avatar" style={{ backgroundColor: theme.accent, color: theme.paleText }}>{initials(user.name)}</div>
              <div className="topbar-user-copy">
                <strong>{user.name}</strong>
                <span>{user.role}</span>
              </div>
            </div>
          </div>
        </header>

        <section className="dashboard-hero" aria-labelledby="welcome-heading" style={{ backgroundColor: theme.accent, color: theme.paleText, boxShadow: theme.heroShadow }}>
          <div className="hero-copy">
            <p className="hero-label">YOUR WORKSPACE AT A GLANCE</p>
            <h2 id="welcome-heading">{greeting()}, {user.name.trim().split(/\s+/)[0]}.</h2>
            <p>Keep the team moving. Here is the latest progress across your projects.</p>
            <button className="hero-button" type="button" onClick={() => onOpenPage('Board')} style={{ borderColor: theme.paleBorder }}>
              View task board <span aria-hidden="true">→</span>
            </button>
          </div>
          <div className="hero-progress" style={{ borderColor: theme.paleBorder, backgroundColor: theme.paleSoft }}>
            <div className="hero-progress-top">
              <span>Tasks completed</span>
              <strong>{completion}%</strong>
            </div>
            <div className="hero-progress-track" style={{ backgroundColor: theme.paleLine }} role="progressbar" aria-label="Task completion" aria-valuemin="0" aria-valuemax="100" aria-valuenow={completion}>
              <div className="hero-progress-fill" style={{ width: `${completion}%`, backgroundColor: theme.paleText }} />
            </div>
            <p>{completed} of {total} tasks completed</p>
          </div>
        </section>

        <section className="stats-row" aria-label="Task summary">
          {stats.map((stat, index) => (
            <article className="stat-card" key={stat.label} style={{ borderColor: theme.border, backgroundColor: theme.page, boxShadow: theme.shadow, animationDelay: `${index * 70}ms` }}>
              <div className="stat-topline">
                <span className="stat-label">{stat.label}</span>
                <span className="stat-mark" style={{ color: theme.accent }}>{stat.mark}</span>
              </div>
              <strong>{stat.value}</strong>
              <span className="stat-note">{stat.note}</span>
            </article>
          ))}
        </section>

        <div className="dashboard-columns">
          <section className="content-panel deadlines-panel" style={{ borderColor: theme.border, backgroundColor: theme.page, boxShadow: theme.shadow }}>
            <div className="panel-heading">
              <div>
                <h2>Upcoming deadlines</h2>
                <p>Tasks that need your team's attention</p>
              </div>
              <button className="text-button" type="button" onClick={() => onOpenPage('Board')} style={{ color: theme.accent }}>
                Open board <span aria-hidden="true">→</span>
              </button>
            </div>

            {upcomingTasks.length ? (
              <div className="deadline-list">
                {upcomingTasks.map(task => (
                  <div className="deadline-item" key={task.id} style={{ borderColor: theme.border }}>
                    <div className="deadline-copy">
                      <strong>{task.title}</strong>
                      <span>{projectName(task.projectId)} · {task.assignee}</span>
                    </div>
                    <div className="deadline-date">
                      <strong style={{ color: task.due < today ? theme.accent : theme.text }}>{dueLabel(task)}</strong>
                      <span>{task.priority} priority</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-message">There are no upcoming tasks.</p>
            )}
          </section>

          <section className="content-panel activity-panel" style={{ borderColor: theme.border, backgroundColor: theme.page, boxShadow: theme.shadow }}>
            <div className="panel-heading">
              <div>
                <h2>Recent activity</h2>
                <p>Latest updates from your workspace</p>
              </div>
            </div>
            {activity.length ? (
              <div className="activity-list">
                {activity.slice(0, 7).map((item, index) => (
                  <div className="activity-item" key={`${item}-${index}`} style={{ borderColor: theme.border }}>
                    <span className="activity-mark" style={{ backgroundColor: theme.accent }} aria-hidden="true" />
                    <p>{item}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-message">No recent activity yet.</p>
            )}
          </section>
        </div>

        <footer className="dashboard-footer" style={{ backgroundColor: theme.navigation, color: theme.paleText }}>
          <span>© {new Date().getFullYear()} Task Flow</span>
          <span>Team Management System</span>
        </footer>
      </main>
    </div>
  )
}
