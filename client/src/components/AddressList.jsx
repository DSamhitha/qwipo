import React, { useState } from 'react'

export default function AddressList({ addresses, onEdit, onDelete }) {
  const [editingId, setEditingId] = useState(null)

  return (
    <div className="card">
      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Address</th>
            <th>City</th>
            <th>State</th>
            <th>PIN</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {addresses.map(a => (
            <tr key={a.id}>
              <td>{a.id}</td>
              <td>{a.address_details}</td>
              <td>{a.city}</td>
              <td>{a.state}</td>
              <td>{a.pin_code}</td>
              <td style={{display:'flex', gap:6}}>
                <button className="secondary" onClick={() => onEdit(a)}>Edit</button>
                <button className="warn" onClick={() => onDelete(a.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
