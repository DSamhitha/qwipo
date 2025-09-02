import React from 'react'

export default function Pagination({ page, pageSize, total, onChange }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const canPrev = page > 1
  const canNext = page < totalPages

  return (
    <div style={{display:'flex', alignItems:'center', gap:8, marginTop: 8}}>
      <button disabled={!canPrev} onClick={() => onChange(page - 1)} className="secondary">Prev</button>
      <span>Page {page} / {totalPages}</span>
      <button disabled={!canNext} onClick={() => onChange(page + 1)} className="secondary">Next</button>
      <span style={{marginLeft: 'auto'}}>{total} total</span>
    </div>
  )
}
