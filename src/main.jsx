import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import Legal, { rutaLegal } from './Legal.jsx'

const legal = rutaLegal() // /aviso-legal, /privacidad o /cookies

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {legal ? <Legal ruta={legal} /> : <App />}
  </StrictMode>,
)
