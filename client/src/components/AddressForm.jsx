import React, { useState } from 'react'

export default function AddressForm({ initial = {}, onSave, onCancel }) {
  const [form, setForm] = useState({
    address_details: initial.address_details || '',
    city: initial.city || '',
    state: initial.state || '',
    pin_code: initial.pin_code || ''
  })
  const [error, setError] = useState('')

  const update = (k, v) => setForm(s => ({...s, [k]: v}))

  const submit = (e) => {
    e.preventDefault()
    if (!form.address_details || !form.city || !form.state || !form.pin_code) {
      setError('All address fields are required.')
      return
    }
    onSave(form)
  }

  return (
    <form onSubmit={submit} className="card">
      {error && <div style={{color:'#b91c1c', marginBottom: 8}}>{error}</div>}
      <div className="row">
        <div className="col-12">
          <label>Address Details</label>
          <input className="input" value={form.address_details} onChange={e => update('address_details', e.target.value)} />
        </div>
        <div className="col-4">
          <label>City</label>
          <input className="input" value={form.city} onChange={e => update('city', e.target.value)} />
        </div>
        <div className="col-4">
          <label>State</label>
          <input className="input" value={form.state} onChange={e => update('state', e.target.value)} />
        </div>
        <div className="col-4">
          <label>PIN</label>
          <input className="input" value={form.pin_code} onChange={e => update('pin_code', e.target.value)} />
        </div>
      </div>
      <div style={{marginTop: 10, display:'flex', gap:8}}>
        <button type="submit">Save</button>
        <button type="button" className="secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}
