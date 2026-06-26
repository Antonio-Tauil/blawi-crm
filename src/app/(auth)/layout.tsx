'use client'

import React, { useEffect, useRef } from 'react'
import { TrendingUp } from 'lucide-react'

// ─── Pipeline canvas animation ───────────────────────────────────────────────
// Renders a minimal animated deal-pipeline — the product's core artifact.
// Risk: kinetic illustration that is specific to this subject, not a stock hero.
function PipelineCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animFrame: number
    let reduced = false

    // Respect prefers-reduced-motion
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    reduced = mq.matches
    const onMqChange = (e: MediaQueryListEvent) => { reduced = e.matches }
    mq.addEventListener('change', onMqChange)

    // Resize handler
    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio
      canvas.height = canvas.offsetHeight * window.devicePixelRatio
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    // Pipeline stages
    const stages = ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Won']
    const stageColors = ['#818cf8', '#6366f1', '#4f46e5', '#4338ca', '#34d399']

    // Animated dots that travel along the pipeline
    type Dot = {
      stage: number  // which segment (0..3)
      t: number      // 0..1 position along that segment
      speed: number
      color: string
      radius: number
    }

    const dotColors = ['#818cf8', '#a5b4fc', '#c7d2fe', '#34d399', '#6ee7b7']
    const dots: Dot[] = Array.from({ length: 8 }, (_, i) => ({
      stage: i % (stages.length - 1),
      t: Math.random(),
      speed: 0.0008 + Math.random() * 0.0006,
      color: dotColors[i % dotColors.length],
      radius: 2.5 + Math.random() * 2,
    }))

    let tick = 0

    const draw = () => {
      const w = canvas.offsetWidth
      const h = canvas.offsetHeight
      ctx.clearRect(0, 0, w, h)

      // Node positions — spaced vertically with a gentle S-curve
      const nodeX = w * 0.5
      const totalH = h * 0.7
      const startY = h * 0.15
      const nodePositions: { x: number; y: number }[] = stages.map((_, i) => {
        const progress = i / (stages.length - 1)
        const xOffset = Math.sin(progress * Math.PI) * (w * 0.18)
        return {
          x: nodeX + (i % 2 === 0 ? -xOffset : xOffset),
          y: startY + progress * totalH,
        }
      })

      // Draw connecting lines
      for (let i = 0; i < nodePositions.length - 1; i++) {
        const a = nodePositions[i]
        const b = nodePositions[i + 1]
        const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y)
        grad.addColorStop(0, 'rgba(79,70,229,0.35)')
        grad.addColorStop(1, 'rgba(129,140,248,0.15)')
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.strokeStyle = grad
        ctx.lineWidth = 1.5
        ctx.stroke()
      }

      // Draw nodes
      nodePositions.forEach((pos, i) => {
        const pulse = reduced ? 1 : 1 + Math.sin(tick * 0.04 + i * 1.2) * 0.08

        // Glow
        const grd = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, 18 * pulse)
        grd.addColorStop(0, stageColors[i] + '33')
        grd.addColorStop(1, 'transparent')
        ctx.beginPath()
        ctx.arc(pos.x, pos.y, 18 * pulse, 0, Math.PI * 2)
        ctx.fillStyle = grd
        ctx.fill()

        // Node ring
        ctx.beginPath()
        ctx.arc(pos.x, pos.y, 7 * pulse, 0, Math.PI * 2)
        ctx.strokeStyle = stageColors[i]
        ctx.lineWidth = 1.5
        ctx.stroke()

        // Node fill
        ctx.beginPath()
        ctx.arc(pos.x, pos.y, 4 * pulse, 0, Math.PI * 2)
        ctx.fillStyle = stageColors[i]
        ctx.fill()

        // Label — right-aligned for even nodes, left-aligned for odd
        const even = i % 2 === 0
        ctx.font = '500 10px var(--font-geist-sans, system-ui)'
        ctx.fillStyle = 'rgba(148,163,184,0.9)'
        ctx.textAlign = even ? 'right' : 'left'
        ctx.fillText(stages[i], pos.x + (even ? -14 : 14), pos.y + 4)
      })

      // Draw animated dots
      if (!reduced) {
        dots.forEach(dot => {
          const a = nodePositions[dot.stage]
          const b = nodePositions[dot.stage + 1]
          const x = a.x + (b.x - a.x) * dot.t
          const y = a.y + (b.y - a.y) * dot.t

          ctx.beginPath()
          ctx.arc(x, y, dot.radius, 0, Math.PI * 2)
          ctx.fillStyle = dot.color + 'cc'
          ctx.fill()
        })
      }

      tick++

      if (!reduced) {
        // Advance dots
        dots.forEach(dot => {
          dot.t += dot.speed
          if (dot.t > 1) {
            dot.t = 0
            dot.stage = (dot.stage + 1) % (stages.length - 1)
          }
        })
      }

      animFrame = requestAnimationFrame(draw)
    }

    animFrame = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(animFrame)
      ro.disconnect()
      mq.removeEventListener('change', onMqChange)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full"
    />
  )
}

// ─── Layout ───────────────────────────────────────────────────────────────────
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* ── Left brand panel ── */}
      <div
        className="hidden lg:flex relative flex-col justify-between overflow-hidden"
        style={{
          width: '45%',
          background: 'linear-gradient(160deg, #0f172a 0%, #0d1b3e 60%, #0f172a 100%)',
          flexShrink: 0,
        }}
      >
        {/* Subtle radial highlight behind the canvas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 60% at 50% 40%, rgba(79,70,229,0.12) 0%, transparent 70%)',
          }}
        />

        {/* Canvas pipeline */}
        <PipelineCanvas />

        {/* Logo — sits above canvas */}
        <div className="relative z-10 flex items-center gap-3 px-10 pt-10">
          <div
            className="flex items-center justify-center rounded-lg shrink-0"
            style={{
              width: '36px',
              height: '36px',
              background: 'linear-gradient(135deg, #4f46e5 0%, #818cf8 100%)',
              boxShadow: '0 0 16px rgba(79,70,229,0.55)',
            }}
          >
            <TrendingUp size={17} color="white" strokeWidth={2.5} />
          </div>
          <span
            className="text-white font-semibold tracking-tight"
            style={{ fontSize: '1.125rem', letterSpacing: '-0.015em', fontFamily: 'var(--font-geist-sans, system-ui)' }}
          >
            Quoota CRM
          </span>
        </div>

        {/* Headline — sits below canvas */}
        <div className="relative z-10 px-10 pb-12">
          <p
            className="text-slate-300 leading-snug"
            style={{
              fontSize: '1.5rem',
              fontWeight: 600,
              letterSpacing: '-0.02em',
              fontFamily: 'var(--font-geist-sans, system-ui)',
              maxWidth: '280px',
            }}
          >
            Manage your customers,{' '}
            <span style={{ color: '#818cf8' }}>close more deals.</span>
          </p>
          <p
            className="mt-3 text-slate-500 leading-relaxed"
            style={{ fontSize: '0.875rem', maxWidth: '260px', fontFamily: 'var(--font-geist-sans, system-ui)' }}
          >
            Every contact, deal, and task — in one place for your whole team.
          </p>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div
        className="flex-1 flex items-center justify-center bg-white px-6 py-10 min-h-screen"
        style={{ fontFamily: 'var(--font-geist-sans, system-ui)' }}
      >
        <div className="w-full" style={{ maxWidth: '400px' }}>
          {children}
        </div>
      </div>
    </div>
  )
}
