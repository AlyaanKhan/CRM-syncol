import { useState, useMemo } from 'react'
import { Search, Plus, ChevronUp, ChevronDown, ExternalLink, Mail, Phone, Trash2, Edit3, SlidersHorizontal } from 'lucide-react'
import LeadModal from './LeadModal'
import AddLeadModal from './AddLeadModal'

const PAGE_SIZE  = 25
const STATUSES   = ['All', 'Not Contacted', 'Contacted', 'Follow-up', 'Interested', 'Closed Won', 'Closed Lost']
const NICHES     = ['All', 'Dentist', 'Real Estate', 'Plumbing', 'Towing']
const PRIORITIES = ['All', 'High', 'Medium', 'Low']

export default function LeadsPage({ leads, addLead, updateLead, deleteLead, addActivity, bulkUpdateStatus, toast }) {
  const [search,       setSearch]      = useState('')
  const [filterStatus, setFS]          = useState('All')
  const [filterNiche,  setFN]          = useState('All')
  const [filterPri,    setFP]          = useState('All')
  const [sort,         setSort]        = useState({ col: 'createdAt', dir: 'desc' })
  const [page,         setPage]        = useState(1)
  const [selected,     setSelected]    = useState([])
  const [activeLead,   setActive]      = useState(null)
  const [showAdd,      setShowAdd]     = useState(false)
  const [showFilters,  setShowFilters] = useState(false)
  const [confirmId,    setConfirmId]   = useState(null)

  const filtered = useMemo(() => {
    let list = leads
    const q = search.toLowerCase()
    if (q) list = list.filter(l =>
      [l.businessName, l.ownerName, l.email, l.phone, l.niche, l.notes]
        .some(v => v?.toLowerCase().includes(q))
    )
    if (filterStatus !== 'All') list = list.filter(l => l.status   === filterStatus)
    if (filterNiche  !== 'All') list = list.filter(l => l.niche    === filterNiche)
    if (filterPri    !== 'All') list = list.filter(l => l.priority === filterPri)

    return [...list].sort((a, b) => {
      let va = a[sort.col] || '', vb = b[sort.col] || ''
      if (typeof va === 'string') { va = va.toLowerCase(); vb = vb.toLowerCase() }
      return va < vb ? (sort.dir === 'asc' ? -1 :  1)
           : va > vb ? (sort.dir === 'asc' ?  1 : -1) : 0
    })
  }, [leads, search, filterStatus, filterNiche, filterPri, sort])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const doSort = col =>
    setSort(p => ({ col, dir: p.col === col && p.dir === 'asc' ? 'desc' : 'asc' }))

  const toggleSelect = id =>
    setSelected(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])
  const selectAll = () =>
    setSelected(paginated.every(l => selected.includes(l.id)) ? [] : paginated.map(l => l.id))
  const allChecked = paginated.length > 0 && paginated.every(l => selected.includes(l.id))

  const SortIcon = ({ col }) => (
    <span className={`sort-icon ${sort.col === col ? 'sort-active' : ''}`}>
      {sort.col === col && sort.dir === 'desc' ? <ChevronDown size={11} /> : <ChevronUp size={11} />}
    </span>
  )

  const handleDelete = id => {
    deleteLead(id)
    if (activeLead?.id === id) setActive(null)
    setConfirmId(null)
    toast('Lead deleted', 'success')
  }

  const handleBulkStatus = status => {
    bulkUpdateStatus(selected, status)
    toast(`${selected.length} leads → "${status}"`, 'success')
    setSelected([])
  }

  const activeFiltersCount = [filterStatus, filterNiche, filterPri].filter(f => f !== 'All').length

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Leads</h2>
          <p>Manage and track all your prospects</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
            <Plus size={14} /> Add Lead
          </button>
        </div>
      </div>

      <div className="page-body">

        {/* ── Toolbar ── */}
        <div className="leads-toolbar">
          <div className="search-wrap" style={{ flex: 1, maxWidth: 320 }}>
            <Search size={15} />
            <input
              className="input"
              placeholder="Search by name, email, niche..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }}
            />
          </div>

          <div className="filters-desktop">
            <select className="input filter-select" value={filterStatus} onChange={e => { setFS(e.target.value); setPage(1) }}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
            <select className="input filter-select" value={filterNiche} onChange={e => { setFN(e.target.value); setPage(1) }}>
              {NICHES.map(n => <option key={n}>{n}</option>)}
            </select>
            <select className="input filter-select" value={filterPri} onChange={e => { setFP(e.target.value); setPage(1) }}>
              {PRIORITIES.map(p => <option key={p}>{p}</option>)}
            </select>
          </div>

          <button className="btn btn-secondary btn-sm filters-mobile-btn" onClick={() => setShowFilters(p => !p)}>
            <SlidersHorizontal size={13} />
            Filters
            {activeFiltersCount > 0 && <span className="filter-count-dot">{activeFiltersCount}</span>}
          </button>

          <span className="leads-count">
            <strong>{filtered.length}</strong> / {leads.length}
          </span>
        </div>

        {showFilters && (
          <div className="filters-mobile-panel">
            <select className="input" value={filterStatus} onChange={e => { setFS(e.target.value); setPage(1) }}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
            <select className="input" value={filterNiche} onChange={e => { setFN(e.target.value); setPage(1) }}>
              {NICHES.map(n => <option key={n}>{n}</option>)}
            </select>
            <select className="input" value={filterPri} onChange={e => { setFP(e.target.value); setPage(1) }}>
              {PRIORITIES.map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
        )}

        {/* ── Bulk Bar ── */}
        {selected.length > 0 && (
          <div className="bulk-bar">
            <span>{selected.length} selected</span>
            <div className="bulk-actions">
              {['Contacted', 'Follow-up', 'Interested', 'Closed Won', 'Closed Lost'].map(s => (
                <button key={s} className="btn btn-secondary btn-sm" onClick={() => handleBulkStatus(s)}>{s}</button>
              ))}
              <button className="btn btn-ghost btn-sm" onClick={() => setSelected([])}>Clear</button>
            </div>
          </div>
        )}

        {/* ── Table (desktop) — no scroll, fixed layout ── */}
        <div className="table-outer">
          <div className="table-wrap">
            <table className="lead-table">
              {/* Column widths add up to 100% */}
              <colgroup>
                <col style={{ width: '36px'  }} />
                <col style={{ width: '20%'   }} />
                <col style={{ width: '10%'   }} />
                <col style={{ width: '12%'   }} />
                <col style={{ width: '8%'    }} />
                <col style={{ width: '20%'   }} />
                <col style={{ width: '11%'   }} />
                <col style={{ width: '130px' }} />
              </colgroup>
              <thead>
                <tr>
                  <th><input type="checkbox" checked={allChecked} onChange={selectAll} /></th>
                  <th className="sortable" onClick={() => doSort('businessName')}>Business <SortIcon col="businessName" /></th>
                  <th className="sortable" onClick={() => doSort('niche')}>Niche <SortIcon col="niche" /></th>
                  <th className="sortable" onClick={() => doSort('status')}>Status <SortIcon col="status" /></th>
                  <th>Priority</th>
                  <th>Contact</th>
                  <th className="sortable" onClick={() => doSort('firstContactDate')}>Contacted <SortIcon col="firstContactDate" /></th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={8}>
                      <div className="empty-state">
                        <Search size={44} />
                        <h4>No leads found</h4>
                        <p>Try adjusting your search or filters</p>
                      </div>
                    </td>
                  </tr>
                ) : paginated.map(lead => (
                  <tr
                    key={lead.id}
                    className={selected.includes(lead.id) ? 'row-selected' : ''}
                    onClick={() => setActive(lead)}
                  >
                    <td onClick={e => { e.stopPropagation(); toggleSelect(lead.id) }}>
                      <input type="checkbox" checked={selected.includes(lead.id)} onChange={() => {}} />
                    </td>

                    <td>
                      <div className="lead-name-cell">
                        <strong>{lead.businessName}</strong>
                        <span>{lead.ownerName || '—'}</span>
                      </div>
                    </td>

                    <td>
                      <span className={`badge badge-${lead.niche?.replace(/\s+/g, '-')}`}>{lead.niche}</span>
                    </td>

                    <td>
                      <span className={`badge badge-${lead.status?.replace(/\s+/g, '-')}`}>{lead.status}</span>
                    </td>

                    <td>
                      <span className={`badge badge-${lead.priority}`}>{lead.priority}</span>
                    </td>

                    <td>
                      <div className="contact-cell">
                        {lead.email ? (
                          <a href={`mailto:${lead.email}`} onClick={e => e.stopPropagation()} className="contact-link">
                            <Mail size={11} style={{ flexShrink: 0 }} />
                            <span>{lead.email}</span>
                          </a>
                        ) : null}
                        {lead.phone ? (
                          <a href={`tel:+${lead.phone}`} onClick={e => e.stopPropagation()} className="contact-link contact-phone">
                            <Phone size={11} style={{ flexShrink: 0 }} />
                            <span>{lead.phone}</span>
                          </a>
                        ) : null}
                        {!lead.email && !lead.phone && <span style={{ color: 'var(--text-dim)', fontSize: 13 }}>—</span>}
                      </div>
                    </td>

                    <td className="text-muted-sm">
                      {lead.firstContactDate || '—'}
                    </td>

                    <td>
                      <div className="row-actions" onClick={e => e.stopPropagation()}>
                        <button className="icon-btn" title="View / Edit" onClick={() => setActive(lead)}>
                          <Edit3 size={14} />
                        </button>
                        {lead.website && (
                          <a href={lead.website} target="_blank" rel="noreferrer" className="icon-btn" title="Website">
                            <ExternalLink size={14} />
                          </a>
                        )}
                        <button className="icon-btn icon-btn-danger" title="Delete" onClick={() => setConfirmId(lead.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Mobile Cards ── */}
        <div className="leads-cards">
          {paginated.length === 0 ? (
            <div className="empty-state">
              <Search size={44} />
              <h4>No leads found</h4>
              <p>Try adjusting your search or filters</p>
            </div>
          ) : paginated.map(lead => (
            <div key={lead.id} className="lead-card" onClick={() => setActive(lead)}>
              <div className="lead-card-top">
                <div className="lead-card-avatar">{lead.businessName.charAt(0).toUpperCase()}</div>
                <div className="lead-card-info">
                  <strong>{lead.businessName}</strong>
                  <span>{lead.ownerName || '—'}</span>
                </div>
                <span className={`badge badge-${lead.status?.replace(/\s+/g, '-')}`}>{lead.status}</span>
              </div>
              <div className="lead-card-meta">
                <span className={`badge badge-${lead.niche?.replace(/\s+/g, '-')}`}>{lead.niche}</span>
                <span className={`badge badge-${lead.priority}`}>{lead.priority}</span>
                {lead.firstContactDate && <span className="lead-card-date">{lead.firstContactDate}</span>}
              </div>
              {(lead.email || lead.phone) && (
                <div className="lead-card-contact">
                  {lead.email && (
                    <a href={`mailto:${lead.email}`} onClick={e => e.stopPropagation()} className="contact-link">
                      <Mail size={11} style={{ flexShrink: 0 }} /><span>{lead.email}</span>
                    </a>
                  )}
                  {lead.phone && (
                    <a href={`tel:+${lead.phone}`} onClick={e => e.stopPropagation()} className="contact-link contact-phone">
                      <Phone size={11} style={{ flexShrink: 0 }} /><span>{lead.phone}</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* ── Pagination ── */}
        {totalPages > 1 && (
          <div className="pagination">
            <span>Page {page} of {totalPages}</span>
            <button className="page-btn" onClick={() => setPage(1)} disabled={page === 1}>«</button>
            <button className="page-btn" onClick={() => setPage(p => p - 1)} disabled={page === 1}>‹</button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let p
              if (totalPages <= 5)             p = i + 1
              else if (page <= 3)              p = i + 1
              else if (page >= totalPages - 2) p = totalPages - 4 + i
              else                             p = page - 2 + i
              return (
                <button key={p} className={`page-btn ${page === p ? 'active' : ''}`} onClick={() => setPage(p)}>
                  {p}
                </button>
              )
            })}
            <button className="page-btn" onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>›</button>
            <button className="page-btn" onClick={() => setPage(totalPages)} disabled={page === totalPages}>»</button>
          </div>
        )}
      </div>

      {activeLead && (
        <LeadModal
          lead={leads.find(l => l.id === activeLead.id) || activeLead}
          onClose={() => setActive(null)}
          onUpdate={(id, data) => { updateLead(id, data); toast('Lead updated', 'success') }}
          onDelete={handleDelete}
          onActivity={addActivity}
          toast={toast}
        />
      )}

      {showAdd && (
        <AddLeadModal
          onClose={() => setShowAdd(false)}
          onSave={data => { addLead(data); setShowAdd(false); toast('Lead added', 'success') }}
        />
      )}

      {confirmId && (
        <div className="overlay overlay-center" onClick={e => e.target === e.currentTarget && setConfirmId(null)}>
          <div className="confirm-box">
            <h3>Delete this lead?</h3>
            <p>
              <strong style={{ color: 'var(--text)' }}>
                {leads.find(l => l.id === confirmId)?.businessName}
              </strong>{' '}
              will be permanently removed along with all activity history. This cannot be undone.
            </p>
            <div className="confirm-actions">
              <button className="btn btn-ghost btn-sm" onClick={() => setConfirmId(null)}>Cancel</button>
              <button className="btn btn-danger btn-sm" onClick={() => handleDelete(confirmId)}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
