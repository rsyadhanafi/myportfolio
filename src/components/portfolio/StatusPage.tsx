'use client'

import Link from 'next/link'

export type StatusVariant = '404' | '500' | 'maintenance'

interface StatusPageProps {
  variant?: StatusVariant
  onRetry?: () => void
}

const STATUS_CONTENT: Record<
  StatusVariant,
  {
    digits: [string, string, string]
    eyebrow: string
    lead: string
    emphasis: string
    description: string
    ctaLabel: string
  }
> = {
  '404': {
    digits: ['4', '0', '4'],
    eyebrow: 'ERROR 404 · PAGE NOT FOUND',
    lead: 'Oops, I think we’re',
    emphasis: 'lost.',
    description: 'The door you’re looking for doesn’t exist or has been moved somewhere else.',
    ctaLabel: 'Back to Home',
  },
  '500': {
    digits: ['5', '0', '0'],
    eyebrow: 'ERROR 500 · SYSTEM FAULT',
    lead: 'Something broke behind',
    emphasis: 'the scenes.',
    description: 'An unexpected error occurred while loading this room. Let’s take you back safely.',
    ctaLabel: 'Back to Home',
  },
  maintenance: {
    digits: ['5', '0', '3'],
    eyebrow: 'UNDER MAINTENANCE · BE RIGHT BACK',
    lead: 'Currently tuning up',
    emphasis: 'the studio.',
    description: 'I’m updating a few models and rooms right now. Check back again shortly.',
    ctaLabel: 'Back to Home',
  },
}

export function StatusPage({ variant = '404', onRetry }: StatusPageProps) {
  const data = STATUS_CONTENT[variant]

  return (
    <section className="status-screen" aria-labelledby="status-title">
      <div className="status-halo" aria-hidden="true" />

      {/* Top Bar minimalis */}
      <header className="status-topbar">
        <Link href="/" className="status-brand">
          HANAFI
        </Link>
        <span className="status-code-pill">{data.eyebrow}</span>
      </header>

      {/* Center Stage: Angka Raksasa di Belakang + Potret Hanafi di Tengah */}
      <div className="status-stage">
        <div className="status-digits" aria-hidden="true">
          <span>{data.digits[0]}</span>
          <span className="status-digit-center">{data.digits[1]}</span>
          <span>{data.digits[2]}</span>
        </div>

        <div className="status-portrait-wrap">
          <img
            src="/naff2-cropped.webp"
            alt="Hanafi looking puzzled"
            className="status-portrait-img"
          />
          <div className="status-floor-fade" aria-hidden="true" />
        </div>
      </div>

      {/* Copy & Tombol Blast ke Home */}
      <div className="status-copy">
        <h1 id="status-title">
          {data.lead} <em>{data.emphasis}</em>
        </h1>
        <p>{data.description}</p>

        <div className="status-actions">
          <Link href="/" className="status-home-btn">
            <span className="status-btn-circle" aria-hidden="true">
              ←
            </span>
            <span>{data.ctaLabel}</span>
          </Link>

          {onRetry && (
            <button type="button" onClick={onRetry} className="status-retry-btn">
              Try again
            </button>
          )}
        </div>
      </div>
    </section>
  )
}