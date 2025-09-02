import React from 'react'
import { Link, NavLink } from 'react-router-dom'

export default function NavBar() {
  return (
    <header className="header">
      <div className="brand"><Link to="/">Qwipo</Link></div>
      <nav className="nav">
        <NavLink to="/" className="button secondary">Customers</NavLink>
        <NavLink to="/customers/new" className="button">New Customer</NavLink>
      </nav>
    </header>
  )
}
