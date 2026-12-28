import { useEffect, useState } from 'react'
import { readWorkspace, saveWorkspace } from './data.js'
import { theme } from './theme.js'

const pages = [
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

export default function Team({ user, onLogout, onOpenPage }) {
  const [workspace, setWorkspace] = useState(readWorkspace)
  const [memberName, setMemberName] = useState('')
  const [message, setMessage] = useState('')
  const isLeader = user.role === 'Team Leader'
  const members = workspace.members || []
  const tasks = workspace.tasks || []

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

  function updateWorkspace(next) {
    saveWorkspace(next)
    setWorkspace(next)
  }

  function addMember(event) {
    event.preventDefault()
    if (!isLeader) return

    const name = memberName.trim().replace(/\s+/g, ' ')
    if (!name) return

    const alreadyAdded = members.some(member => member.toLowerCase() === name.toLowerCase())
    if (alreadyAdded) {
      setMessage(`${name} is already in the team.`)
      return
    }

    const next = {
      ...workspace,
      members: [...members, name],
      removedMembers: (workspace.removedMembers || []).filter(member => member.toLowerCase() !== name.toLowerCase()),
      activity: [`${user.name} added ${name} to the team`, ...(workspace.activity || [])].slice(0, 20)
    }

    updateWorkspace(next)
    setMemberName('')
    setMessage(`${name} has been added to the team.`)
  }

  function removeMember(name) {
    if (!isLeader || name === user.name) return
    if (!window.confirm(`Remove ${name} from the team? Open tasks assigned to ${name} will be reassigned to you.`)) return

    const next = {
      ...workspace,
      members: members.filter(member => member !== name),
      removedMembers: [...(workspace.removedMembers || []).filter(member => member.toLowerCase() !== name.toLowerCase()), name],
      tasks: tasks.map(task => task.assignee === name && task.status !== 'Done'
        ? { ...task, assignee: user.name }
        : task),
      activity: [`${user.name} removed ${name} from the team`, ...(workspace.activity || [])].slice(0, 20)
    }

    updateWorkspace(next)
    setMessage(`${name} has been removed. Their open tasks were reassigned to you.`)
  }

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
          {pages.map(link => {
            const active = link.label === 'Team'
            return (
              <button
                className={`sidebar-link ${active ? 'selected' : ''}`}
                key={link.label}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onOpenPage(link.page)}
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

      <main className="container-fluid dashboard-main team-main">
        <header className="topbar">
          <div className="topbar-heading">
            <p className="page-overline" style={{ color: theme.accent }}>TEAM WORKSPACE</p>
            <h1>Team members</h1>
            <p className="topbar-subtitle">Manage the people who work on your projects.</p>
          </div>
          <div className="topbar-right">
            <p className="today-label">{members.length} {members.length === 1 ? 'member' : 'members'}</p>
            <div className="topbar-user">
              <div className="user-avatar small-avatar" style={{ backgroundColor: theme.accent, color: theme.paleText }}>{initials(user.name)}</div>
              <div className="topbar-user-copy">
                <strong>{user.name}</strong>
                <span>{user.role}</span>
              </div>
            </div>
          </div>
        </header>

        <section className="team-hero" style={{ backgroundColor: theme.accent, color: theme.paleText }}>
          <div>
            <p className="hero-label">YOUR TEAM</p>
            <h2>{isLeader ? 'Keep your team up to date.' : 'Meet your team.'}</h2>
            <p>{isLeader ? 'Add people when they join and remove access when they leave.' : 'Here are the people currently listed in your workspace.'}</p>
          </div>
          <div className="team-hero-count">
            <strong>{members.length}</strong>
            <span>Team members</span>
          </div>
        </section>

        {isLeader && (
          <section className="team-add-panel">
            <div className="team-section-heading">
              <h2>Add a team member</h2>
              <p>New members will be saved in this workspace.</p>
            </div>
            <form className="team-add-form" onSubmit={addMember}>
              <input
                type="text"
                value={memberName}
                onChange={event => setMemberName(event.target.value)}
                placeholder="Enter member's full name"
                aria-label="New member name"
                maxLength="60"
                required
              />
              <button className="primary-button" type="submit" style={{ backgroundColor: theme.accent, color: theme.paleText }}>
                Add member
              </button>
            </form>
            {message && <p className="team-message" role="status">{message}</p>}
          </section>
        )}

        {!isLeader && message && <p className="team-message" role="status">{message}</p>}

        <section className="team-member-section">
          <div className="team-section-heading">
            <h2>People</h2>
            <p>{isLeader ? 'Remove a member when they are no longer part of the team.' : 'Team member list and current workload.'}</p>
          </div>
          <div className="team-member-list">
            {members.map(name => {
              const openTasks = tasks.filter(task => task.assignee === name && task.status !== 'Done').length
              const isCurrentUser = name === user.name
              return (
                <article className="team-member-card" key={name}>
                  <div className="team-member-info">
                    <div className="team-member-avatar" style={{ backgroundColor: theme.accent, color: theme.paleText }}>{initials(name)}</div>
                    <div className="team-member-copy">
                      <strong>{name}</strong>
                      <span>{isCurrentUser ? 'You' : 'Team member'}</span>
                    </div>
                  </div>
                  <div className="team-member-workload">
                    <strong>{openTasks}</strong>
                    <span>open {openTasks === 1 ? 'task' : 'tasks'}</span>
                  </div>
                  {isLeader && (
                    isCurrentUser
                      ? <span className="team-you-label">You</span>
                      : <button className="remove-member-button" type="button" onClick={() => removeMember(name)}>Remove</button>
                  )}
                </article>
              )
            })}
          </div>
          {!members.length && <p className="team-empty">No team members have been added yet.</p>}
        </section>

        <footer className="dashboard-footer" style={{ backgroundColor: theme.navigation, color: theme.paleText }}>
          <span>© {new Date().getFullYear()} Task Flow</span>
          <span>Team Management System</span>
        </footer>
      </main>
    </div>
  )
}
