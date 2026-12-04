import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './styles/main.css'
import './styles/pixel-ridges.css'
import './styles/panorama.css'
import './styles/meadow-life.css'
import './styles/storybook.css'
import './styles/display-title.css'
import './styles/lesson-panel-motion.css'
import './styles/result-panel-motion.css'
import './styles/pixel-panels.css'
import './styles/basecamp-finish.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)