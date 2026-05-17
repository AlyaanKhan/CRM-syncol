import { useState } from 'react'
import { X, ExternalLink, Mail, Phone, Globe, Trash2, Sparkles, Plus } from 'lucide-react'

const STATUSES = ['Not Contacted', 'Contacted', 'Follow-up', 'Interested', 'Closed Won', 'Closed Lost']

const STATUS_COLORS = {
  'Not Contacted': '#4a4a68',
  'Contacted':     '#f5c518',
  'Follow-up':     '#fb923c',
  'Interested':    '#34d399',
  'Closed Won':    '#4ade80',
  'Closed Lost':   '#f87171',
}

export default function LeadModal({ lead, onClose, onUpdate, onDelete, onActivity, toast }) {
  const [status, setStatus]       = useState(lead.status)
  const [notes, setNotes]         = useState(lead.notes || '')
  const [followup, setFollowup]   = useState(lead.lastFollowup || '')
  const [newActivity, setNew]     = useState('')
  const [showConfirm, setConfirm] = useState(false)

  const handleStatus = (s) => {
    setStatus(s)
    onUpdate(lead.id, { status: s })
    onActivity(lead.id, `Status changed to "${s}"`)
  }

  const saveNotes = () => onUpdate(lead.id, { notes, lastFollowup: followup })

  const handleAddActivity = () => {
    if (!newActivity.trim()) return
    onActivity(lead.id, newActivity.trim())
    setNew('')
    toast('Activity logged', 'success')
  }

  const fmt = (iso) => {
    if (!iso) return '—'
    try { return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) }
    catch { return iso }
  }

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="lead-panel">
        {/* Header */}
        <div className="lead-panel-header">
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3>{lead.businessName}</h3>
            <div className="badge-row">
              <span className={`badge badge-${lead.niche?.replace(/\s+/g, '-')}`}>{lead.niche}</span>
              <span className={`badge badge-${lead.priority}`}>{lead.priority}</span>
              <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>{lead.location}</span>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={15} /></button>
        </div>

        {/* Body */}
        <div className="lead-panel-body">
          {/* Status Picker */}
          <div>
            <div className="section-label">Status</div>
            <div className="status-picker">
              {STATUSES.map(s => (
                <button
                  key={s}
                  className={`status-chip ${status === s ? 'chip-active' : ''}`}
                  style={status === s ? { borderColor: STATUS_COLORS[s], color: STATUS_COLORS[s], background: `${STATUS_COLORS[s]}14` } : {}}
                  onClick={() => handleStatus(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Contact Info */}
          <div>
            <div className="section-label">Contact Info</div>
            <div className="info-grid">
              <div className="info-item">
                <label>Owner</label>
                <span>{lead.ownerName || '—'}</span>
              </div>
              <div className="info-item">
                <label>Phone / WhatsApp</label>
                {lead.phone
                  ? <a href={`tel:+${lead.phone}`}><Phone size={12} /> {lead.phone}</a>
                  : <span>—</span>}
              </div>
              <div className="info-item">
                <label>Email</label>
                {lead.email
                  ? <a href={`mailto:${lead.email}`}><Mail size={12} /> {lead.email}</a>
                  : <span>—</span>}
              </div>
              <div className="info-item">
                <label>Website</label>
                {lead.website
                  ? <a href={lead.website} target="_blank" rel="noreferrer"><Globe size={12} /> Visit <ExternalLink size={10} /></a>
                  : <span>—</span>}
              </div>
              <div className="info-item">
                <label>First Contact</label>
                <span>{lead.firstContactDate || '—'}</span>
              </div>
              <div className="info-item">
                <label>Last Follow-up</label>
                <input
                  className="input"
                  value={followup}
                  onChange={e => setFollowup(e.target.value)}
                  onBlur={saveNotes}
                  placeholder="e.g. 2026-05-20"
                  style={{ padding: '6px 10px', fontSize: 13 }}
                />
              </div>
              {lead.issueFound && (
                <div className="info-item full">
                  <label>Issue Found</label>
                  <span>{lead.issueFound}</span>
                </div>
              )}
            </div>
          </div>

          {/* Notes */}
          <div>
            <div className="section-label">Notes</div>
            <textarea
              className="input"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              onBlur={saveNotes}
              placeholder="Add notes about this lead..."
              style={{ minHeight: 88 }}
            />
          </div>

          {/* Log Activity */}
          <div>
            <div className="section-label">Log Activity</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="input"
                value={newActivity}
                onChange={e => setNew(e.target.value)}
                placeholder="e.g. Called, left voicemail..."
                onKeyDown={e => e.key === 'Enter' && handleAddActivity()}
              />
              <button className="btn btn-secondary btn-sm" onClick={handleAddActivity} style={{ flexShrink: 0 }}>
                <Plus size={13} />
              </button>
            </div>
          </div>

          {/* Activity Log */}
          {lead.activityLog?.length > 0 && (
            <div>
              <div className="section-label">Activity Log</div>
              <div className="activity-log">
                {lead.activityLog.map((entry, i) => (
                  <div className="activity-item" key={i}>
                    <div className="activity-dot-col">
                      <div className="activity-dot" />
                      {i < lead.activityLog.length - 1 && <div className="activity-line" />}
                    </div>
                    <div className="activity-content">
                      <strong>{entry.action}</strong>
                      {entry.note && <p>{entry.note}</p>}
                      <time>{fmt(entry.date)}</time>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="lead-panel-footer">
          <button
            className="btn btn-primary btn-sm"
            onClick={() => toast('Go to AI Outreach tab to draft a message for this lead', 'info')}
          >
            <Sparkles size={13} /> Draft Message
          </button>
          <button className="btn btn-danger btn-sm" style={{ marginLeft: 'auto' }} onClick={() => setConfirm(true)}>
            <Trash2 size={13} /> Delete
          </button>
        </div>

        {/* Confirm Delete */}
        {showConfirm && (
          <div className="overlay overlay-center" style={{ position: 'fixed' }} onClick={e => e.target === e.currentTarget && setConfirm(false)}>
            <div className="confirm-box">
              <h3>Delete lead?</h3>
              <p>This will permanently remove <strong style={{ color: 'var(--text)' }}>{lead.businessName}</strong> and all its activity history. This cannot be undone.</p>
              <div className="confirm-actions">
                <button className="btn btn-ghost btn-sm" onClick={() => setConfirm(false)}>Cancel</button>
                <button className="btn btn-danger btn-sm" onClick={() => { onDelete(lead.id); onClose() }}>Delete Lead</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
