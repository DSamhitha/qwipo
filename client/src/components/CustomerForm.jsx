import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api'

export default function CustomerForm({ mode }) {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = mode === 'edit'

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    phone_number: '',
    address_details: '',
    city: '',
    state: '',
    pin_code: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    if (isEdit && id) {
      setLoading(true)
      api.get(`/customers/${id}`).then(res => {
        const { customer, addresses } = res.data
        setForm(f => ({
          ...f,
          first_name: customer.first_name,
          last_name: customer.last_name,
          phone_number: customer.phone_number,
          // prefill first address if exists
          address_details: addresses?.[0]?.address_details || '',
          city: addresses?.[0]?.city || '',
          state: addresses?.[0]?.state || '',
          pin_code: addresses?.[0]?.pin_code || ''
        }))
      }).catch(e => setError(e.response?.data?.error || e.message))
        .finally(() => setLoading(false))
    }
  }, [isEdit, id])

  const update = (k, v) => setForm(s => ({...s, [k]: v}))

  const onSubmit = async (e) => {
    e.preventDefault()
    setError(''); setMsg(''); setLoading(true)

    // client-side validation
    if (!form.first_name || !form.last_name || !form.phone_number) {
      setError('First name, last name and phone number are required.')
      return
    }

    try {
      if (isEdit) {
        await api.put(`/customers/${id}`, {
          first_name: form.first_name,
          last_name: form.last_name,
          phone_number: form.phone_number
        })
        setMsg('Customer updated.')
      } else {
        await api.post('/customers', form)
        setMsg('Customer created.')
      }
      setTimeout(() => navigate('/'), 600)
    } catch (e) {
      setError(e.response?.data?.error || e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h2 style={{marginTop:0}}>{isEdit ? 'Edit Customer' : 'New Customer'}</h2>
      {error && <div style={{color:'#b91c1c', marginBottom: 8}}>{error}</div>}
      {msg && <div style={{color:'#065f46', marginBottom: 8}}>{msg}</div>}

      <form onSubmit={onSubmit}>
        <div className="row">
          <div className="col-6">
            <label>First Name</label>
            <input className="input" value={form.first_name} onChange={e => update('first_name', e.target.value)} />
          </div>
          <div className="col-6">
            <label>Last Name</label>
            <input className="input" value={form.last_name} onChange={e => update('last_name', e.target.value)} />
          </div>
          <div className="col-6">
            <label>Phone</label>
            <input className="input" value={form.phone_number} onChange={e => update('phone_number', e.target.value)} />
          </div>
        </div>

        {!isEdit && (
          <div style={{marginTop: 10}}>
            <h3>Initial Address (optional but recommended)</h3>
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
          </div>
        )}

        <div style={{marginTop: 12, display:'flex', gap:8}}>
          <button type="submit" disabled={loading}>{isEdit ? 'Save Changes' : 'Create Customer'}</button>
          <button type="button" className="secondary" onClick={() => window.history.back()}>Cancel</button>
        </div>
      </form>
    </div>
  )
}
