import { INITIAL_LEADS } from '../data/initialLeads'

const KEY = 'syncsol_crm_leads'
const SETTINGS_KEY = 'syncsol_crm_settings'

export function getLeads() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) {
      localStorage.setItem(KEY, JSON.stringify(INITIAL_LEADS))
      return INITIAL_LEADS
    }
    return JSON.parse(raw)
  } catch {
    return INITIAL_LEADS
  }
}

export function saveLeads(leads) {
  localStorage.setItem(KEY, JSON.stringify(leads))
}

export function getSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    return raw ? JSON.parse(raw) : { groqApiKey: '' }
  } catch {
    return { groqApiKey: '' }
  }
}

export function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

export function clearAllData() {
  localStorage.removeItem(KEY)
}

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}
