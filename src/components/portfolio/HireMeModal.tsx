'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'

type Currency = 'IDR' | 'USD'

const SERVICES = [
  'ML / AI Engineering & Automation',
  'Web App or Fullstack Development',
  'Social Media & Advertising Design',
  'Brand Identity & Visual System',
  'Keynote Speaking, Workshop & MC',
  'I have a question about this website',
] as const

const BUDGET_TIERS: Array<{ id: string; IDR: string; USD: string }> = [
  { id: 'tier-1', IDR: 'Rp 700.000 – Rp 2.500.000', USD: '$50 – $175' },
  { id: 'tier-2', IDR: 'Rp 2.500.000 – Rp 7.500.000', USD: '$175 – $500' },
  { id: 'tier-3', IDR: 'Rp 7.500.000 – Rp 20.000.000', USD: '$500 – $1,350' },
  { id: 'tier-4', IDR: 'Rp 20.000.000+', USD: '$1,350+' },
]

const TIMELINES = [
  'Within a month',
  'In 1 to 3 months',
  "I'm flexible",
  'Just exploring for now',
] as const

const CLIENT_TYPES = [
  'An established business',
  'A startup',
  'An agency, for one of its clients',
  'A personal project',
] as const

function getWhatsAppNumber() {
  const raw = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '6285156876699').replace(/\D/g, '')
  return raw.startsWith('0') ? `62${raw.slice(1)}` : raw || '6285156876699'
}

export function HireMeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [step, setStep] = useState(1)
  const [currency, setCurrency] = useState<Currency>('IDR')
  const [service, setService] = useState('')
  const [budgetTier, setBudgetTier] = useState('')
  const [timeline, setTimeline] = useState('')
  const [clientType, setClientType] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [company, setCompany] = useState('')
  const [details, setDetails] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [copied, setCopied] = useState(false)

  const prevOpenRef = useRef(false)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (open && !prevOpenRef.current) {
      setStep(1)
      setSubmitted(false)
      setCopied(false)
    }
    prevOpenRef.current = open
  }, [open])

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.documentElement.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  if (!open) return null

  const selectedBudgetLabel =
    BUDGET_TIERS.find((tier) => tier.id === budgetTier)?.[currency] ?? 'Not specified'

  const summaryText = [
    'Halo Hanafi! Saya tertarik berdiskusi mengenai proyek baru:',
    '',
    `*Layanan:* ${service || 'Not specified'}`,
    `*Estimasi Budget:* ${selectedBudgetLabel} (${currency})`,
    `*Target Mulai:* ${timeline || 'Not specified'}`,
    `*Tipe Klien:* ${clientType || 'Not specified'}`,
    '',
    '*Detail Kontak:*',
    `- Nama: ${name.trim()}`,
    `- Email: ${email.trim()}`,
    `- No. HP/WA: ${phone.trim() || '-'}`,
    `- Perusahaan/Website: ${company.trim() || '-'}`,
    '',
    '*Detail Proyek:*',
    details.trim() || '-',
  ].join('\n')

  const whatsappUrl = `https://wa.me/${getWhatsAppNumber()}?text=${encodeURIComponent(summaryText)}`

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !email.trim()) return

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer')
    setSubmitted(true)
  }

  const handleCopyDetails = async () => {
    await navigator.clipboard?.writeText(summaryText)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const canNext =
    (step === 1 && Boolean(service)) ||
    (step === 2 && Boolean(budgetTier)) ||
    (step === 3 && Boolean(timeline)) ||
    (step === 4 && Boolean(clientType))

  return (
    <div
      className="fixed inset-0 z-[500] flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="hire-modal-title"
    >
      <div className="relative max-h-[90vh] w-full max-w-[600px] overflow-y-auto rounded-3xl border border-[var(--line)] bg-[var(--paper)] p-6 text-[var(--ink)] shadow-2xl md:p-9">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full border border-[var(--line)] text-lg leading-none text-[var(--ink)] transition hover:bg-[var(--ink)] hover:text-[var(--paper)]"
        >
          ×
        </button>

        {/* Header */}
        <div className="pr-10">
          <span className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--ink)]">
            <i className="h-2 w-2 rounded-full bg-[#508b5b]" aria-hidden="true" />
            Hire me
          </span>
          <h2
            id="hire-modal-title"
            className="mt-2.5 text-[clamp(24px,3.2vw,34px)] font-semibold leading-[1.08] tracking-[-0.04em]"
          >
            Tell me what you need built.
          </h2>
          <p className="mt-2 text-[13px] text-[var(--muted)]">
            {currency === 'IDR'
              ? 'Five quick questions. Projects start at Rp 700.000.'
              : 'Five quick questions. Projects start at $50.'}
          </p>
        </div>

        {/* Progress */}
        {!submitted && (
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--muted)]">
              <span>{step} OF 5</span>
              {step === 2 && (
                <div
                  className="inline-flex rounded-full border border-[var(--line)] bg-[var(--cream)] p-0.5"
                  role="group"
                  aria-label="Select currency"
                >
                  {(['IDR', 'USD'] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setCurrency(code)}
                      className={`rounded-full px-2.5 py-0.5 font-sans text-[10px] font-semibold transition ${
                        currency === code
                          ? 'bg-[var(--ink)] text-[var(--paper)]'
                          : 'text-[var(--muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {code === 'IDR' ? 'IDR Rp' : 'USD $'}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="h-[2px] w-full overflow-hidden rounded-full bg-[var(--line)]">
              <div
                className="h-full bg-[var(--ink)] transition-all duration-300 ease-out"
                style={{ width: `${(step / 5) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        {submitted ? (
          <div className="mt-7 rounded-2xl border border-[var(--line)] bg-[var(--cream)] p-6">
            <span className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.08em] text-[#508b5b]">
              <i className="h-2 w-2 rounded-full bg-[#508b5b]" aria-hidden="true" />
              Enquiry ready
            </span>
            <h3 className="mt-2 text-xl font-semibold tracking-[-0.02em]">
              Thanks, {name}. WhatsApp chat has been opened.
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--muted)]">
              If WhatsApp didn&apos;t open automatically, click below or copy the summary to send
              manually.
            </p>
            <pre className="mt-4 max-h-44 overflow-auto whitespace-pre-wrap rounded-xl border border-[var(--line)] bg-[var(--paper)] p-3.5 font-mono text-[11px] leading-relaxed text-[var(--ink)]">
              {summaryText}
            </pre>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-5 py-2.5 text-[12px] font-medium text-[var(--paper)] transition hover:opacity-90"
              >
                Open WhatsApp →
              </a>
              <button
                type="button"
                onClick={handleCopyDetails}
                className="rounded-full border border-[var(--line)] px-4 py-2.5 text-[12px] font-medium text-[var(--ink)] transition hover:border-[var(--ink)]"
              >
                {copied ? 'Copied enquiry details!' : 'Copy enquiry details'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[var(--line)] px-4 py-2.5 text-[12px] font-medium text-[var(--ink)] transition hover:border-[var(--ink)]"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6">
            {step === 1 && (
              <div>
                <h3 className="text-[15px] font-semibold tracking-[-0.01em]">What do you need?</h3>
                <div className="mt-3.5 grid gap-2">
                  {SERVICES.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setService(option)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-[13px] font-medium transition ${
                        service === option
                          ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]'
                          : 'border-[var(--line)] bg-transparent text-[var(--ink)] hover:border-[var(--ink)]'
                      }`}
                    >
                      <span>{option}</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h3 className="text-[15px] font-semibold tracking-[-0.01em]">
                  What&apos;s your budget for this project?
                </h3>
                <div className="mt-3.5 grid gap-2">
                  {BUDGET_TIERS.map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setBudgetTier(tier.id)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-[13px] font-medium tabular-nums transition ${
                        budgetTier === tier.id
                          ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]'
                          : 'border-[var(--line)] bg-transparent text-[var(--ink)] hover:border-[var(--ink)]'
                      }`}
                    >
                      <span>{tier[currency]}</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h3 className="text-[15px] font-semibold tracking-[-0.01em]">
                  When do you want to start?
                </h3>
                <div className="mt-3.5 grid gap-2">
                  {TIMELINES.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setTimeline(option)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-[13px] font-medium transition ${
                        timeline === option
                          ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]'
                          : 'border-[var(--line)] bg-transparent text-[var(--ink)] hover:border-[var(--ink)]'
                      }`}
                    >
                      <span>{option}</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 4 && (
              <div>
                <h3 className="text-[15px] font-semibold tracking-[-0.01em]">Who is this for?</h3>
                <div className="mt-3.5 grid gap-2">
                  {CLIENT_TYPES.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setClientType(option)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-[13px] font-medium transition ${
                        clientType === option
                          ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]'
                          : 'border-[var(--line)] bg-transparent text-[var(--ink)] hover:border-[var(--ink)]'
                      }`}
                    >
                      <span>{option}</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="grid gap-3.5">
                <h3 className="text-[15px] font-semibold tracking-[-0.01em]">
                  Last step: how do I reach you?
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1.5">
                    <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--muted)]">
                      NAME *
                    </span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="rounded-xl border border-[var(--line)] bg-transparent px-3.5 py-2.5 text-[13px] text-[var(--ink)] outline-none transition focus:border-[var(--ink)]"
                    />
                  </label>
                  <label className="grid gap-1.5">
                    <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--muted)]">
                      WORK EMAIL *
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="rounded-xl border border-[var(--line)] bg-transparent px-3.5 py-2.5 text-[13px] text-[var(--ink)] outline-none transition focus:border-[var(--ink)]"
                    />
                  </label>
                  <label className="grid gap-1.5">
                    <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--muted)]">
                      PHONE
                    </span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+62 812..."
                      className="rounded-xl border border-[var(--line)] bg-transparent px-3.5 py-2.5 text-[13px] text-[var(--ink)] outline-none transition focus:border-[var(--ink)]"
                    />
                  </label>
                  <label className="grid gap-1.5">
                    <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--muted)]">
                      COMPANY OR WEBSITE (OPTIONAL)
                    </span>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="acme.co"
                      className="rounded-xl border border-[var(--line)] bg-transparent px-3.5 py-2.5 text-[13px] text-[var(--ink)] outline-none transition focus:border-[var(--ink)]"
                    />
                  </label>
                </div>
                <label className="grid gap-1.5">
                  <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--muted)]">
                    ABOUT THE PROJECT
                  </span>
                  <textarea
                    rows={3}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Share goals, links, or anything helpful..."
                    className="resize-y rounded-xl border border-[var(--line)] bg-transparent px-3.5 py-2.5 text-[13px] text-[var(--ink)] outline-none transition focus:border-[var(--ink)]"
                  />
                </label>
              </div>
            )}

            {/* Footer Controls */}
            <div className="mt-6 flex items-center justify-between border-t border-[var(--line)] pt-4">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  className="text-[12px] font-medium text-[var(--muted)] transition hover:text-[var(--ink)]"
                >
                  ← Back
                </button>
              ) : (
                <span />
              )}

              {step < 5 ? (
                <button
                  type="button"
                  disabled={!canNext}
                  onClick={() => setStep((s) => Math.min(5, s + 1))}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-5 py-2.5 text-[12px] font-medium text-[var(--paper)] transition disabled:cursor-not-allowed disabled:opacity-35"
                >
                  Continue →
                </button>
              ) : (
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-5 py-2.5 text-[12px] font-medium text-[var(--paper)] transition hover:opacity-90"
                >
                  Send enquiry →
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
