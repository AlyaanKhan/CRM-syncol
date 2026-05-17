import { useState } from 'react'
import { BookOpen, MapPin, Clock, CheckCircle, XCircle, Zap } from 'lucide-react'

const TABS = [
  { id: 'howto',   label: 'How to Use',      icon: BookOpen },
  { id: 'markets', label: 'Target Markets',  icon: MapPin   },
  { id: 'times',   label: 'Best Times',      icon: Clock    },
]

const WORKFLOW = [
  { n: '01', text: 'Add 50 new leads each day' },
  { n: '02', text: 'Fill in: Business Name, Niche, Location, Issue Found, Priority' },
  { n: '03', text: 'Set Status = Not Contacted' },
  { n: '04', text: 'After outreach → update Status + add contact dates' },
]

const STATUS_GUIDE = [
  { color: '#4ade80', label: 'Closed Won',     desc: 'Deal done!' },
  { color: '#34d399', label: 'Interested',     desc: 'Hot lead — follow up fast' },
  { color: '#f5c518', label: 'Follow-up',      desc: 'Action needed' },
  { color: '#60a5fa', label: 'Replied',        desc: 'They responded' },
  { color: '#a78bfa', label: 'Contacted',      desc: 'Email / message sent' },
  { color: '#fb923c', label: 'Not Contacted',  desc: 'New lead, not reached yet' },
  { color: '#f87171', label: 'Not Interested', desc: 'Move on' },
]

const LOCATION_TIERS = [
  { color: '#fb923c', label: 'Tier 1',  states: 'TX, FL, CA, NY, IL',      desc: 'Start here' },
  { color: '#f5c518', label: 'Tier 2',  states: 'GA, NC, AZ, WA, NJ, PA', desc: 'Easy wins' },
  { color: '#60a5fa', label: 'Tier 3',  states: 'OH, MI, IN, TN, MO, CO', desc: 'Hidden gold' },
  { color: '#4ade80', label: 'Canada',  states: 'ON, BC, AB, QC',          desc: 'Quality clients' },
]

const MISTAKES = [
  "Leaving 'Issue Found' empty",
  'Not updating Status after outreach',
  'Targeting too many states at once',
]

const TIERS = [
  {
    emoji: '🔥', label: 'Tier 1 — Start HERE', sub: 'Highest replies + money', color: '#fb923c',
    markets: [
      { name: 'Texas',      flag: '🇺🇸', why: 'Tons of local businesses + huge digital gap' },
      { name: 'Florida',    flag: '🇺🇸', why: 'Tourism + service biz + outdated web presence' },
      { name: 'California', flag: '🇺🇸', why: 'Biggest market + massive small biz count' },
      { name: 'New York',   flag: '🇺🇸', why: 'High budgets + restaurants, salons, clinics' },
      { name: 'Illinois',   flag: '🇺🇸', why: 'Chicago-driven demand + strong local economy' },
    ],
  },
  {
    emoji: '⚡', label: 'Tier 2 — Easy Wins', sub: 'Less competition, faster replies', color: '#f5c518',
    markets: [
      { name: 'Georgia',        flag: '🇺🇸', why: 'Growing market, businesses still upgrading online' },
      { name: 'North Carolina', flag: '🇺🇸', why: 'Less saturated inboxes, faster decision makers' },
      { name: 'Arizona',        flag: '🇺🇸', why: 'Boom in small biz + service industry' },
      { name: 'Washington',     flag: '🇺🇸', why: 'Tech-aware owners = easier sell on digital' },
      { name: 'New Jersey',     flag: '🇺🇸', why: 'Dense biz population near NYC corridor' },
      { name: 'Pennsylvania',   flag: '🇺🇸', why: 'Many traditional businesses ripe for upgrade' },
    ],
  },
  {
    emoji: '💰', label: 'Tier 3 — Hidden Gold', sub: 'Low competition, quick decisions', color: '#34d399',
    markets: [
      { name: 'Ohio',       flag: '🇺🇸', why: 'Old-school businesses, weak websites, fixable problems' },
      { name: 'Michigan',   flag: '🇺🇸', why: 'Strong service industry + low agency competition' },
      { name: 'Indiana',    flag: '🇺🇸', why: 'Fast yes/no decisions, less overthinking' },
      { name: 'Tennessee',  flag: '🇺🇸', why: 'Growing cities (Nashville) + traditional businesses' },
      { name: 'Missouri',   flag: '🇺🇸', why: 'Underserved market, high opportunity' },
      { name: 'Colorado',   flag: '🇺🇸', why: 'Health/wellness boom + outdoorsy service businesses' },
    ],
  },
  {
    emoji: '🇨🇦', label: 'Canada — Quality Clients', sub: "Higher budgets, don't spread thin", color: '#60a5fa',
    markets: [
      { name: 'Ontario',          flag: '🇨🇦', why: '#1 priority — fewer agencies, higher trust + budgets' },
      { name: 'British Columbia', flag: '🇨🇦', why: 'Tech-forward + service biz booming in Vancouver' },
      { name: 'Alberta',          flag: '🇨🇦', why: 'Oil money = high spend, traditional businesses upgrading' },
      { name: 'Quebec',           flag: '🇨🇦', why: 'Optional — French barrier may slow outreach' },
    ],
  },
]

const RECOMMENDED = ['Texas 🇺🇸', 'Florida 🇺🇸', 'Ontario 🇨🇦']

const BEST_TIMES = [
  {
    slot: '9:00 AM – 11:30 AM',
    label: 'Morning Window',
    tag: 'Best',
    desc: 'Business owners are settled in but not yet slammed with tasks. Ideal for cold emails and first-touch WhatsApp messages.',
    tip: 'Send before 11 AM for same-day replies',
  },
  {
    slot: '1:30 PM – 3:30 PM',
    label: 'Afternoon Window',
    tag: 'Good',
    desc: 'Post-lunch lull — owners are at their desk and less likely to be in appointments or out on jobs.',
    tip: 'Good for follow-ups on morning sends',
  },
]

const AVOID_TIMES = ['Before 8:30 AM', 'After 5:00 PM', 'Weekends', 'Monday mornings', 'Friday afternoons']

export default function GuidePage() {
  const [tab, setTab] = useState('howto')

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Guide</h2>
          <p>Workflow, target markets and best outreach times</p>
        </div>
      </div>

      <div className="page-body">
        {/* Tab bar */}
        <div className="guide-tabs">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`guide-tab ${tab === id ? 'guide-tab-active' : ''}`}
              onClick={() => setTab(id)}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>

        {/* ── HOW TO USE ── */}
        {tab === 'howto' && (
          <div className="guide-content">
            {/* Daily workflow */}
            <div className="guide-card">
              <div className="guide-card-title">📌 Daily Workflow</div>
              <div className="workflow-steps">
                {WORKFLOW.map(({ n, text }) => (
                  <div className="workflow-step" key={n}>
                    <span className="workflow-num">{n}</span>
                    <span className="workflow-text">{text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Status guide */}
            <div className="guide-card">
              <div className="guide-card-title">🎨 Status Color Guide</div>
              <div className="status-guide-list">
                {STATUS_GUIDE.map(({ color, label, desc }) => (
                  <div className="status-guide-item" key={label}>
                    <span className="status-guide-dot" style={{ background: color }} />
                    <strong>{label}</strong>
                    <span>{desc}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Location tiers */}
            <div className="guide-card">
              <div className="guide-card-title">📍 Location Tier Guide</div>
              <div className="location-tier-list">
                {LOCATION_TIERS.map(({ color, label, states, desc }) => (
                  <div className="location-tier-item" key={label}>
                    <span className="location-tier-dot" style={{ background: color }} />
                    <div className="location-tier-info">
                      <strong>{label}</strong>
                      <span>{states}</span>
                    </div>
                    <span className="location-tier-desc">{desc}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Mistakes */}
            <div className="guide-card guide-card-danger">
              <div className="guide-card-title">⚠️ Common Mistakes to Avoid</div>
              <div className="mistakes-list">
                {MISTAKES.map(m => (
                  <div className="mistake-item" key={m}>
                    <XCircle size={15} color="#f87171" />
                    <span>{m}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── TARGET MARKETS ── */}
        {tab === 'markets' && (
          <div className="guide-content">
            {/* Recommendation banner */}
            <div className="rec-banner">
              <div className="rec-banner-left">
                <Zap size={16} color="#09090e" />
                <div>
                  <strong>SyncSol Recommendation — Start ONLY with these 3</strong>
                  <p>Don't spread thin. Master these first, then expand.</p>
                </div>
              </div>
              <div className="rec-chips">
                {RECOMMENDED.map(r => (
                  <span className="rec-chip" key={r}>{r}</span>
                ))}
              </div>
            </div>

            {TIERS.map(({ emoji, label, sub, color, markets }) => (
              <div className="guide-card" key={label}>
                <div className="guide-card-title">
                  <span>{emoji}</span>
                  <span style={{ color }}>{label}</span>
                  <span className="tier-sub">{sub}</span>
                </div>
                <div className="market-list">
                  {markets.map(({ name, flag, why }) => (
                    <div className="market-item" key={name}>
                      <div className="market-name">
                        <span className="market-flag">{flag}</span>
                        <strong>{name}</strong>
                      </div>
                      <span className="market-why">{why}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── BEST TIMES ── */}
        {tab === 'times' && (
          <div className="guide-content">
            <div className="guide-card">
              <div className="guide-card-title">🕐 Outreach Windows — Local Business Time</div>
              <div className="time-slots">
                {BEST_TIMES.map(({ slot, label, tag, desc, tip }) => (
                  <div className={`time-slot ${tag === 'Best' ? 'time-slot-best' : ''}`} key={slot}>
                    <div className="time-slot-top">
                      <span className="time-slot-time">{slot}</span>
                      <span className={`time-slot-tag ${tag === 'Best' ? 'tag-best' : 'tag-good'}`}>{tag}</span>
                    </div>
                    <div className="time-slot-label">{label}</div>
                    <p className="time-slot-desc">{desc}</p>
                    <div className="time-slot-tip">
                      <CheckCircle size={12} />
                      {tip}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="guide-card guide-card-danger">
              <div className="guide-card-title">🚫 Avoid These Times</div>
              <div className="avoid-list">
                {AVOID_TIMES.map(t => (
                  <div className="avoid-item" key={t}>
                    <XCircle size={14} color="#f87171" />
                    <span>{t}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
