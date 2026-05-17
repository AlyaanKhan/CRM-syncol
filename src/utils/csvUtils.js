export function exportToCSV(leads) {
  const headers = ['Business Name','Owner Name','Niche','Location','Website','Email','Phone','Issue Found','Priority','Status','First Contact Date','Last Follow-up','Notes']
  const rows = leads.map(l => [
    l.businessName, l.ownerName, l.niche, l.location,
    l.website, l.email, l.phone, l.issueFound,
    l.priority, l.status, l.firstContactDate, l.lastFollowup, l.notes
  ].map(v => `"${(v || '').replace(/"/g, '""')}"`).join(','))

  const csv = [headers.join(','), ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `SyncSol_Leads_${new Date().toISOString().slice(0,10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export function parseCSV(text) {
  const lines = text.trim().split('\n')
  if (lines.length < 2) return []
  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, '').toLowerCase().replace(/\s+/g, ''))
  return lines.slice(1).map((line, i) => {
    const vals = parseCSVLine(line)
    const get = (...keys) => {
      for (const k of keys) {
        const idx = headers.findIndex(h => h.includes(k))
        if (idx !== -1) return (vals[idx] || '').trim()
      }
      return ''
    }
    return {
      id: Date.now().toString(36) + i,
      businessName: get('business', 'name'),
      ownerName: get('owner'),
      niche: get('niche'),
      location: get('location'),
      website: get('website'),
      email: get('email'),
      phone: get('phone', 'whatsapp'),
      issueFound: get('issue'),
      priority: get('priority') || 'High',
      status: get('status') || 'Not Contacted',
      firstContactDate: get('first'),
      lastFollowup: get('follow'),
      notes: get('notes'),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      activityLog: [],
    }
  }).filter(l => l.businessName)
}

function parseCSVLine(line) {
  const result = []
  let cur = '', inQ = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') { inQ = !inQ }
    else if (ch === ',' && !inQ) { result.push(cur); cur = '' }
    else { cur += ch }
  }
  result.push(cur)
  return result
}
