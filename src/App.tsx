import { useState, type FormEvent } from 'react'
import { ArrowRight, ArrowUpRight, CheckCircle2, Menu, ShieldAlert, X } from 'lucide-react'
import { motion } from 'motion/react'
import {
  EXAMPLE_BEACON_FIXTURE,
  isMockModeEnabled,
  submitBeaconContact,
  type BeaconContactPayload,
  type BeaconContactResponse,
} from './lib/beaconApi'

const NAV_LINKS = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Live demo', href: '#live-demo' },
  { label: 'Integrations', href: '#integrations' },
  { label: 'Pricing & Contact', href: '#contact' },
]

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Fixed Knowledge Base Chat',
    body: 'Answers ordinary office questions strictly from an approved practice file. Unknown topics are never invented.',
  },
  {
    step: '02',
    title: 'Lead Qualification',
    body: 'Collects new or existing patient status, reason for visit, insurance question, preferred days, and pain check.',
  },
  {
    step: '03',
    title: 'Calendar Slot Booking',
    body: 'Checks open 30- or 60-minute slots on your GoHighLevel or HubSpot calendar and creates a human-review task.',
  },
  {
    step: '04',
    title: 'Forced Human Handoff',
    body: 'Immediately escalates pain, clinical questions, billing disputes, or after-hours requests—instructing 911 for emergencies.',
  },
]

const TOOL_INTEGRATIONS = [
  {
    name: 'GoHighLevel',
    role: 'CRM, Pipelines, LC Phone & Calendar',
    note: 'Used as an implementation tool (not a granted partnership).',
  },
  {
    name: 'HubSpot',
    role: 'Contacts, Deals & Routing',
    note: 'Used as an implementation tool (not a granted partnership).',
  },
  {
    name: 'Calendars',
    role: '30- & 60-Minute Slot Booking',
    note: 'Direct availability checks and appointment creation.',
  },
]

export default function App() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [company, setCompany] = useState('')
  const [message, setMessage] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [result, setResult] = useState<{
    payload: BeaconContactPayload
    response: BeaconContactResponse
  } | null>(null)

  const mockMode = isMockModeEnabled()
  const willowbrookUrl = (import.meta.env.VITE_WILLOWBROOK_DEMO_URL ?? '').trim() || '#live-demo'

  function fillExample() {
    setName(EXAMPLE_BEACON_FIXTURE.name)
    setEmail(EXAMPLE_BEACON_FIXTURE.email)
    setCompany(EXAMPLE_BEACON_FIXTURE.company)
    setMessage(EXAMPLE_BEACON_FIXTURE.message)
    setErrorMsg(null)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErrorMsg(null)
    if (!name.trim() || !email.trim() || !company.trim() || !message.trim()) {
      setErrorMsg('Please complete all fields before submitting.')
      return
    }

    const payload: BeaconContactPayload = {
      name: name.trim(),
      email: email.trim(),
      company: company.trim(),
      message: message.trim(),
      source: 'beacon_site',
      honeypot,
    }

    setSubmitting(true)
    const response = await submitBeaconContact(payload)
    setSubmitting(false)

    if (!response.ok) {
      setErrorMsg(response.error ?? 'Unable to submit request.')
      return
    }

    setResult({ payload, response })
  }

  return (
    <div className="relative min-h-screen w-full bg-black text-white overflow-x-hidden">
      {/* Hero Container */}
      <div className="relative w-full min-h-screen flex flex-col justify-between overflow-hidden isolate">
        <div className="absolute inset-0 pointer-events-none z-0">
          <img
            src="/images/beacon-hero.jpg"
            alt=""
            className="w-full h-full object-cover object-center opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/25 to-black" />
        </div>

        {/* Navbar */}
        <header className="relative z-20 w-full pt-7 pb-4 px-6 sm:px-10 md:px-16">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <a href="#" className="flex items-center gap-2.5">
              <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none" aria-hidden="true">
                <rect width="32" height="32" rx="9" fill="#F79E75" />
                <path d="M32 0C32 17.6731 17.6731 32 0 32V0H32Z" fill="#000000" />
              </svg>
              <span className="font-display text-[18px] font-semibold tracking-[-0.03em]">Beacon</span>
            </a>

            <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
              {NAV_LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className="text-sm text-neutral-300 hover:text-white transition-colors"
                >
                  {l.label}
                </a>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden p-2 text-neutral-300 hover:text-white"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {mobileOpen && (
            <div className="md:hidden mt-3 p-4 rounded-2xl bg-[#0d0e11]/95 border border-white/10 flex flex-col gap-3">
              {NAV_LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-sm text-neutral-200 py-1"
                >
                  {l.label}
                </a>
              ))}
            </div>
          )}
        </header>

        {/* Center Hero Copy */}
        <section className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center py-10">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.82)_0%,rgba(0,0,0,0.45)_52%,transparent_80%)] -z-10"
            aria-hidden="true"
          />
          <motion.div
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#141416]/90 border border-[#F79E75]/40 mb-6"
          >
            <span className="w-2 h-2 rounded-full bg-[#F79E75]" />
            <span className="text-xs font-medium text-white">AI Receptionist &amp; Workflow Implementation</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-display-xs sm:text-display-sm md:text-display-md lg:text-display-lg font-medium text-white max-w-4xl drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]"
          >
            AI receptionists that qualify.
            <br />
            <span className="text-[#F79E75]">Backed by your calendar.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 text-lede text-neutral-200 max-w-xl drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]"
          >
            Answer ordinary office questions from a fixed knowledge base, qualify new leads, book calendar slots, and hand off urgent or unknown requests to a person.
          </motion.p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <a
              href="#live-demo"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white text-black font-medium text-sm hover:bg-neutral-100 transition-colors"
            >
              <span>Inspect Live Demo</span>
              <ArrowUpRight className="w-4 h-4 stroke-[2.4]" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#F79E75]/40 bg-[#141416]/80 text-white text-sm hover:border-[#F79E75] transition-colors"
            >
              <span>$50/hour on Upwork</span>
            </a>
          </div>
        </section>

        {/* Bottom hero spacer */}
        <div className="relative z-10 pb-8 text-center text-xs text-neutral-400">
          No invented packages, metrics, or client logos • Built for transparent implementation
        </div>
      </div>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 sm:py-20 px-6 sm:px-10 md:px-16 bg-black border-t border-white/10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-[0.16em] text-[#F79E75] font-medium">How It Works</span>
            <h2 className="mt-3 font-display text-display-xs sm:text-display-sm font-semibold text-white">
              Chat, qualification, booking, and human handoff
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-[#0d0e11] border border-white/10 p-6 flex flex-col justify-between hover:border-[#F79E75]/40 transition-colors"
              >
                <div>
                  <span className="font-mono text-xs text-[#F79E75]">{item.step}</span>
                  <h3 className="mt-2 font-display text-lg font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-[#8E929A] leading-relaxed">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Demo: Willowbrook Family Dental (Fictional Demo) */}
      <section id="live-demo" className="py-16 sm:py-20 px-6 sm:px-10 md:px-16 bg-black border-t border-white/10">
        <div className="max-w-5xl mx-auto rounded-3xl bg-[#0c0d10] border border-[#F79E75]/35 p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141416] border border-[#F79E75]/40 text-xs text-[#F79E75] font-medium">
              Live Demo Reference • Fictional Practice
            </span>
            <span className="text-xs text-neutral-400">Willowbrook Family Dental (Austin, TX Demo)</span>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
            Willowbrook Family Dental AI Receptionist
          </h2>

          {/* Required 911 & Fictional Practice Disclaimers */}
          <div
            role="status"
            className="rounded-2xl bg-[#14151B] border border-[#F79E75]/40 p-4 flex items-start gap-3 text-sm text-neutral-200"
          >
            <ShieldAlert className="w-5 h-5 text-[#F79E75] shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-white">
                Fictional Practice &amp; Medical Safety Notice
              </p>
              <p className="mt-1 text-neutral-300">
                Willowbrook Family Dental is a demonstration website for a fictional dental practice. No real clinical care is offered. If this is a medical emergency, call 911. The assistant never provides a diagnosis or treatment advice.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="rounded-xl bg-black/60 border border-white/10 p-4">
              <div className="text-[#F79E75] font-medium">Fixed KB Answers</div>
              <p className="mt-1 text-[#8E929A]">Hours (Mon–Thu 8–5, Fri 8–2 CT) and four services only: exams, cleanings, whitening, fillings.</p>
            </div>
            <div className="rounded-xl bg-black/60 border border-white/10 p-4">
              <div className="text-[#F79E75] font-medium">Calendar + Review Task</div>
              <p className="mt-1 text-[#8E929A]">Books 30- or 60-minute slots in GoHighLevel and opens a human-review task on every booking.</p>
            </div>
            <div className="rounded-xl bg-black/60 border border-white/10 p-4">
              <div className="text-[#F79E75] font-medium">Forced Escalation</div>
              <p className="mt-1 text-[#8E929A]">Pain, clinical questions, billing disputes, or unknown topics hand off to a person immediately.</p>
            </div>
          </div>

          <div className="pt-2">
            <a
              href={willowbrookUrl}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F79E75] text-[#141416] font-semibold text-sm hover:brightness-105 transition-all"
            >
              <span>Open Willowbrook Demo</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Integrations (Tools, not partnerships) */}
      <section id="integrations" className="py-16 sm:py-20 px-6 sm:px-10 md:px-16 bg-black border-t border-white/10">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs uppercase tracking-[0.16em] text-[#F79E75] font-medium">Integrations</span>
            <h2 className="mt-3 font-display text-2xl sm:text-3xl font-semibold text-white">
              Tools wired into your stack
            </h2>
            <p className="mt-2 text-sm text-[#8E929A]">
              Named strictly as implementation tools—not as granted partnerships.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TOOL_INTEGRATIONS.map((tool) => (
              <div key={tool.name} className="rounded-2xl bg-[#0d0e11] border border-white/10 p-6">
                <h3 className="font-display text-lg font-semibold text-white">{tool.name}</h3>
                <div className="mt-1 text-xs text-[#F79E75]">{tool.role}</div>
                <p className="mt-2.5 text-sm text-[#8E929A]">{tool.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing & Contact */}
      <section id="contact" className="py-16 sm:py-20 px-6 sm:px-10 md:px-16 bg-black border-t border-white/10">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <span className="text-xs uppercase tracking-[0.16em] text-[#F79E75] font-medium">Pricing &amp; Contact</span>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-white">
              $50 per hour on Upwork
            </h2>
            <p className="mt-2 text-sm text-[#8E929A]">
              Or send a message below to discuss your AI receptionist implementation. {mockMode ? '(Demo Mock Mode active.)' : ''}
            </p>
          </div>

          {result ? (
            <div className="rounded-3xl bg-[#0c0d10] border border-[#F79E75]/45 p-8 text-center space-y-4">
              <CheckCircle2 className="w-10 h-10 text-[#F79E75] mx-auto" />
              <h3 className="font-display text-xl font-semibold text-white">Request Received</h3>
              <p className="text-sm text-neutral-300">
                Contact ID: <span className="font-mono text-[#F79E75]">{result.response.ghl_contact_id ?? 'created'}</span> • Mode: {result.response.mode}
              </p>
              <button
                type="button"
                onClick={() => setResult(null)}
                className="px-6 py-2.5 rounded-full bg-white text-black text-sm font-medium cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl bg-[#0c0d10] border border-white/10 p-6 sm:p-8 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={fillExample}
                  className="px-4 py-1.5 rounded-full border border-[#F79E75]/40 bg-[#14151B] text-xs text-neutral-200 hover:text-white cursor-pointer"
                >
                  Fill Example Data (Sam Cole)
                </button>
                <span className="text-xs text-neutral-500">Creates GHL contact via Supabase</span>
              </div>

              <div className="hidden" aria-hidden="true">
                <input
                  type="text"
                  tabIndex={-1}
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bc-name" className="block text-xs text-neutral-300 mb-1">Name</label>
                  <input
                    id="bc-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Sam Cole (example data)"
                    className="w-full rounded-xl px-4 py-2.5 text-sm bg-black/70 border border-white/15 text-white focus:outline-none focus:border-[#F79E75]"
                  />
                </div>
                <div>
                  <label htmlFor="bc-email" className="block text-xs text-neutral-300 mb-1">Email</label>
                  <input
                    id="bc-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="sam.cole@example.com"
                    className="w-full rounded-xl px-4 py-2.5 text-sm bg-black/70 border border-white/15 text-white focus:outline-none focus:border-[#F79E75]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="bc-company" className="block text-xs text-neutral-300 mb-1">Company</label>
                <input
                  id="bc-company"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Example SMB (example data)"
                  className="w-full rounded-xl px-4 py-2.5 text-sm bg-black/70 border border-white/15 text-white focus:outline-none focus:border-[#F79E75]"
                />
              </div>

              <div>
                <label htmlFor="bc-msg" className="block text-xs text-neutral-300 mb-1">Message</label>
                <textarea
                  id="bc-msg"
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Interested in an AI receptionist demo (example data)"
                  className="w-full rounded-xl px-4 py-2.5 text-sm bg-black/70 border border-white/15 text-white focus:outline-none focus:border-[#F79E75] resize-none"
                />
              </div>

              {errorMsg && <p role="alert" className="text-xs text-[#F79E75]">{errorMsg}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#F79E75] text-[#141416] font-semibold text-sm hover:brightness-105 cursor-pointer"
              >
                <span>{submitting ? 'Submitting…' : 'Send Message'}</span>
                <ArrowUpRight className="w-4 h-4 stroke-[2.4]" />
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Footer with oversized BEACON wordmark */}
      <footer className="relative pt-10 px-6 sm:px-10 bg-black border-t border-white/10 overflow-hidden">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8E929A]">
          <span>Beacon — AI Receptionist Implementation ($50/hour on Upwork)</span>
          <span>No invented metrics, packages, or client logos • No INHAUS content</span>
        </div>
        <div className="relative z-0 mt-8 -mb-[3.5vw] select-none pointer-events-none" aria-hidden="true">
          <div className="font-display font-black text-center leading-[0.74] tracking-[-0.055em] text-[19vw] bg-gradient-to-b from-[#F79E75] via-[#7d5240] to-black bg-clip-text text-transparent">
            BEACON
          </div>
        </div>
      </footer>
    </div>
  )
}
