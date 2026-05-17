import { useState, useCallback } from 'react'
import { useLeads } from './hooks/useLeads'
import { getSettings, saveSettings } from './utils/storage'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import LeadsPage from './components/LeadsPage'
import AIOutreach from './components/AIOutreach'
import GuidePage from './components/GuidePage'
import Toast from './components/Toast'
import { Menu, Zap } from 'lucide-react'

export default function App() {
  const [page, setPage]           = useState('dashboard')
  const [sidebarOpen, setSidebar] = useState(false)
  const [toasts, setToasts]       = useState([])
  const [settings, setSettings]   = useState(() => getSettings())
  const leadsHook                 = useLeads()

  const toast = useCallback((msg, type = 'info') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, msg, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3200)
  }, [])

  const navigate = (p) => { setPage(p); setSidebar(false) }

  const handleSettingsSave = (s) => {
    saveSettings(s); setSettings(s); toast('Settings saved', 'success')
  }

  return (
    <div className="crm-layout">
      {/* Mobile top bar */}
      <header className="topbar">
        <div className="topbar-logo">
          <div className="topbar-logo-icon"><Zap size={16} color="#09090e" /></div>
          <span>SyncSol <sub>CRM</sub></span>
        </div>
        <button className="hamburger" onClick={() => setSidebar(true)}><Menu size={18} /></button>
      </header>

      {/* Sidebar backdrop */}
      {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebar(false)} />}

      <Sidebar
        page={page}
        setPage={navigate}
        leads={leadsHook.leads}
        isOpen={sidebarOpen}
        onClose={() => setSidebar(false)}
      />

      <main className="main-content">
        {page === 'dashboard' && <Dashboard leads={leadsHook.leads} setPage={navigate} toast={toast} />}
        {page === 'leads'     && <LeadsPage {...leadsHook} toast={toast} />}
        {page === 'ai'        && <AIOutreach leads={leadsHook.leads} settings={settings} toast={toast} />}
        {page === 'guide'     && <GuidePage />}
      </main>

      <Toast toasts={toasts} />
    </div>
  )
}
