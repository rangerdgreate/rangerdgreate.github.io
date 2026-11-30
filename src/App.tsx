import { BootSequence } from './boot/BootSequence'
import { SiteFooter } from './components/SiteFooter'
import { SiteHeader } from './components/SiteHeader'
import { XrayControls } from './components/XrayControls'
import { Terminal } from './features/terminal/Terminal'
import { CaseStudyPage } from './pages/CaseStudyPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import type { Route } from './routes'
import './design/pages.css'

export function App({ route }: { route: Route }) {
  const linkBase = route.kind === 'home' ? '' : '/'
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader linkBase={linkBase} />
      <main id="main" tabIndex={-1}>
        {route.kind === 'home' && <HomePage />}
        {route.kind === 'case' && <CaseStudyPage id={route.id} />}
        {route.kind === 'notfound' && <NotFoundPage />}
      </main>
      <SiteFooter linkBase={linkBase} />
      <XrayControls />
      <Terminal />
      {route.kind === 'home' && <BootSequence />}
    </>
  )
}
