import { useState, useRef } from 'react'
import { Key, Database, AlertTriangle, Eye, EyeOff, CheckCircle, XCircle, Upload, Download } from 'lucide-react'
import { exportToCSV, parseCSV } from '../utils/csvUtils'
import { clearAllData } from '../utils/storage'
import { INITIAL_LEADS } from '../data/initialLeads'

export default function Settings({ settings, onSave, leads, replaceAll, toast }) {
  const [apiKey, setApiKey]         = useState(settings.groqApiKey || import.meta.env.VITE_GROQ_API_KEY || '')
  const [showKey, setShowKey]       = useState(false)
  const [testing, setTesting]       = useState(false)
  const [connStatus, setConn]       = useState(null)
  const [showClear, setShowClear]   = useState(false)
  const fileRef                     = useRef()

  const saveKey = () => onSave({ ...settings, groqApiKey: apiKey })

  const testConnection = async () => {
    if (!apiKey.trim()) { toast('Enter an API key first', 'error'); return }
    setTesting(true); setConn(null)
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({ model: 'llama-3.3-70b-versatile', messages: [{ role: 'user', content: 'Hi' }], max_tokens: 5 })
      })
      setConn(res.ok ? 'ok' : 'err')
      toast(res.ok ? 'Groq connected successfully!' : 'Invalid API key', res.ok ? 'success' : 'error')
    } catch {
      setConn('err'); toast('Connection failed', 'error')
    } finally {
      setTesting(false)
    }
  }

  const handleImport = (e) => {
    const file = e.target.files[0]; if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const parsed = parseCSV(ev.target.result)
        if (!parsed.length) { toast('No valid leads found in CSV', 'error'); return }
        replaceAll(parsed); toast(`Imported ${parsed.length} leads`, 'success')
      } catch { toast('Failed to parse CSV', 'error') }
    }
    reader.readAsText(file); e.target.value = ''
  }

  const handleReset = () => {
    clearAllData(); replaceAll(INITIAL_LEADS); setShowClear(false)
    toast('Data reset to initial 100 leads', 'success')
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Settings</h2>
          <p>Configure AI integration and manage your data</p>
        </div>
      </div>

      <div className="page-body">
        <div className="settings-layout">
          {/* Groq API */}
          <div className="settings-card">
            <div className="settings-card-title"><Key size={15} /> Groq API Key</div>
            <div className="settings-card-desc">Required for AI Outreach. Get your free key at console.groq.com</div>
            <div className="settings-form">
              <div className="input-group">
                <label className="input-label">API Key</label>
                <div className="key-wrap">
                  <input
                    className="input"
                    type={showKey ? 'text' : 'password'}
                    value={apiKey}
                    onChange={e => setApiKey(e.target.value)}
                    placeholder="gsk_..."
                  />
                  <button className="key-toggle" onClick={() => setShowKey(p => !p)}>
                    {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {connStatus && (
                <div className={`conn-status ${connStatus}`}>
                  {connStatus === 'ok' ? <CheckCircle size={14} /> : <XCircle size={14} />}
                  {connStatus === 'ok' ? 'Connected to Groq successfully' : 'Connection failed — check your key'}
                </div>
              )}

              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-primary btn-sm" onClick={saveKey} style={{ flex: 1, justifyContent: 'center' }}>
                  Save Key
                </button>
                <button className="btn btn-ghost btn-sm" onClick={testConnection} disabled={testing} style={{ flex: 1, justifyContent: 'center' }}>
                  {testing ? 'Testing…' : 'Test Connection'}
                </button>
              </div>
            </div>
          </div>

          {/* Data Management */}
          <div className="settings-card">
            <div className="settings-card-title"><Database size={15} /> Data Management</div>
            <div className="settings-card-desc">Export for backup, import from CSV, or reset. Data is stored in your browser's localStorage.</div>
            <div className="data-actions">
              <div className="data-row">
                <div className="data-row-info">
                  <strong>Export Leads</strong>
                  <span>Download all {leads.length} leads as CSV</span>
                </div>
                <button className="btn btn-secondary btn-sm" onClick={() => { exportToCSV(leads); toast('CSV exported', 'success') }}>
                  <Download size={13} /> Export
                </button>
              </div>
              <div className="data-row">
                <div className="data-row-info">
                  <strong>Import CSV</strong>
                  <span>Replace all leads from a CSV file</span>
                </div>
                <button className="btn btn-secondary btn-sm" onClick={() => fileRef.current.click()}>
                  <Upload size={13} /> Import
                </button>
                <input ref={fileRef} type="file" accept=".csv" style={{ display: 'none' }} onChange={handleImport} />
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="settings-card danger-card">
            <div className="settings-card-title"><AlertTriangle size={15} /> Danger Zone</div>
            <div className="settings-card-desc">Reset all data back to the original 100 pre-loaded leads. All your changes, new leads, and activity logs will be permanently deleted.</div>
            <button className="btn btn-danger btn-sm" onClick={() => setShowClear(true)}>
              Reset All Data
            </button>
          </div>

          {/* About */}
          <div className="settings-card">
            <div className="settings-card-title" style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              About SyncSol CRM
            </div>
            <div className="settings-card-desc" style={{ marginBottom: 0 }}>
              Internal lead management tool built for SyncSol. Export your data regularly as a backup — localStorage can be cleared by the browser.
            </div>
            <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5, color: 'var(--text-dim)' }}>
              <span>Version 1.0.0</span>
              <span>{leads.length} leads in database</span>
              <span>AI model: llama-3.3-70b-versatile via Groq</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reset Confirm */}
      {showClear && (
        <div className="overlay overlay-center" onClick={e => e.target === e.currentTarget && setShowClear(false)}>
          <div className="confirm-box">
            <h3>Reset all data?</h3>
            <p>This will delete all your updates, new leads, and activity logs, restoring the original 100 pre-loaded leads. <strong style={{ color: 'var(--text)' }}>This cannot be undone.</strong></p>
            <div className="confirm-actions">
              <button className="btn btn-ghost btn-sm" onClick={() => setShowClear(false)}>Cancel</button>
              <button className="btn btn-danger btn-sm" onClick={handleReset}>Yes, Reset Everything</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
