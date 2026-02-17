import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Navbar.css';

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const isActive = (path) => location.pathname === path || location.pathname.startsWith(`${path}/`);

  return (
    <nav className={`om-navbar ${scrolled ? 'om-navbar-scrolled' : 'om-navbar-default'}`}>
      <div className="om-navbar-container">
        <div className="om-navbar-inner">
          <div className="om-navbar-left">
            <Link to="/" className={`om-navbar-logo ${scrolled ? 'om-text-blue' : 'om-text-white'}`}>
              🧾 Order Management
            </Link>
            <div className="om-navbar-links om-desktop-only">
              <Link to="/" className={`om-navbar-link ${isActive('/') ? 'om-link-active' : 'om-link-default'}`}>Orders</Link>
              <Link to="/clothing-items" className={`om-navbar-link ${isActive('/clothing-items') ? 'om-link-active' : 'om-link-default'}`}>Clothing Items</Link>
              <Link to="/orders/create" className={`om-navbar-link ${isActive('/orders/create') ? 'link-active' : 'om-link-default'}`}>New Order</Link>
            </div>
          </div>

          <div className="om-navbar-right om-desktop-only">
            <span className={`om-navbar-date ${scrolled ? 'om-text-dark' : 'om-text-white'}`}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div>

          <div className="om-mobile-toggle om-mobile-only">
            <button onClick={toggleMenu} className={`om-menu-button ${scrolled ? 'om-text-dark' : 'om-text-white'}`}>
              {isMenuOpen ? '✖' : '☰'}
            </button>
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <div className={`om-mobile-menu ${scrolled ? 'om-mobile-menu-scrolled' : 'om-mobile-menu-default'}`}>
          <Link to="/" className={`om-mobile-link ${isActive('/') ? 'om-link-active' : 'om-link-default'}`}>Orders</Link>
          <Link to="/clothing-items" className={`om-mobile-link ${isActive('/clothing-items') ? 'om-link-active' : 'om-link-default'}`}>Clothing Items</Link>
          <Link to="/orders/create" className={`om-mobile-link ${isActive('/orders/create') ? 'om-link-active' : 'om-link-default'}`}>New Order</Link>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
