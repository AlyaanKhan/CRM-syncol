import { LayoutDashboard, Users, Sparkles, BookOpen, Zap, X } from 'lucide-react'

const NAV = [
  { id: 'dashboard', label: 'Dashboard',    icon: LayoutDashboard },
  { id: 'leads',     label: 'Leads',        icon: Users },
  { id: 'ai',        label: 'AI Outreach',  icon: Sparkles },
  { id: 'guide',     label: 'Guide',        icon: BookOpen },
]

export default function Sidebar({ page, setPage, leads, isOpen, onClose }) {
  const notContacted = leads.filter(l => l.status === 'Not Contacted').length
  const followUp     = leads.filter(l => l.status === 'Follow-up').length
  const leadsAlert   = notContacted + followUp

  return (
    <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Zap size={18} color="#09090e" />
        </div>
        <div className="sidebar-logo-text">
          <h1>SyncSol</h1>
          <span>CRM v1.0</span>
        </div>
        <button className="sidebar-close-btn" onClick={onClose}><X size={18} /></button>
      </div>

      <nav className="sidebar-nav">
        <span className="nav-section-label">Main</span>
        {NAV.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`nav-item ${page === id ? 'active' : ''}`}
            onClick={() => setPage(id)}
          >
            <Icon size={17} />
            {label}
            {id === 'leads' && leadsAlert > 0 && (
              <span className="nav-badge">{leadsAlert}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-footer-info">
          <strong>SyncSol CRM</strong><br />
          CEO Dashboard<br />
          <span style={{ marginTop: 2, display: 'block' }}>{leads.length} leads tracked</span>
        </div>
      </div>
    </aside>
  )
}
