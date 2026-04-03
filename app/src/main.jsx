import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import BirdDashboard from './components/BirdDashboard.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BirdDashboard />
  </StrictMode>,
)
