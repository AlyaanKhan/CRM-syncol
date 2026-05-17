import { useMemo } from 'react'
import { Users, CheckCircle, Clock, TrendingUp, Plus, Download } from 'lucide-react'
import { exportToCSV } from '../utils/csvUtils'

const STATUS_CONFIG = [
  { key: 'Contacted',     color: '#f5c518', dot: '#f5c518' },
  { key: 'Not Contacted', color: '#4a4a68', dot: '#4a4a68' },
  { key: 'Follow-up',     color: '#fb923c', dot: '#fb923c' },
  { key: 'Interested',    color: '#34d399', dot: '#34d399' },
  { key: 'Closed Won',    color: '#4ade80', dot: '#4ade80' },
  { key: 'Closed Lost',   color: '#f87171', dot: '#f87171' },
]

const NICHE_COLORS = {
  Dentist: '#60a5fa',
  'Real Estate': '#a78bfa',
  Plumbing: '#22d3ee',
  Towing: '#fb923c',
}

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function Dashboard({ leads, setPage, toast }) {
  const stats = useMemo(() => ({
    total:     leads.length,
    contacted: leads.filter(l => l.status === 'Contacted').length,
    notYet:    leads.filter(l => l.status === 'Not Contacted').length,
    followUp:  leads.filter(l => l.status === 'Follow-up').length,
    won:       leads.filter(l => l.status === 'Closed Won').length,
  }), [leads])

  const nicheCounts = useMemo(() => {
    const map = {}
    leads.forEach(l => { map[l.niche] = (map[l.niche] || 0) + 1 })
    return Object.entries(map).sort((a, b) => b[1] - a[1])
  }, [leads])

  const statusCounts = useMemo(() => {
    const map = {}
    leads.forEach(l => { map[l.status] = (map[l.status] || 0) + 1 })
    return STATUS_CONFIG.map(s => ({ ...s, count: map[s.key] || 0 })).filter(s => s.count > 0)
  }, [leads])

  const maxNiche = nicheCounts[0]?.[1] || 1

  const recent = useMemo(() =>
    [...leads].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 6)
  , [leads])

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h2>{greeting()}, CEO</h2>
          <p>{today} &nbsp;·&nbsp; {stats.total} leads tracked</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-secondary btn-sm" onClick={() => exportToCSV(leads)}>
            <Download size={13} /> Export CSV
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => setPage('leads')}>
            <Plus size={13} /> Add Lead
          </button>
        </div>
      </div>

      <div className="page-body">
        {/* Stat Cards */}
        <div className="stats-grid">
          <div className="stat-card" style={{ '--accent': '#f5c518' }}>
            <div className="stat-card-accent" />
            <div className="stat-card-top">
              <div className="stat-icon"><Users size={20} /></div>
              <span className="stat-delta delta-gray">All niches</span>
            </div>
            <div className="stat-card-num">{stats.total}</div>
            <div className="stat-card-label">Total Leads</div>
          </div>

          <div className="stat-card" style={{ '--accent': '#f5c518' }}>
            <div className="stat-card-accent" />
            <div className="stat-card-top">
              <div className="stat-icon"><CheckCircle size={20} /></div>
              <span className="stat-delta delta-green">{stats.total ? Math.round(stats.contacted / stats.total * 100) : 0}%</span>
            </div>
            <div className="stat-card-num">{stats.contacted}</div>
            <div className="stat-card-label">Contacted</div>
          </div>

          <div className="stat-card" style={{ '--accent': '#4a4a68' }}>
            <div className="stat-card-accent" />
            <div className="stat-card-top">
              <div className="stat-icon" style={{ '--icon-bg': 'rgba(74,74,104,0.12)', '--icon-color': '#8080a0' }}>
                <Clock size={20} style={{ color: '#8080a0' }} />
              </div>
              <span className="stat-delta delta-gray">Pending</span>
            </div>
            <div className="stat-card-num">{stats.notYet}</div>
            <div className="stat-card-label">Not Contacted</div>
          </div>

          <div className="stat-card" style={{ '--accent': '#fb923c' }}>
            <div className="stat-card-accent" />
            <div className="stat-card-top">
              <div className="stat-icon" style={{ '--icon-bg': 'rgba(249,115,22,0.12)', '--icon-color': '#fb923c' }}>
                <TrendingUp size={20} style={{ color: '#fb923c' }} />
              </div>
              <span className="stat-delta delta-amber">{stats.won} won</span>
            </div>
            <div className="stat-card-num">{stats.followUp}</div>
            <div className="stat-card-label">Follow-up Queue</div>
          </div>
        </div>

        {/* Charts */}
        <div className="dashboard-grid">
          <div className="chart-card">
            <div className="chart-card-title">Leads by Niche</div>
            <div className="bar-chart">
              {nicheCounts.map(([niche, count]) => (
                <div className="bar-row" key={niche}>
                  <span className="bar-label">{niche}</span>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${(count / maxNiche) * 100}%`, background: NICHE_COLORS[niche] || '#f5c518' }} />
                  </div>
                  <span className="bar-count">{count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="chart-card">
            <div className="chart-card-title">Status Breakdown</div>
            <div className="status-pills">
              {statusCounts.map(s => (
                <div className="status-pill-row" key={s.key}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 130 }}>
                    <span className="status-dot" style={{ background: s.dot }} />
                    <span className="status-pill-label">{s.key}</span>
                  </div>
                  <div className="status-pill-bar-wrap">
                    <div className="status-pill-bar" style={{ width: `${(s.count / stats.total) * 100}%`, background: s.color }} />
                  </div>
                  <span className="status-pill-count">{s.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="chart-card recent-leads-card">
            <div className="chart-card-title">Recently Added</div>
            <div className="recent-list">
              {recent.map(lead => (
                <div className="recent-item" key={lead.id} onClick={() => setPage('leads')}>
                  <div className="recent-avatar">{lead.businessName.charAt(0).toUpperCase()}</div>
                  <div className="recent-info">
                    <strong>{lead.businessName}</strong>
                    <span>{lead.ownerName || 'Owner unknown'} &nbsp;·&nbsp; {lead.niche}</span>
                  </div>
                  <div className="recent-right">
                    <span className={`badge badge-${lead.status.replace(/\s+/g, '-')}`}>{lead.status}</span>
                    {lead.firstContactDate && (
                      <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>{lead.firstContactDate}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
