import { useTheme } from '../features/theme'

export function ThemeToggle() {
  const [theme, setTheme] = useTheme()
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button type="button" className="theme-toggle" onClick={() => setTheme(next)}>
      <span className="theme-toggle__icon" aria-hidden="true">
        {theme === 'dark' ? '☾' : '☀'}
      </span>
      <span className="theme-toggle__label">{theme === 'dark' ? 'red team' : 'blue team'}</span>
      <span className="sr-only">{`, switch to ${next === 'light' ? 'blue' : 'red'} team`}</span>
    </button>
  )
}
