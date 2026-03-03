import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/syne-mono/400.css'
import '@fontsource/dm-mono/400.css'
import './styles/globals.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
