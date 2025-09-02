import React from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import CustomerListPage from './pages/CustomerListPage'
import CustomerDetailPage from './pages/CustomerDetailPage'
import CustomerFormPage from './pages/CustomerFormPage'
import NavBar from './components/NavBar'

export default function App() {
  return (
    <div className="container">
      <NavBar />
      <Routes>
        <Route path="/" element={<CustomerListPage />} />
        <Route path="/customers/new" element={<CustomerFormPage mode="create" />} />
        <Route path="/customers/:id" element={<CustomerDetailPage />} />
        <Route path="/customers/:id/edit" element={<CustomerFormPage mode="edit" />} />
        <Route path="*" element={<div style={{padding: '1rem'}}>Not Found</div>} />
      </Routes>
      <footer className="footer">© {new Date().getFullYear()} Qwipo Demo</footer>
    </div>
  )
}
