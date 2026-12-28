function dateAt(offset) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function createWorkspace() {
  return {
    members: ['Aarav', 'Priya', 'Rohan', 'Sneha'],
    removedMembers: [],
    projects: [
      { id: 1, name: 'Website redesign' },
      { id: 2, name: 'Mobile app launch' }
    ],
    tasks: [
      { id: 1, title: 'Design login screen', projectId: 1, status: 'Done', priority: 'High', assignee: 'Priya', due: dateAt(-3), description: '', subtasks: [], comments: [] },
      { id: 2, title: 'Build dashboard layout', projectId: 1, status: 'In Progress', priority: 'Critical', assignee: 'Aarav', due: dateAt(0), description: '', subtasks: [], comments: [] },
      { id: 3, title: 'Write API documentation', projectId: 1, status: 'To Do', priority: 'Medium', assignee: 'Rohan', due: dateAt(4), description: '', subtasks: [], comments: [] },
      { id: 4, title: 'Fix navigation on phones', projectId: 1, status: 'To Do', priority: 'High', assignee: 'Sneha', due: dateAt(-1), description: '', subtasks: [], comments: [] },
      { id: 5, title: 'Prepare store screenshots', projectId: 2, status: 'To Do', priority: 'Low', assignee: 'Priya', due: dateAt(9), description: '', subtasks: [], comments: [] },
      { id: 6, title: 'Set up push alerts', projectId: 2, status: 'In Progress', priority: 'Medium', assignee: 'Rohan', due: dateAt(2), description: '', subtasks: [], comments: [] }
    ],
    activity: ['Sample workspace created']
  }
}

export function readWorkspace() {
  try {
    const saved = localStorage.getItem('tf-db')
    if (saved) {
      const workspace = JSON.parse(saved)
      if (workspace && Array.isArray(workspace.members) && Array.isArray(workspace.projects) && Array.isArray(workspace.tasks)) {
        return workspace
      }
    }
  } catch (error) {
    console.error('Could not read the workspace.', error)
  }

  const workspace = createWorkspace()
  saveWorkspace(workspace)
  return workspace
}

export function saveWorkspace(workspace) {
  try {
    localStorage.setItem('tf-db', JSON.stringify(workspace))
  } catch (error) {
    console.error('Could not save the workspace.', error)
  }
}

export function readUser() {
  try {
    return JSON.parse(localStorage.getItem('tf-user'))
  } catch (error) {
    return null
  }
}

export function saveUser(user) {
  try {
    localStorage.setItem('tf-user', JSON.stringify(user))
  } catch (error) {
    console.error('Could not save the user.', error)
  }
}

export function formatDate(value) {
  if (!value) return 'No date'
  const date = new Date(`${value}T00:00:00`)
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

export function todayValue() {
  return dateAt(0)
}
