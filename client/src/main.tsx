import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerBuiltInLoaders } from '@babylonjs/loaders/dynamic'
import App from './App'
import './index.css'

// Se registra una sola vez, antes de montar React, para que cualquier
// componente que más adelante cargue un .glb ya encuentre el loader listo.
registerBuiltInLoaders()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)