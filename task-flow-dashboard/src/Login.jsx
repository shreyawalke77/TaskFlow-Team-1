import { useState } from 'react'
import { theme } from './theme.js'

export default function Login({ onLogin }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('Team Member')

  function submitForm(event) {
    event.preventDefault()
    onLogin({
      name: name.trim(),
      email: email.trim(),
      role
    })
  }

  return (
    <main className="login-screen" style={{ backgroundColor: theme.page }}>
      <section className="login-intro" style={{ backgroundColor: theme.navigation, color: theme.paleText }}>
        <div className="login-brand-mark" style={{ borderColor: theme.paleBorder }}>TF</div>
        <p className="login-kicker">TEAM WORKSPACE</p>
        <h1>Good work starts with a clear plan.</h1>
        <p className="login-intro-copy">Bring your projects, tasks and people together in one place.</p>
        <div className="login-intro-bottom">Task Flow · Team Management System</div>
      </section>

      <section className="login-side" style={{ color: theme.text }}>
        <form className="login-form" onSubmit={submitForm} style={{ backgroundColor: theme.page, borderColor: theme.border, boxShadow: theme.shadow }}>
          <div className="login-heading">
            <p className="page-overline" style={{ color: theme.accent }}>WELCOME TO TASK FLOW</p>
            <h2>Sign in to your workspace</h2>
            <p>Enter your details to continue.</p>
          </div>

          <label className="form-field">
            <span>Name</span>
            <input
              style={{ borderColor: theme.border }}
              type="text"
              name="name"
              value={name}
              onChange={event => setName(event.target.value)}
              placeholder="Your full name"
              autoComplete="name"
              required
            />
          </label>

          <label className="form-field">
            <span>Email</span>
            <input
              style={{ borderColor: theme.border }}
              type="email"
              name="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="name@example.com"
              autoComplete="email"
              required
            />
          </label>

          <label className="form-field">
            <span>Password</span>
            <input
              style={{ borderColor: theme.border }}
              type="password"
              name="password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              minLength="6"
              required
            />
          </label>

          <label className="form-field">
            <span>Role</span>
            <select style={{ borderColor: theme.border }} value={role} onChange={event => setRole(event.target.value)}>
              <option value="Team Leader">Team Leader</option>
              <option value="Team Member">Team Member</option>
            </select>
          </label>

          <button className="primary-button" type="submit" style={{ backgroundColor: theme.accent, color: theme.paleText }}>
            Continue to dashboard <span aria-hidden="true">→</span>
          </button>
          <p className="login-note">This demo stores your session in this browser.</p>
        </form>
      </section>
    </main>
  )
}
