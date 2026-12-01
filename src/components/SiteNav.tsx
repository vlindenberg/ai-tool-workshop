import { Link, useRouterState } from '@tanstack/react-router'

// The app's three areas. The current one is set in ink; the rest in pencil.
// People's pages belong to Looks.
export function SiteNav() {
  const path = useRouterState({ select: (s) => s.location.pathname })
  const current = (area: 'wardrobe' | 'looks' | 'profile') => {
    const on =
      area === 'wardrobe' ? path === '/' : area === 'looks' ? path.startsWith('/looks') || path.startsWith('/people/') : path === '/profile'
    return on ? ('page' as const) : undefined
  }
  return (
    <nav className="site-nav" aria-label="Main">
      <Link to="/" className="site-link" aria-current={current('wardrobe')}>
        Wardrobe
      </Link>
      <Link to="/looks" className="site-link" aria-current={current('looks')}>
        Looks
      </Link>
      <Link to="/profile" className="site-link" aria-current={current('profile')}>
        Profile
      </Link>
    </nav>
  )
}
