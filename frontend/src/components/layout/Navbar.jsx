import { Link, useLocation } from 'react-router-dom'
import { BarChart2 } from 'lucide-react'
import './Navbar.css'

export default function Navbar() {
  const { pathname } = useLocation()

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        <span className="logo-dot" />
        Insightra
      </Link>

      <div className="navbar-links">
        <Link to="/"       className={pathname === '/'       ? 'active' : ''}>Home</Link>
        <Link to="/upload" className={pathname === '/upload' ? 'active' : ''}>Upload</Link>
      </div>

      <Link to="/upload" className="btn btn-primary navbar-cta">
        <BarChart2 size={15} />
        Analyze data
      </Link>
    </nav>
  )
}
