import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import { site } from './config/site'
import App from './App'
import './style.css'

document.title = site.tabTitle
for (const [name, value] of Object.entries(site.palette)) {
  document.documentElement.style.setProperty(`--${name}`, value)
}

createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user"><App /></MotionConfig>,
)
