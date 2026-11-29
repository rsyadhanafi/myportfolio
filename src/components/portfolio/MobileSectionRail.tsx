'use client'

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

type RoomKey = 'ai' | 'software' | 'design' | 'speaking'

interface MobileSectionRailProps {
  visible: boolean
  activeIndex: number
  onJumpToIndex: (index: number) => void
}

const RAIL_ITEMS: Array<{ num: string; label: string; roomKey?: RoomKey }> = [
  { num: '01', label: 'INTRO' },
  { num: '02', label: 'ML / AI', roomKey: 'ai' },
  { num: '03', label: 'WEB DEV', roomKey: 'software' },
  { num: '04', label: 'DESIGN', roomKey: 'design' },
  { num: '05', label: 'SPEAKING', roomKey: 'speaking' },
  { num: '06', label: 'MY STORY' },
  { num: '07', label: 'CONTACT' },
]

export function MobileSectionRail({
  visible,
  activeIndex,
  onJumpToIndex,
}: MobileSectionRailProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState(false)
  const [dragRatio, setDragRatio] = useState<number | null>(null)
  const [pulseLabel, setPulseLabel] = useState(false)
  const pulseTimer = useRef<number | null>(null)

  const targetRatio = activeIndex / (RAIL_ITEMS.length - 1)
  const currentRatio = dragRatio !== null ? dragRatio : targetRatio
  const highlightedIndex = Math.min(
    RAIL_ITEMS.length - 1,
    Math.max(0, Math.round(currentRatio * (RAIL_ITEMS.length - 1))),
  )

  // Tampilkan pill nama section sesaat setiap kali berpindah section
  useEffect(() => {
    if (!visible) return
    setPulseLabel(true)
    if (pulseTimer.current) window.clearTimeout(pulseTimer.current)
    pulseTimer.current = window.setTimeout(() => setPulseLabel(false), 1250)
    return () => {
      if (pulseTimer.current) window.clearTimeout(pulseTimer.current)
    }
  }, [activeIndex, visible])

  const ratioFromClientY = (clientY: number) => {
    const el = trackRef.current
    if (!el) return targetRatio
    const rect = el.getBoundingClientRect()
    const pad = 20
    const usable = Math.max(1, rect.height - pad * 2)
    return Math.min(1, Math.max(0, (clientY - rect.top - pad) / usable))
  }

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
    setDragRatio(ratioFromClientY(e.clientY))
  }

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    setDragRatio(ratioFromClientY(e.clientY))
  }

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    const finalRatio = ratioFromClientY(e.clientY)
    const chosenIdx = Math.min(
      RAIL_ITEMS.length - 1,
      Math.max(0, Math.round(finalRatio * (RAIL_ITEMS.length - 1))),
    )
    setDragging(false)
    setDragRatio(null)
    onJumpToIndex(chosenIdx)
  }

  // Tinggi rel ringkas (246px) agar tidak menabrak sudut kartu FlipNotebook di atas
  const trackHeight = 246
  const padY = 20
  const puckY = padY + currentRatio * (trackHeight - padY * 2)
  const railX = 58
  const bulgeWidth = 22
  const notchHalf = 32

  const curvePath = useMemo(() => {
    const y0 = puckY - notchHalf
    const y1 = puckY + notchHalf
    return [
      `M ${railX} 0`,
      `L ${railX} ${Math.max(0, y0)}`,
      `C ${railX} ${puckY - 15}, ${railX - bulgeWidth} ${puckY - 15}, ${railX - bulgeWidth} ${puckY}`,
      `C ${railX - bulgeWidth} ${puckY + 15}, ${railX} ${puckY + 15}, ${railX} ${Math.min(trackHeight, y1)}`,
      `L ${railX} ${trackHeight}`,
    ].join(' ')
  }, [puckY])

  const ticks = useMemo(() => Array.from({ length: 31 }, (_, i) => i), [])

  if (!visible) return null

  return (
    <aside
      ref={trackRef}
      className={`mobile-liquid-rail ${dragging ? 'is-dragging' : ''} ${pulseLabel || dragging ? 'show-label' : ''}`}
      aria-label="Section quick navigator"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <span className="rail-ambient-glow" aria-hidden="true" />

      {/* Pill nama section di sebelah kiri puck */}
      <div
        className="rail-floating-label"
        style={{ transform: `translate3d(0, ${puckY}px, 0)` }}
      >
        <span className="rail-label-code">{RAIL_ITEMS[highlightedIndex].num}</span>
        <strong>{RAIL_ITEMS[highlightedIndex].label}</strong>
      </div>

      {/* Garis penggaris + lekukan elastis */}
      <svg
        className="rail-svg"
        width="76"
        height={trackHeight}
        viewBox={`0 0 76 ${trackHeight}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="hanafiRailGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.12" />
            <stop offset="50%" stopColor="var(--rail-accent)" stopOpacity="0.95" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.12" />
          </linearGradient>
        </defs>

        {ticks.map((t) => {
          const y = padY + (t / (ticks.length - 1)) * (trackHeight - padY * 2)
          const isMajor = t % 5 === 0
          const dist = Math.abs(y - puckY)
          const push = dist < 32 ? (1 - dist / 32) * 14 : 0
          const x2 = railX - 2 - push
          const x1 = x2 - (isMajor ? 8 : 4)
          return (
            <line
              key={t}
              x1={x1}
              y1={y}
              x2={x2}
              y2={y}
              stroke="currentColor"
              strokeOpacity={isMajor ? 0.36 : 0.14}
              strokeWidth={isMajor ? 1.15 : 0.95}
            />
          )
        })}

        <path
          d={curvePath}
          fill="none"
          stroke="url(#hanafiRailGrad)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>

      {/* Nomor 01–07: default sembunyi, hanya nomor aktif yang tampil; seluruh nomor muncul saat disentuh/digeser */}
      <div className="rail-numbers" aria-hidden="true">
        {RAIL_ITEMS.map((item, idx) => {
          const y = padY + (idx / (RAIL_ITEMS.length - 1)) * (trackHeight - padY * 2)
          const isFocused = idx === highlightedIndex
          return (
            <span
              key={item.num}
              className={`rail-num ${isFocused ? 'is-focused' : ''}`}
              style={{ top: `${y}px` }}
            >
              {item.num}
            </span>
          )
        })}
      </div>

      {/* Lingkaran Thumb Puck di dalam lekukan */}
      <div
        className="rail-puck"
        style={{ transform: `translate3d(0, ${puckY}px, 0)` }}
        aria-hidden="true"
      >
        <span className="rail-puck-ring" />
        <span className="rail-puck-core">
          <svg
            viewBox="0 0 24 24"
            width="12"
            height="12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </span>
      </div>
    </aside>
  )
}