
import { readWorkspace } from './data.js'
import { theme } from './theme.js'
import './Projects.css'

export default function Projects({ onOpenPage }) {
  const workspace = readWorkspace()
  const projects = workspace.projects || []

  // Calculate project progress using completed tasks
  const getProjectProgress = (projectId) => {
    const projectTasks = (workspace.tasks || []).filter(
      task => task.projectId === projectId
    )

    if (projectTasks.length === 0) return 0

    const completedTasks = projectTasks.filter(
      task => task.status === 'Done'
    ).length

    return Math.round(
      (completedTasks / projectTasks.length) * 100
    )
  }

  return (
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
      </header>

      <section className="projects-overview">
        <div>
          <h2>All Projects</h2>
          <p>Overview of projects in your workspace.</p>
        </div>

        <span className="project-count">
          {projects.length} Projects
        </span>
      </section>

      <section className="projects-grid">
        {projects.map(project => {
          const progress = getProjectProgress(project.id)

          const projectTasks = (workspace.tasks || []).filter(
            task => task.projectId === project.id
          )

          return (
            <article className="project-card" key={project.id}>

              <div className="project-card-heading">
                <div className="project-icon">P</div>
                <span className="project-label">
                  ACTIVE PROJECT
                </span>
              </div>

              <h3>{project.name}</h3>

              <p className="project-description">
                {project.name === 'Website redesign'
                  ? 'Improve website design and user experience.'
                  : 'Prepare and launch the mobile application.'}
              </p>

              <div className="project-progress-info">
                <span>Project Progress</span>
                <strong>{progress}%</strong>
              </div>

              <div className="project-progress">
                <div
                  className="project-progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <p className="project-task-count">
                {projectTasks.length} Tasks
              </p>

              <button
                className="project-view-button"
                onClick={() => onOpenPage('Board')}
              >
                View Board →
              </button>

            </article>
          )
        })}
      </section>

      {projects.length === 0 && (
        <div className="project-empty">
          No projects available yet.
        </div>
      )}
    </main>
  )
}
