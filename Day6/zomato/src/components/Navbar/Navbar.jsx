import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

export default function Navbar({ quantity }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <nav className="navbar navbar-expand-lg container" aria-label="Main navigation">
        <Link className="brand" to="/" onClick={() => setOpen(false)}>zomato<span>.</span></Link>
        <span className="delivery-location d-none d-xl-flex"><span className="location-pin" aria-hidden="true">&#9673;</span><span><small>DELIVERING HAPPINESS</small><strong>Bengaluru, India</strong></span></span>
        <button className="navbar-toggler" type="button" aria-controls="main-nav" aria-expanded={open} aria-label="Toggle navigation" onClick={() => setOpen(!open)}><span className="navbar-toggler-icon" /></button>
        <div id="main-nav" className={`collapse navbar-collapse ${open ? 'show' : ''}`}>
          <div className="navbar-nav mx-auto gap-lg-3">
            {[['/', 'Home'], ['/food', 'Explore food'], ['/veg', 'Veg'], ['/nonveg', 'Non-veg']].map(([to, label]) => (
              <NavLink key={to} to={to} end={to === '/'} className="nav-link" onClick={() => setOpen(false)}>{label}</NavLink>
            ))}
          </div>
          <div className="d-flex align-items-center gap-3 py-2 py-lg-0">
            <span className="bag-count" aria-live="polite" aria-label={`${quantity} items in your selection`} title="Items selected in this demo">Bag <b>{quantity}</b></span>
            <NavLink className="login-link" to="/login" onClick={() => setOpen(false)}>Log in</NavLink>
            <Link className="btn btn-brand btn-sm signup-button" to="/signup" onClick={() => setOpen(false)}>Sign up</Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
