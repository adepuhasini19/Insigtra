import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'
import './NotFound.css'

export default function NotFound() {
  return (
    <div className="notfound">
      <div className="notfound-num">404</div>
      <h1 className="notfound-title">Page not found</h1>
      <p className="notfound-sub">The page you're looking for doesn't exist or has been moved.</p>
      <Link to="/" className="btn btn-primary">
        <Home size={15} />
        Back to home
      </Link>
    </div>
  )
}
