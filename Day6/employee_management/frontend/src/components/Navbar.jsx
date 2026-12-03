import { useState } from 'react'
import { NavLink } from 'react-router-dom'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <nav className="navbar">
      <div className="navbar-brand">👥 Employee Management</div>
      <button
        type="button"
        className="navbar-toggle"
        onClick={() => setOpen((o) => !o)}
        aria-label="Toggle navigation"
      >
        ☰
      </button>
      <ul className={`navbar-links ${open ? 'open' : ''}`}>
        <li><NavLink to="/" end onClick={close}>Home</NavLink></li>
        <li><NavLink to="/add" onClick={close}>Add Employee</NavLink></li>
        <li><NavLink to="/employees" onClick={close}>Display All Employees</NavLink></li>
      </ul>
    </nav>
  )
}
