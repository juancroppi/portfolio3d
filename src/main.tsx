import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
/* Cascadia Code como web font: misma tipografía del Pro en PC y móvil. */
import '@fontsource/cascadia-code/latin-400.css'
import '@fontsource/cascadia-code/latin-600.css'
import '@fontsource/cascadia-code/latin-700.css'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
