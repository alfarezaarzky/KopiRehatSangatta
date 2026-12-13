import { Link, NavLink } from 'react-router-dom'
import { CoffeeIcon } from './icons'
import { ThemeToggle } from './ThemeToggle'
import { CAFE } from '../lib/constants'

const NAV_ITEMS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/menu', label: 'Menu', end: true },
  { to: '/galeri', label: 'Galeri', end: true },
  { to: '/artikel', label: 'Artikel', end: true },
  { to: '/kontak', label: 'Kontak', end: true },
]

export function Header() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link className="brand" to="/" aria-label={`${CAFE.name}, ke halaman beranda`}>
          <span className="brand__mark" aria-hidden="true">
            <CoffeeIcon width={22} height={22} />
          </span>
          <span className="brand__text">
            <span className="brand__name">{CAFE.name}</span>
            <span className="brand__tagline">Kedai kopi · Sangatta Utara</span>
          </span>
        </Link>

        <nav className="site-header__nav" aria-label="Navigasi utama">
          {NAV_ITEMS.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                isActive ? 'nav-link nav-link--active' : 'nav-link'
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="site-header__actions">
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
