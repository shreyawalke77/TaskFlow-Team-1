import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { theme } from './theme.js'
import './styles.css'

document.documentElement.style.color = theme.text
document.documentElement.style.backgroundColor = theme.page
document.documentElement.style.accentColor = theme.accent

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
