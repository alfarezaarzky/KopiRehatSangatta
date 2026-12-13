import { Link } from 'react-router-dom'
import {
  ClockIcon,
  InstagramIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from './icons'
import { CAFE, INSTAGRAM_URL } from '../lib/constants'

const QUICK_LINKS = [
  { to: '/', label: 'Beranda' },
  { to: '/menu', label: 'Menu & Produk' },
  { to: '/galeri', label: 'Galeri & Suasana' },
  { to: '/artikel', label: 'Artikel' },
  { to: '/kontak', label: 'Kontak & Lokasi' },
]

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__grid">
        <div className="site-footer__col site-footer__brand">
          <p className="site-footer__title">{CAFE.name}</p>
          <p className="site-footer__text">{CAFE.description}</p>
          <p className="site-footer__social">
            <span className="site-footer__social-label">Ikuti kami</span>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram ${CAFE.name}`}
            >
              <InstagramIcon width={18} height={18} />
            </a>
          </p>
        </div>

        <nav className="site-footer__col" aria-label="Tautan cepat">
          <p className="site-footer__title">Jelajahi</p>
          <ul className="site-footer__links">
            {QUICK_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
            <li>
              <Link to="/admin">Panel Pengelola</Link>
            </li>
          </ul>
        </nav>

        <div className="site-footer__col">
          <p className="site-footer__title">Kunjungi kami</p>
          <ul className="site-footer__contact">
            <li>
              <MapPinIcon width={16} height={16} />
              <span>{CAFE.address}</span>
            </li>
            <li>
              <ClockIcon width={16} height={16} />
              <span>{CAFE.hours}</span>
            </li>
            <li>
              <PhoneIcon width={16} height={16} />
              <span>{CAFE.phone}</span>
            </li>
            <li>
              <MailIcon width={16} height={16} />
              <span>{CAFE.email}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="site-footer__bottom">
        <span>
          &copy; {new Date().getFullYear()} {CAFE.name} &middot; Sangatta Utara
        </span>
        <span>Dibuat dengan secangkir kopi &amp; susu gula aren.</span>
      </div>
    </footer>
  )
}
