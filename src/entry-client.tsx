import './design/fonts.css'
import './design/tokens.css'
import './design/base.css'
import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import { announceFlag } from './features/easterEgg'
import { routeFromPath } from './routes'

const container = document.getElementById('root')!
const app = (
  <StrictMode>
    <App route={routeFromPath(window.location.pathname)} />
  </StrictMode>
)

// Production pages arrive pre-rendered and hydrate; the Vite dev server serves an empty root.
if (container.hasChildNodes()) hydrateRoot(container, app)
else createRoot(container).render(app)

announceFlag()
