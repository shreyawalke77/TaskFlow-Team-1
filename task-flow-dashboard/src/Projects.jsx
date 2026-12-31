
import { useEffect, useState } from 'react'
import { readWorkspace, todayValue,formatDate } from './data.js'
import { theme } from './theme.js'
import './MyTasks.css'
import './Projects.css'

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

export default function Projects({ user, onLogout, onOpenPage }) {
  const [workspace, setWorkspace] = useState(readWorkspace)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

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

  const projects = workspace.projects || []
  const tasks = workspace.tasks || []

  const dateLabel = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date())

  const getProjectTasks = (projectId) =>
    tasks.filter(task => task.projectId === projectId)

  const getProjectCounts = (projectId) => {
    const projectTasks = getProjectTasks(projectId)
    const openTasks = projectTasks.filter(task => task.status !== 'Done')

    return {
      total: projectTasks.length,
      todo: projectTasks.filter(task => task.status === 'To Do').length,
      inProgress: projectTasks.filter(task => task.status === 'In Progress').length,
      completed: projectTasks.filter(task => task.status === 'Done').length,
      overdue: openTasks.filter(task => task.due && task.due < todayValue()).length,
      members: [...new Set(projectTasks.map(task => task.assignee).filter(Boolean))],
      nextDue: openTasks.map(task => task.due).filter(due => due && due >= todayValue()).sort()[0]
    }
  }
  const getStatus = (counts) => {
    if (counts.total > 0 && counts.completed === counts.total) {
      return 'Completed'
    }

    if (counts.todo === counts.total && counts.inProgress === 0) {
      return 'Not Started'
    }

    return 'Active'
  }

  const projectDetails = projects.map(project => {
    const counts = getProjectCounts(project.id)

    return {
      ...project,
      counts,
      progress: counts.total
        ? Math.round((counts.completed / counts.total) * 100)
        : 0,
      status: getStatus(counts)
    }
  })

  const activeProjects = projectDetails.filter(
    project => project.status === 'Active'
  ).length

  const completedProjects = projectDetails.filter(
    project => project.status === 'Completed'
  ).length

  const totalTodo = tasks.filter(task => task.status === 'To Do').length
  const totalInProgress = tasks.filter(task => task.status === 'In Progress').length
  const totalCompleted = tasks.filter(task => task.status === 'Done').length

  const filteredProjects = projectDetails.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'All' || project.status === statusFilter

    return matchesSearch && matchesStatus
  })
  

  const getDescription = (name) => {
    if (name === 'Website redesign') {
      return 'Improve website design and user experience.'
    }

    if (name === 'Mobile app launch') {
      return 'Prepare and launch the mobile application.'
    }

    return 'Track tasks and progress for this project.'
  }

  return (
    <div
      className="app-shell"
      style={{ backgroundColor: theme.page, color: theme.text }}
    >

      {/* Sidebar */}
      <aside
        className="sidebar"
        style={{ backgroundColor: theme.navigation, color: theme.paleText }}
      >
        <div className="brand-lockup">
          <div
            className="brand-symbol"
            style={{ backgroundColor: theme.accent, color: theme.paleText }}
          >
            TF
          </div>

          <div className="brand-copy">
            <strong>Task Flow</strong>
            <span>Team workspace</span>
          </div>
        </div>

        <p className="sidebar-caption">WORKSPACE</p>

        <nav className="side-navigation" aria-label="Main navigation">
          {pageLinks.map(link => {
            const active = link.page === 'Projects'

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
          <div
            className="sidebar-profile"
            style={{ borderColor: theme.paleBorder }}
          >
            <div
              className="user-avatar"
              style={{ backgroundColor: theme.accent, color: theme.paleText }}
            >
              {initials(user?.name)}
            </div>

            <div className="sidebar-user">
              <strong>{user?.name}</strong>
              <span>{user?.role}</span>
            </div>
          </div>

          <button
            className="logout-button"
            onClick={onLogout}
            style={{ borderColor: theme.paleBorder }}
          >
            Log out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">

        <header className="topbar">
          <div>
            <p className="page-overline" style={{ color: theme.accent }}>
              TEAM WORKSPACE
            </p>

            <h1>Projects</h1>

            <p className="topbar-subtitle">
              Track your team's projects and progress.
            </p>
          </div>

          <div className="topbar-right">
            <p className="today-label">{dateLabel}</p>

            <div className="topbar-user">
              <div
                className="user-avatar small-avatar"
                style={{ backgroundColor: theme.accent, color: theme.paleText }}
              >
                {initials(user?.name)}
              </div>

              <div className="topbar-user-copy">
                <strong>{user?.name}</strong>
                <span>{user?.role}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Summary Cards */}
        <section className="project-summary">
          <article className="summary-card">
            <div className="summary-icon purple">P</div>
            <div>
              <p>Total Projects</p>
              <h2>{projects.length}</h2>
            </div>
          </article>

          <article className="summary-card">
            <div className="summary-icon blue">A</div>
            <div>
              <p>Active Projects</p>
              <h2>{activeProjects}</h2>
            </div>
          </article>

          <article className="summary-card">
            <div className="summary-icon green">C</div>
            <div>
              <p>Completed Projects</p>
              <h2>{completedProjects}</h2>
            </div>
          </article>

          <article className="summary-card">
            <div className="summary-icon orange">T</div>
            <div>
              <p>Total Tasks</p>
              <h2>{tasks.length}</h2>
            </div>
          </article>
          <article className="summary-card">
  <div className="summary-icon red">O</div>
  <div>
    <p>Overdue Tasks</p>
    <h2>{projectDetails.reduce((sum, project) => sum + project.counts.overdue, 0)}</h2>
  </div>
</article>
        </section>

        {/* Task Overview */}
        <section className="task-overview-section">
          <div className="section-heading">
            <h2>Task Overview</h2>
            <p>Overall task status across all projects.</p>
          </div>

          <div className="task-overview-grid">
            <div className="task-overview-item">
              <span className="task-dot todo-dot"></span>
              <div>
                <p>To Do</p>
                <h3>{totalTodo}</h3>
              </div>
            </div>

            <div className="task-overview-item">
              <span className="task-dot progress-dot"></span>
              <div>
                <p>In Progress</p>
                <h3>{totalInProgress}</h3>
              </div>
            </div>

            <div className="task-overview-item">
              <span className="task-dot completed-dot"></span>
              <div>
                <p>Completed</p>
                <h3>{totalCompleted}</h3>
              </div>
            </div>
          </div>
        </section>

        {/* All Projects */}
        <section className="projects-list-section">
          <div className="projects-overview">
            <div>
              <h2>All Projects</h2>
              <p>Overview of projects in your workspace.</p>
            </div>

            <span className="project-count">
              {projects.length} Projects
            </span>
          </div>

          {/* Search and Filter */}
          <div className="project-controls">
            <input
              type="text"
              placeholder="Search projects..."
              value={search}
              onChange={event => setSearch(event.target.value)}
              className="project-search"
            />

            <select
              value={statusFilter}
              onChange={event => setStatusFilter(event.target.value)}
              className="project-filter"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
              <option value="Not Started">Not Started</option>
            </select>
            <button
  type="button"
  className="project-clear"
  onClick={() => {
    setSearch('')
    setStatusFilter('All')
  }}
>
  Clear
</button>
          </div>

          {/* Project Cards */}
          <section className="projects-grid">
            {filteredProjects.map(project => (
              <article className="project-card" key={project.id}>
                <div className="project-card-heading">
                  <div className="project-icon">P</div>

                  <span className={`project-label ${project.status.toLowerCase().replace(' ', '-')}`}>
                    {project.status}
                  </span>
                </div>

                <h3>{project.name}</h3>

                <p className="project-description">
                  {getDescription(project.name)}
                </p>

                <div className="project-progress-info">
                  <span>Project Progress</span>
                  <strong>{project.progress}%</strong>
                </div>

                <div className="project-progress">
                  <div
                    className="project-progress-fill"
                    style={{ width: `${project.progress}%` }}
                  />
                </div>

                <div className="project-task-count">
                  <span>{project.counts.total} Total Tasks</span>
                  <span>{project.counts.completed} Completed</span>
                  <span>{project.counts.total - project.counts.completed} Remaining</span>
                  {project.counts.overdue > 0 && (
                    <span className="project-overdue">{project.counts.overdue} Overdue</span>
                  )}
                </div>


                <div className="project-status-breakdown">
                  <div>
                    <span className="task-dot todo-dot"></span>
                    To Do
                    <strong>{project.counts.todo}</strong>
                  </div>

                  <div>
                    <span className="task-dot progress-dot"></span>
                    In Progress
                    <strong>{project.counts.inProgress}</strong>
                  </div>

                  <div>
                    <span className="task-dot completed-dot"></span>
                    Completed
                    <strong>{project.counts.completed}</strong>
                  </div>
                </div>
<div className="project-extra">
  <p>Team: <strong>{project.counts.members.join(', ') || 'Not assigned'}</strong></p>
  <p>Next deadline: <strong>{project.counts.nextDue ? formatDate(project.counts.nextDue) : 'None'}</strong></p>
</div>
                <button
                  className="project-view-button"
                  onClick={() => onOpenPage('Board')}
                >
                  View Board →
                </button>
              </article>
            ))}
          </section>

          {filteredProjects.length === 0 && (
            <div className="project-empty">
              No projects found. Try another search or filter.
            </div>
          )}
        </section>

        <footer
          className="dashboard-footer"
          style={{ backgroundColor: theme.navigation, color: theme.paleText }}
        >
          <span>© {new Date().getFullYear()} Task Flow</span>
          <span>Team Management System</span>
        </footer>

      </main>
    </div>
  )
}
