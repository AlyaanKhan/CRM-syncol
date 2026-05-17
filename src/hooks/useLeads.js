import { useState, useCallback } from 'react'
import { getLeads, saveLeads, generateId } from '../utils/storage'

export function useLeads() {
  const [leads, setLeads] = useState(() => getLeads())

  const persist = useCallback((fn) => {
    setLeads(prev => {
      const next = typeof fn === 'function' ? fn(prev) : fn
      saveLeads(next)
      return next
    })
  }, [])

  const addLead = useCallback((data) => {
    const lead = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      activityLog: [],
    }
    persist(prev => [lead, ...prev])
    return lead
  }, [persist])

  const updateLead = useCallback((id, data) => {
    persist(prev =>
      prev.map(l => l.id === id
        ? { ...l, ...data, updatedAt: new Date().toISOString() }
        : l
      )
    )
  }, [persist])

  const deleteLead = useCallback((id) => {
    persist(prev => prev.filter(l => l.id !== id))
  }, [persist])

  const addActivity = useCallback((id, action, note = '') => {
    const entry = { date: new Date().toISOString(), action, note }
    persist(prev =>
      prev.map(l => l.id === id
        ? { ...l, activityLog: [entry, ...(l.activityLog || [])], updatedAt: new Date().toISOString() }
        : l
      )
    )
  }, [persist])

  const bulkUpdateStatus = useCallback((ids, status) => {
    persist(prev =>
      prev.map(l => ids.includes(l.id)
        ? { ...l, status, updatedAt: new Date().toISOString() }
        : l
      )
    )
  }, [persist])

  const replaceAll = useCallback((newLeads) => {
    persist(() => newLeads)
  }, [persist])

  return { leads, addLead, updateLead, deleteLead, addActivity, bulkUpdateStatus, replaceAll }
}
