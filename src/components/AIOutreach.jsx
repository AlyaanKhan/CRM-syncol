import { useState, useRef } from 'react'
import { Sparkles, Copy, CheckCheck, Trash2, MessageSquareReply } from 'lucide-react'

const TYPES    = ['Cold Email', 'Follow-up Email', 'WhatsApp Message']
const TONES    = ['Professional', 'Friendly', 'Direct & Concise']
const SERVICES = ['Website Redesign', 'AI Chatbot', 'Full Digital Package', 'SEO & Visibility', 'Lead Generation System']

function useStreamer(settings, toast) {
  const [output, setOutput]   = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied]   = useState(false)
  const abortRef              = useRef(null)

  const run = async (prompt, systemMsg, maxTokens = 500) => {
    const apiKey = settings.groqApiKey || import.meta.env.VITE_GROQ_API_KEY
    if (!apiKey) { toast('Set your Groq API key in .env.local', 'error'); return }
    setLoading(true); setOutput('')
    let result = ''
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [{ role: 'system', content: systemMsg }, { role: 'user', content: prompt }],
          stream: true, max_tokens: maxTokens, temperature: 0.75,
        }),
        signal: (abortRef.current = new AbortController()).signal,
      })
      if (!res.ok) { const e = await res.json(); throw new Error(e.error?.message || 'API error') }
      const reader  = res.body.getReader()
      const decoder = new TextDecoder()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        for (const line of decoder.decode(value).split('\n')) {
          const t = line.replace(/^data: /, '').trim()
          if (!t || t === '[DONE]') continue
          try { const delta = JSON.parse(t).choices?.[0]?.delta?.content || ''; result += delta; setOutput(result) }
          catch { /* skip */ }
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') { toast(err.message || 'Failed to generate', 'error'); setOutput('') }
    } finally { setLoading(false) }
    return result
  }

  const copy = (text) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const stop = () => abortRef.current?.abort()

  return { output, setOutput, loading, copied, run, copy, stop }
}

export default function AIOutreach({ leads, settings, toast }) {
  const [activeTab, setActiveTab] = useState('generate')

  /* ── Generate tab state ── */
  const [selectedId, setSelectedId] = useState('')
  const [type, setType]             = useState('Cold Email')
  const [tone, setTone]             = useState('Professional')
  const [service, setService]       = useState('Website Redesign')
  const [search, setSearch]         = useState('')
  const [history, setHistory]       = useState([])
  const gen = useStreamer(settings, toast)

  /* ── Reply Analyzer tab state ── */
  const [replyId, setReplyId]         = useState('')
  const [replySearch, setReplySearch] = useState('')
  const [replyText, setReplyText]     = useState('')
  const reply = useStreamer(settings, toast)

  const lead      = leads.find(l => l.id === selectedId)
  const replyLead = leads.find(l => l.id === replyId)

  const filterLeads = (q) => leads.filter(l =>
    l.businessName.toLowerCase().includes(q.toLowerCase()) ||
    l.niche.toLowerCase().includes(q.toLowerCase())
  )

  /* ── Generate prompt ── */
  const buildPrompt = () => {
    const l = lead
    const details = [
      `Business: ${l.businessName}`,
      l.ownerName         ? `Owner: ${l.ownerName}` : null,
      `Industry: ${l.niche}`,
      l.issueFound        ? `Known issue: ${l.issueFound}` : null,
      l.notes             ? `Notes: ${l.notes}` : null,
      l.status !== 'Not Contacted' ? `Previous contact: ${l.status}` : null,
      l.firstContactDate  ? `First contacted: ${l.firstContactDate}` : null,
    ].filter(Boolean).join('\n')

    const from = 'SyncSol — a digital agency specializing in website redesigns, AI chatbots, and digital marketing for local businesses'

    if (type === 'Cold Email')
      return `Write a ${tone.toLowerCase()} cold outreach email from ${from}.\n\nProspect:\n${details}\n\nService to pitch: ${service}\n\nRules:\n- Include subject line\n- Personalized to their business and niche\n- Mention their specific issue if known\n- Clear value proposition\n- Soft CTA (15-min call or reply)\n- Under 200 words\n- No "I hope this finds you well" or generic openers`

    if (type === 'Follow-up Email')
      return `Write a ${tone.toLowerCase()} follow-up email from ${from}.\n\nProspect:\n${details}\n\nThis is a follow-up. Be brief, reference prior outreach, give one compelling reason to respond. Under 120 words. Include subject line.`

    return `Write a ${tone.toLowerCase()} WhatsApp message from ${from} to ${l.businessName}${l.ownerName ? ` (${l.ownerName})` : ''}.\n\nDetails:\n${details}\n\nService: ${service}\n\nRules:\n- Conversational tone\n- Under 80 words\n- End with a simple question\n- No asterisks or markdown formatting`
  }

  const generate = async () => {
    if (!lead) { toast('Select a lead first', 'error'); return }
    const result = await gen.run(
      buildPrompt(),
      'You are an expert sales copywriter for a digital agency. Write concise, personalized outreach that gets replies. No placeholder text — use the actual info provided.'
    )
    if (result) {
      setHistory(prev => [{
        id: Date.now(), leadName: lead.businessName, type, text: result,
        date: new Date().toISOString()
      }, ...prev.slice(0, 9)])
    }
  }

  /* ── Reply Analyzer prompt ── */
  const buildReplyPrompt = () => {
    const l = replyLead
    return `You are an expert sales consultant for SyncSol, a digital agency that offers website redesigns, AI chatbots, and digital marketing for local businesses.

A prospect replied to our cold outreach:

Business: ${l.businessName} (${l.niche}${l.location ? `, ${l.location}` : ''})
${l.ownerName ? `Owner: ${l.ownerName}` : ''}
${l.issueFound ? `Issue we pitched: ${l.issueFound}` : ''}

Their reply:
"${replyText.trim()}"

Write a response (under 100 words) that:
- Directly addresses what they said — no generic openers
- If objection (too busy, too expensive, already have someone, not interested): neutralize with one sharp, specific counter
- If positive or curious: acknowledge and suggest a quick 15-min call
- If no reply context: write a short bump message
- End with one low-friction question or CTA
- No asterisks, no markdown, no fluff`
  }

  const analyzeReply = async () => {
    if (!replyLead) { toast('Select the lead first', 'error'); return }
    if (!replyText.trim()) { toast('Paste their reply first', 'error'); return }
    await reply.run(
      buildReplyPrompt(),
      'You are an expert sales copywriter. Write punchy, direct replies that move deals forward. Never use filler phrases.',
      300
    )
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h2>AI Outreach</h2>
          <p>Generate personalized messages and handle replies with Groq AI</p>
        </div>
      </div>

      <div className="page-body">
        {/* Tab bar */}
        <div className="ai-tabs">
          <button
            className={`ai-tab ${activeTab === 'generate' ? 'ai-tab-active' : ''}`}
            onClick={() => setActiveTab('generate')}
          >
            <Sparkles size={14} /> Generate Outreach
          </button>
          <button
            className={`ai-tab ${activeTab === 'reply' ? 'ai-tab-active' : ''}`}
            onClick={() => setActiveTab('reply')}
          >
            <MessageSquareReply size={14} /> Reply Analyzer
          </button>
        </div>

        {/* ── GENERATE OUTREACH ── */}
        {activeTab === 'generate' && (
          <div className="ai-layout">
            {/* Config */}
            <div className="ai-card">
              <div className="ai-card-title"><Sparkles size={15} /> Configure</div>
              <div className="ai-form">
                <div className="input-group">
                  <label className="input-label">Search & Select Lead</label>
                  <input className="input" placeholder="Type to filter..." value={search} onChange={e => setSearch(e.target.value)} style={{ marginBottom: 8 }} />
                  <select className="input" value={selectedId} onChange={e => setSelectedId(e.target.value)}>
                    <option value="">— Choose a lead —</option>
                    {filterLeads(search).map(l => (
                      <option key={l.id} value={l.id}>{l.businessName} ({l.niche})</option>
                    ))}
                  </select>
                </div>

                {lead && (
                  <div className="lead-preview">
                    <span className="lead-preview-name">{lead.businessName}</span>
                    {lead.ownerName && <span className="lead-preview-detail">{lead.ownerName}</span>}
                    {lead.email && <span className="lead-preview-detail">{lead.email}</span>}
                    {lead.issueFound && <span className="lead-preview-issue">Issue: {lead.issueFound}</span>}
                    <div style={{ marginTop: 4 }}>
                      <span className={`badge badge-${lead.status.replace(/\s+/g, '-')}`}>{lead.status}</span>
                    </div>
                  </div>
                )}

                <div className="input-group">
                  <label className="input-label">Outreach Type</label>
                  <select className="input" value={type} onChange={e => setType(e.target.value)}>
                    {TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>

                <div className="input-group">
                  <label className="input-label">Tone</label>
                  <select className="input" value={tone} onChange={e => setTone(e.target.value)}>
                    {TONES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>

                <div className="input-group">
                  <label className="input-label">Service to Pitch</label>
                  <select className="input" value={service} onChange={e => setService(e.target.value)}>
                    {SERVICES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>

                <button className="btn btn-primary" onClick={generate} disabled={gen.loading || !selectedId} style={{ width: '100%', justifyContent: 'center' }}>
                  {gen.loading
                    ? <><span className="spin-anim" style={{ width: 15, height: 15, border: '2px solid #09090e', borderTopColor: 'transparent', borderRadius: '50%' }} /> Generating…</>
                    : <><Sparkles size={14} /> Generate</>}
                </button>
                {gen.loading && (
                  <button className="btn btn-ghost btn-sm" style={{ justifyContent: 'center' }} onClick={gen.stop}>Stop</button>
                )}
              </div>
            </div>

            {/* Output */}
            <div className="ai-output-wrap">
              <div className="ai-card">
                <div className="ai-card-title"><Sparkles size={15} /> Output</div>
                <div className={`ai-output-box ${!gen.output && !gen.loading ? 'ai-empty' : ''}`}>
                  {!gen.output && !gen.loading ? (
                    <><Sparkles size={40} /><p>Select a lead, configure options, and hit Generate.</p></>
                  ) : (
                    <>{gen.output}{gen.loading && <span className="ai-cursor" />}</>
                  )}
                </div>
                {gen.output && (
                  <div className="ai-output-actions" style={{ marginTop: 14 }}>
                    <button className="btn btn-primary btn-sm" onClick={() => { gen.copy(gen.output); toast('Copied to clipboard', 'success') }}>
                      {gen.copied ? <><CheckCheck size={13} /> Copied!</> : <><Copy size={13} /> Copy</>}
                    </button>
                    <button className="btn btn-ghost btn-sm" onClick={() => gen.setOutput('')}>
                      <Trash2 size={13} /> Clear
                    </button>
                  </div>
                )}
              </div>

              {history.length > 0 && (
                <div className="ai-card">
                  <div className="ai-history-wrap">
                    <div className="ai-history-title">Recent Drafts</div>
                    {history.map(h => (
                      <div className="ai-history-item" key={h.id} onClick={() => gen.setOutput(h.text)}>
                        <strong>{h.leadName} · {h.type}</strong>
                        <p>{h.text}</p>
                        <time>{new Date(h.date).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</time>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── REPLY ANALYZER ── */}
        {activeTab === 'reply' && (
          <div className="ai-layout">
            {/* Config */}
            <div className="ai-card">
              <div className="ai-card-title"><MessageSquareReply size={15} /> Analyze Reply</div>
              <div className="ai-form">
                <div className="input-group">
                  <label className="input-label">Search & Select Lead</label>
                  <input className="input" placeholder="Type to filter..." value={replySearch} onChange={e => setReplySearch(e.target.value)} style={{ marginBottom: 8 }} />
                  <select className="input" value={replyId} onChange={e => setReplyId(e.target.value)}>
                    <option value="">— Choose a lead —</option>
                    {filterLeads(replySearch).map(l => (
                      <option key={l.id} value={l.id}>{l.businessName} ({l.niche})</option>
                    ))}
                  </select>
                </div>

                {replyLead && (
                  <div className="lead-preview">
                    <span className="lead-preview-name">{replyLead.businessName}</span>
                    {replyLead.ownerName && <span className="lead-preview-detail">{replyLead.ownerName}</span>}
                    {replyLead.issueFound && <span className="lead-preview-issue">Pitched: {replyLead.issueFound}</span>}
                    <div style={{ marginTop: 4 }}>
                      <span className={`badge badge-${replyLead.status.replace(/\s+/g, '-')}`}>{replyLead.status}</span>
                    </div>
                  </div>
                )}

                <div className="input-group">
                  <label className="input-label">Their Reply</label>
                  <textarea
                    className="input"
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    placeholder="Paste exactly what they replied here…"
                    style={{ minHeight: 120 }}
                  />
                </div>

                <button className="btn btn-primary" onClick={analyzeReply} disabled={reply.loading || !replyId || !replyText.trim()} style={{ width: '100%', justifyContent: 'center' }}>
                  {reply.loading
                    ? <><span className="spin-anim" style={{ width: 15, height: 15, border: '2px solid #09090e', borderTopColor: 'transparent', borderRadius: '50%' }} /> Analyzing…</>
                    : <><MessageSquareReply size={14} /> Generate Response</>}
                </button>
                {reply.loading && (
                  <button className="btn btn-ghost btn-sm" style={{ justifyContent: 'center' }} onClick={reply.stop}>Stop</button>
                )}
              </div>
            </div>

            {/* Output */}
            <div className="ai-output-wrap">
              <div className="ai-card">
                <div className="ai-card-title"><MessageSquareReply size={15} /> Suggested Response</div>
                <div className={`ai-output-box ${!reply.output && !reply.loading ? 'ai-empty' : ''}`}>
                  {!reply.output && !reply.loading ? (
                    <><MessageSquareReply size={40} /><p>Select a lead, paste their reply, and hit Generate Response.</p></>
                  ) : (
                    <>{reply.output}{reply.loading && <span className="ai-cursor" />}</>
                  )}
                </div>
                {reply.output && (
                  <div className="ai-output-actions" style={{ marginTop: 14 }}>
                    <button className="btn btn-primary btn-sm" onClick={() => { reply.copy(reply.output); toast('Copied to clipboard', 'success') }}>
                      {reply.copied ? <><CheckCheck size={13} /> Copied!</> : <><Copy size={13} /> Copy</>}
                    </button>
                    <button className="btn btn-ghost btn-sm" onClick={() => reply.setOutput('')}>
                      <Trash2 size={13} /> Clear
                    </button>
                  </div>
                )}
              </div>

              {/* Tip card */}
              <div className="ai-card" style={{ borderColor: 'rgba(245,197,24,0.2)', background: 'rgba(245,197,24,0.03)' }}>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.7 }}>
                  <strong style={{ color: 'var(--yellow)', display: 'block', marginBottom: 8 }}>💡 How to use</strong>
                  Select the lead you contacted, paste their exact reply into the box, and hit Generate. The AI reads their tone and intent — objection, curiosity, or interest — and writes the perfect follow-up response under 100 words.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
