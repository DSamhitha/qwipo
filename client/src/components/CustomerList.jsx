import React from 'react'
import { Link } from 'react-router-dom'

export default function CustomerList({ customers, onDelete }) {
  return (
    <div className="card">
      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Phone</th>
            <th>Addresses</th>
            <th>Only One?</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {customers.map(c => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.first_name} {c.last_name}</td>
              <td>{c.phone_number}</td>
              <td><span className="badge">{c.address_count}</span></td>
              <td>{c.address_count === 1 ? 'Yes' : 'No'}</td>
              <td style={{display: 'flex', gap: 6}}>
                <Link to={`/customers/${c.id}`} className="button secondary">View</Link>
                <Link to={`/customers/${c.id}/edit`} className="button">Edit</Link>
                <button className="warn" onClick={() => onDelete(c.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
