import { useEffect, useState } from 'react'
import Dashboard from './Dashboard.jsx'
import Login from './Login.jsx'
import Team from './Team.jsx'
import { readUser, readWorkspace, saveUser, saveWorkspace } from './data.js'
import { theme } from './theme.js'
import MyTasks from './MyTasks.jsx'
import Projects from './Projects.jsx'

export default function App() {
  const [user, setUser] = useState(readUser)
  const [openedPage, setOpenedPage] = useState('')

  useEffect(() => {
    readWorkspace()

    function updateUser(event) {
      if (event.key === 'tf-user') {
        setUser(readUser())
        setOpenedPage('')
      }
    }

    window.addEventListener('storage', updateUser)
    return () => window.removeEventListener('storage', updateUser)
  }, [])

  function login(details) {
    const workspace = readWorkspace()
    const wasRemoved = (workspace.removedMembers || []).some(name => name.toLowerCase() === details.name.toLowerCase())
    if (!wasRemoved && !workspace.members.some(name => name.toLowerCase() === details.name.toLowerCase())) {
      workspace.members = [...workspace.members, details.name]
      saveWorkspace(workspace)
    }
    saveUser(details)
    setUser(details)
  }

  function logout() {
    localStorage.removeItem('tf-user')
    setUser(null)
    setOpenedPage('')
  }

  if (!user) return <Login onLogin={login} />

  if (openedPage === 'Team') {
    return <Team user={user} onLogout={logout} onOpenPage={setOpenedPage} />
  }
 if (openedPage === 'Projects') {
  return (
    <Projects
      user={user}
      onLogout={logout}
      onOpenPage={setOpenedPage}
    />
  )
}
  if (openedPage === 'Tasks') {
  return (
    <MyTasks
      user={user}
      onLogout={logout}
      onOpenPage={setOpenedPage}
    />
  )
}

  if (openedPage) {
    const pageName = openedPage === 'Tasks' ? 'My tasks' : openedPage
    return (
      <main className="legacy-screen" style={{ backgroundColor: theme.page }}>
        <div className="legacy-toolbar">
          <button className="back-button" type="button" onClick={() => setOpenedPage('')}>
            <span aria-hidden="true">←</span> Dashboard
          </button>
          <strong>{pageName}</strong>
        </div>
        <iframe
          key={openedPage}
          className="legacy-frame"
          style={{ backgroundColor: theme.page }}
          src={`/teammate-original/index.html#${openedPage}`}
          title={`Task Flow ${pageName}`}
        />
      </main>
    )
  }

  return <Dashboard user={user} onLogout={logout} onOpenPage={setOpenedPage} />
}
