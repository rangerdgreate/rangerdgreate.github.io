import { PadlockGlyph } from '../components/PadlockGlyph'

export function NotFoundPage() {
  return (
    <div className="page wrap not-found">
      <PadlockGlyph className="not-found__lock" />
      <p className="mono not-found__code">404 · this path isn’t on the map</p>
      <h1 className="title-xl chrome-text">Access denied</h1>
      <p className="lede">The page you asked for doesn’t exist. Nothing to see here, and nothing gets in.</p>
      <p>
        <a className="btn btn--solid" href="/">
          Return home
        </a>
      </p>
    </div>
  )
}
