import { Link, useLocation } from 'react-router-dom'
import './Navbar.css'

const Navbar = () => {
  const location = useLocation()

  const isActive = (path) => {
    return location.pathname === path ? 'active' : ''
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          Sarathe International Parlour
        </Link>
        <ul className="navbar-menu">
          <li>
            <Link to="/" className={`navbar-link ${isActive('/')}`}>
              Home
            </Link>
          </li>
          <li>
            <Link to="/about" className={`navbar-link ${isActive('/about')}`}>
              About
            </Link>
          </li>
          <li>
            <Link to="/services" className={`navbar-link ${isActive('/services')}`}>
              Services
            </Link>
          </li>
          <li>
            <Link to="/reviews" className={`navbar-link ${isActive('/reviews')}`}>
              Reviews
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  )
}

export default Navbar
