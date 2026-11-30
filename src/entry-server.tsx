import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './App'
import { headFor, routeFromPath } from './routes'
import type { Head } from './routes'

export { prerenderPaths } from './routes'

export const render = (path: string): Head & { html: string } => {
  const route = routeFromPath(path)
  const html = renderToString(
    <StrictMode>
      <App route={route} />
    </StrictMode>,
  )
  return { html, ...headFor(route) }
}
