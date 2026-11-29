'use client'

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

type RoomKey = 'ai' | 'software' | 'design' | 'speaking'

interface TopNavigationProps {
  room: RoomKey | null
  onRoom: (room: RoomKey) => void
  onHomeSection: (section: string) => void
  onContact: () => void
  dark?: boolean
  onToggleDark?: () => void
}

interface DialNavItem {
  num: string
  title: string
  desc: string
  action: () => void
  active: boolean
}

export function TopNavigation({
  room,
  onRoom,
  onHomeSection,
  onContact,
  dark = false,
  onToggleDark,
}: TopNavigationProps) {
  const [now, setNow] = useState<Date | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [dialFloat, setDialFloat] = useState(0)
  const dragRef = useRef<{ startY: number; startFloat: number; moved: boolean } | null>(null)

  useEffect(() => {
    const update = () => setNow(new Date())
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const timeZone = new Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Jakarta'

  const time = now
    ? new Intl.DateTimeFormat('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        timeZone,
      })
        .format(now)
        .toUpperCase()
    : '07:10 PM'

  const date = now
    ? new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone,
      }).format(now)
    : '28 November, 2026'

  const dialItems: DialNavItem[] = [
    {
      num: '01',
      title: 'Home',
      desc: 'intro, interactive portrait & overview.',
      action: () => onHomeSection('top'),
      active: room === null,
    },
    {
      num: '02',
      title: 'ML / AI Engineer',
      desc: 'models that understand and ship cleanly.',
      action: () => onRoom('ai'),
      active: room === 'ai',
    },
    {
      num: '03',
      title: 'Web Developer',
      desc: 'full-stack systems built for clarity.',
      action: () => onRoom('software'),
      active: room === 'software',
    },
    {
      num: '04',
      title: 'Graphic Designer',
      desc: 'visual identity, posters & campaigns.',
      action: () => onRoom('design'),
      active: room === 'design',
    },
    {
      num: '05',
      title: 'Keynote Speaker',
      desc: 'talks, workshops & community stages.',
      action: () => onRoom('speaking'),
      active: room === 'speaking',
    },
    {
      num: '06',
      title: 'My Story',
      desc: 'journey, milestones & background.',
      action: () => onHomeSection('story'),
      active: false,
    },
    {
      num: '07',
      title: 'Contact',
      desc: 'start a project or send an enquiry.',
      action: () => onContact(),
      active: false,
    },
  ]

  useEffect(() => {
    if (!menuOpen) return
    const initialIdx = Math.max(
      0,
      dialItems.findIndex((item) => item.active),
    )
    setDialFloat(initialIdx)
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuOpen])

  const clampDial = (val: number) => Math.max(0, Math.min(dialItems.length - 1, val))

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDialFloat((prev) => clampDial(prev + e.deltaY * 0.004))
  }

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragRef.current = { startY: e.clientY, startFloat: dialFloat, moved: false }
  }

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current
    if (!d) return
    const dy = d.startY - e.clientY
    if (Math.abs(dy) > 6) d.moved = true
    setDialFloat(clampDial(d.startFloat + dy / 72))
  }

  const handlePointerUp = () => {
    if (!dragRef.current) return
    dragRef.current = null
    setDialFloat((prev) => Math.round(prev))
  }

  const activeDialIndex = Math.round(dialFloat)
  const activeDialItem = dialItems[activeDialIndex] || dialItems[0]

  const triggerItem = (item: DialNavItem) => {
    setMenuOpen(false)
    item.action()
  }

  return (
    <>
      <header className="topbar shared-topbar">
        {/* Mobile Brand Left */}
        <button
          type="button"
          className="mobile-brand-btn"
          onClick={() => onHomeSection('top')}
          aria-label="Go to Home"
        >
          HANAFI
        </button>

        {/* Desktop Nav Links */}
        <nav className="nav-links" aria-label="Primary">
          <button
            type="button"
            className="nav-item"
            aria-current={room === null ? 'page' : undefined}
            onClick={() => onHomeSection('top')}
          >
            Home
          </button>
          <button
            type="button"
            className="nav-item"
            aria-current={room === 'ai' ? 'page' : undefined}
            onClick={() => onRoom('ai')}
          >
            ML / AI Engineer
          </button>
          <button
            type="button"
            className="nav-item"
            aria-current={room === 'software' ? 'page' : undefined}
            onClick={() => onRoom('software')}
          >
            Web Developer
          </button>
          <button
            type="button"
            className="nav-item"
            aria-current={room === 'design' ? 'page' : undefined}
            onClick={() => onRoom('design')}
          >
            Graphic Designer
          </button>
          <button
            type="button"
            className="nav-item"
            aria-current={room === 'speaking' ? 'page' : undefined}
            onClick={() => onRoom('speaking')}
          >
            Keynote Speaker
          </button>
          <button
            type="button"
            className="nav-item"
            onClick={() => onHomeSection('story')}
          >
            My Story
          </button>
          <button
            type="button"
            className="nav-item"
            onClick={onContact}
          >
            Contact
          </button>
        </nav>

        {/* Desktop Clock */}
        <div className="local-clock" aria-label="Local time">
          <span className="clock-v-divider" aria-hidden="true" />
          <span className="clock-label">Local time</span>
          <span className="clock-pill">
            <time suppressHydrationWarning>{time}</time>
          </span>
          <span className="clock-date" suppressHydrationWarning>
            {date}
          </span>
        </div>

        {/* Mobile Right Actions: Theme Switch + Burger */}
        <div className="mobile-nav-actions">
          {onToggleDark && (
            <button
              type="button"
              className="mobile-theme-btn"
              onClick={onToggleDark}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={dark ? 'Light mode' : 'Dark mode'}
            >
              {dark ? '☀' : '☾'}
            </button>
          )}
          <button
            type="button"
            className="mobile-burger-btn"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      {/* Full-Screen Rotary Arc Dial Menu (Mobile) */}
      {menuOpen && (
        <div
          className="arc-menu-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div className="arc-menu-top">
            <span className="arc-menu-brand">HANAFI</span>
            <button
              type="button"
              className="arc-menu-close"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation menu"
            >
              <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="1.4" fill="none">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
          </div>

          <div className="arc-dial-stage">
            {/* Garis busur lengkung kiri (WOVE style) */}
            <div className="arc-orbit-ring" aria-hidden="true" />

            {/* Daftar nomor melingkar mengikuti busur */}
            {dialItems.map((item, idx) => {
              const offset = idx - dialFloat
              if (Math.abs(offset) > 2.6) return null
              const angleDeg = offset * 28
              const rad = (angleDeg * Math.PI) / 180
              const radius = 210
              const centerX = -104
              const x = centerX + Math.cos(rad) * radius
              const y = Math.sin(rad) * radius
              const isFocused = idx === activeDialIndex

              return (
                <div
                  key={item.num}
                  className={`arc-node-group ${isFocused ? 'is-focused' : ''}`}
                  style={{
                    transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`,
                    opacity: Math.max(0.22, 1 - Math.abs(offset) * 0.34),
                  }}
                >
                  <span className="arc-dot" aria-hidden="true" />
                  <button
                    type="button"
                    className="arc-number-btn"
                    style={{
                      transform: `rotate(${(angleDeg * 0.85).toFixed(1)}deg) scale(${isFocused ? 1 : 0.72})`,
                    }}
                    onClick={() => {
                      if (dragRef.current?.moved) return
                      if (isFocused) {
                        triggerItem(item)
                      } else {
                        setDialFloat(idx)
                      }
                    }}
                  >
                    {item.num}
                  </button>
                </div>
              )
            })}

            {/* Keterangan item aktif di sebelah kanan angka tengah */}
            <button
              type="button"
              className="arc-active-detail"
              key={activeDialItem.num}
              onClick={() => {
                if (!dragRef.current?.moved) triggerItem(activeDialItem)
              }}
            >
              <strong>{activeDialItem.title}</strong>
              <span>{activeDialItem.desc}</span>
              <em>Tap to open →</em>
            </button>
          </div>

          <div className="arc-menu-footer">
            <span>SCROLL OR DRAG ARC TO NAVIGATE</span>
            <p>© 2026 Muhammad Irsyad Hanafi. All rights reserved.</p>
          </div>
        </div>
      )}
    </>
  )
}