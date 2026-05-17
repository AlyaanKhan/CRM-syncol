import { useState } from 'react'
import { X } from 'lucide-react'

const BLANK = {
  businessName: '', ownerName: '', niche: 'Plumbing', location: '',
  website: '', email: '', phone: '', issueFound: '',
  priority: 'High', status: 'Not Contacted', firstContactDate: '', notes: ''
}

export default function AddLeadModal({ onClose, onSave }) {
  const [form, setForm]               = useState(BLANK)
  const [customNiche, setCustomNiche] = useState('')
  const [errors, setErrors]           = useState({})

  const set = (k, v) => {
    setForm(prev => ({ ...prev, [k]: v }))
    if (errors[k]) setErrors(prev => ({ ...prev, [k]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.businessName.trim()) e.businessName = 'Business name is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = () => {
    if (validate()) {
      const finalForm = form.niche === 'Other' && customNiche.trim()
        ? { ...form, niche: customNiche.trim() }
        : form
      onSave(finalForm)
    }
  }

  return (
    <div className="overlay overlay-center" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">

        <div className="modal-header">
          <h3>Add New Lead</h3>
          <button className="icon-btn" onClick={onClose}><X size={15} /></button>
        </div>

        <div className="modal-body">

          <div className="form-row">
            <div className="input-group">
              <label className="input-label">Business Name *</label>
              <input
                className="input"
                value={form.businessName}
                onChange={e => set('businessName', e.target.value)}
                placeholder="Texas City Dental"
                style={errors.businessName ? { borderColor: '#f87171' } : {}}
              />
              {errors.businessName && (
                <span style={{ fontSize: 12, color: '#f87171', marginTop: 2 }}>{errors.businessName}</span>
              )}
            </div>
            <div className="input-group">
              <label className="input-label">Owner Name</label>
              <input
                className="input"
                value={form.ownerName}
                onChange={e => set('ownerName', e.target.value)}
                placeholder="Dr. John Smith"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="input-group">
              <label className="input-label">Niche</label>
              <select className="input" value={form.niche} onChange={e => set('niche', e.target.value)}>
                {['Dentist', 'Real Estate', 'Plumbing', 'Towing', 'Other'].map(n => (
                  <option key={n}>{n}</option>
                ))}
              </select>
              {form.niche === 'Other' && (
                <input
                  className="input"
                  style={{ marginTop: 8 }}
                  value={customNiche}
                  onChange={e => setCustomNiche(e.target.value)}
                  placeholder="e.g. Salon, Gym, Restaurant..."
                  autoFocus
                />
              )}
            </div>
            <div className="input-group">
              <label className="input-label">Location</label>
              <input
                className="input"
                value={form.location}
                onChange={e => set('location', e.target.value)}
                placeholder="e.g. Texas, Florida..."
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Website</label>
            <input
              className="input"
              value={form.website}
              onChange={e => set('website', e.target.value)}
              placeholder="https://example.com"
            />
          </div>

          <div className="form-row">
            <div className="input-group">
              <label className="input-label">Email</label>
              <input
                className="input"
                type="email"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                placeholder="owner@business.com"
              />
            </div>
            <div className="input-group">
              <label className="input-label">Phone / WhatsApp</label>
              <input
                className="input"
                value={form.phone}
                onChange={e => set('phone', e.target.value)}
                placeholder="17135001234"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Issue Found</label>
            <input
              className="input"
              value={form.issueFound}
              onChange={e => set('issueFound', e.target.value)}
              placeholder="No chatbot, outdated website, broken link..."
            />
          </div>

          <div className="form-row">
            <div className="input-group">
              <label className="input-label">Priority</label>
              <select className="input" value={form.priority} onChange={e => set('priority', e.target.value)}>
                {['High', 'Medium', 'Low'].map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Status</label>
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                {['Not Contacted', 'Contacted', 'Follow-up', 'Interested', 'Closed Won', 'Closed Lost'].map(s => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">First Contact Date</label>
            <input
              className="input"
              type="date"
              value={form.firstContactDate}
              onChange={e => set('firstContactDate', e.target.value)}
              style={{ maxWidth: 220 }}
            />
          </div>

          <div className="input-group">
            <label className="input-label">Notes</label>
            <textarea
              className="input"
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
              placeholder="Any additional notes about this lead..."
              style={{ minHeight: 80 }}
            />
          </div>

        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost btn-sm" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary btn-sm" onClick={handleSave}>Save Lead</button>
        </div>

      </div>
    </div>
  )
}
