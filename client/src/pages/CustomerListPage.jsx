import React, { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import api from '../api'
import CustomerList from '../components/CustomerList'
import Pagination from '../components/Pagination'

export default function CustomerListPage() {
  const [params, setParams] = useSearchParams()
  const [data, setData] = useState({ data: [], total: 0 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const page = parseInt(params.get('page') || '1', 10)
  const pageSize = parseInt(params.get('pageSize') || '10', 10)
  const q = params.get('q') || ''
  const city = params.get('city') || ''
  const state = params.get('state') || ''
  const pin = params.get('pin') || ''
  const sortBy = params.get('sortBy') || 'last_name'
  const sortDir = params.get('sortDir') || 'ASC'
  const onlyOneAddress = params.get('onlyOneAddress') || '0'
  const hasMultipleAddresses = params.get('hasMultipleAddresses') || '0'

  useEffect(() => {
    setLoading(true); setError('')
    api.get('/customers', {
      params: { page, pageSize, q, city, state, pin, sortBy, sortDir, onlyOneAddress, hasMultipleAddresses }
    }).then(res => {
      setData(res.data)
    }).catch(e => {
      setError(e.response?.data?.error || e.message)
    }).finally(() => setLoading(false))
  }, [page, pageSize, q, city, state, pin, sortBy, sortDir, onlyOneAddress, hasMultipleAddresses])

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value === '' || value === null || value === undefined) next.delete(key)
    else next.set(key, value)
    next.set('page', '1')
    setParams(next)
  }

  const onDelete = async (id) => {
    if (!confirm('Delete this customer?')) return
    try {
      await api.delete(`/customers/${id}`)
      // refresh
      const next = new URLSearchParams(params)
      setParams(next)
    } catch (e) {
      alert(e.response?.data?.error || e.message)
    }
  }

  const clearFilters = () => {
    setParams(new URLSearchParams())
  }

  return (
    <div>
      <div className="card">
        <h2 style={{marginTop:0}}>Customers</h2>
        <div className="controls">
          <input className="input" placeholder="Search name/phone" value={q} onChange={e => updateParam('q', e.target.value)} />
          <input className="input" placeholder="City" value={city} onChange={e => updateParam('city', e.target.value)} />
          <input className="input" placeholder="State" value={state} onChange={e => updateParam('state', e.target.value)} />
          <input className="input" placeholder="PIN" value={pin} onChange={e => updateParam('pin', e.target.value)} />
          <select value={sortBy} onChange={e => updateParam('sortBy', e.target.value)}>
            <option value="last_name">Sort: Last Name</option>
            <option value="first_name">Sort: First Name</option>
            <option value="phone_number">Sort: Phone</option>
            <option value="address_count">Sort: Address Count</option>
            <option value="id">Sort: ID</option>
          </select>
          <select value={sortDir} onChange={e => updateParam('sortDir', e.target.value)}>
            <option value="ASC">ASC</option>
            <option value="DESC">DESC</option>
          </select>
          <select value={onlyOneAddress} onChange={e => updateParam('onlyOneAddress', e.target.value)}>
            <option value="0">All</option>
            <option value="1">Only One Address</option>
          </select>
          <select value={hasMultipleAddresses} onChange={e => updateParam('hasMultipleAddresses', e.target.value)}>
            <option value="0">All</option>
            <option value="1">Multiple Addresses</option>
          </select>
          <button className="secondary" onClick={clearFilters}>Clear Filters</button>
          <Link to="/customers/new" className="button" style={{marginLeft:'auto'}}>+ New</Link>
        </div>

        {loading && <div>Loading...</div>}
        {error && <div style={{color:'#b91c1c'}}>{error}</div>}
        {!loading && !error && <CustomerList customers={data.data} onDelete={onDelete} />}
        <Pagination page={page} pageSize={pageSize} total={data.total} onChange={(p) => updateParam('page', String(p))} />
      </div>
    </div>
  )
}
