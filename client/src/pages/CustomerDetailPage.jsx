import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../api'
import AddressList from '../components/AddressList'
import AddressForm from '../components/AddressForm'

export default function CustomerDetailPage() {
  const { id } = useParams()
  const [customer, setCustomer] = useState(null)
  const [addresses, setAddresses] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(null)
  const [msg, setMsg] = useState('')

  const load = () => {
    setLoading(true); setError('')
    api.get(`/customers/${id}`).then(res => {
      setCustomer(res.data.customer)
      setAddresses(res.data.addresses)
    }).catch(e => setError(e.response?.data?.error || e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [id])

  const addAddress = async (data) => {
    try {
      await api.post(`/customers/${id}/addresses`, data)
      setMsg('Address added.'); setAdding(false); load()
    } catch (e) {
      alert(e.response?.data?.error || e.message)
    }
  }

  const editAddress = async (a) => {
    setEditing(a)
  }

  const saveAddress = async (data) => {
    try {
      await api.put(`/addresses/${editing.id}`, data)
      setMsg('Address updated.'); setEditing(null); load()
    } catch (e) {
      alert(e.response?.data?.error || e.message)
    }
  }

  const deleteAddress = async (addressId) => {
    if (!confirm('Delete this address?')) return
    try {
      await api.delete(`/addresses/${addressId}`)
      setMsg('Address deleted.'); load()
    } catch (e) {
      alert(e.response?.data?.error || e.message)
    }
  }

  const markOnlyOne = async () => {
    try {
      const res = await api.patch(`/customers/${id}/only-one-address`)
      setMsg(res.data.message); load()
    } catch (e) {
      alert(e.response?.data?.error || e.message)
    }
  }

  if (loading) return <div className="card">Loading...</div>
  if (error) return <div className="card" style={{color:'#b91c1c'}}>{error}</div>
  if (!customer) return null

  return (
    <div>
      <div className="card">
        <div style={{display:'flex', alignItems:'center', justifyContent:'space-between'}}>
          <h2 style={{margin:0}}>Customer #{customer.id}</h2>
          <div style={{display:'flex', gap:8}}>
            <Link to={`/customers/${customer.id}/edit`} className="button">Edit</Link>
            <Link to="/" className="button secondary">Back</Link>
          </div>
        </div>
        {msg && <div style={{color:'#065f46', marginTop: 8}}>{msg}</div>}
        <div className="row" style={{marginTop: 10}}>
          <div className="col-6"><strong>Name:</strong> {customer.first_name} {customer.last_name}</div>
          <div className="col-6"><strong>Phone:</strong> {customer.phone_number}</div>
          <div className="col-6"><strong>Addresses:</strong> {customer.address_count}</div>
          <div className="col-6"><strong>Only One Address Flag:</strong> {customer.only_one_address ? 'Yes' : 'No'}</div>
        </div>
      </div>

      <div style={{display:'flex', alignItems:'center', gap:8, margin:'8px 0'}}>
        <button onClick={() => setAdding(true)}>+ Add Address</button>
        <button className="secondary" onClick={markOnlyOne}>Mark Only-One Flag</button>
      </div>

      {adding && <AddressForm onSave={addAddress} onCancel={() => setAdding(false)} />}
      {editing && <AddressForm initial={editing} onSave={saveAddress} onCancel={() => setEditing(null)} />}
      <AddressList addresses={addresses} onEdit={editAddress} onDelete={deleteAddress} />
    </div>
  )
}
