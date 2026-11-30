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

let started = false
const start = () => {
  if (started) return
  started = true
  // Production pages arrive pre-rendered and hydrate; the Vite dev server serves an empty root.
  if (container.hasChildNodes()) hydrateRoot(container, app)
  else createRoot(container).render(app)
  announceFlag()
}

// The pre-rendered HTML is already the finished page: let the browser paint it first (first and
// largest contentful paint), then hydrate. rAF + setTimeout runs right after that first frame;
// the plain timer covers background tabs, where rAF doesn't fire.
requestAnimationFrame(() => setTimeout(start, 0))
setTimeout(start, 120)
