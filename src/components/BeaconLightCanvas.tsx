import { useEffect, useRef } from 'react'

interface EmberParticle {
  x: number
  y: number
  r: number
  vy: number
  drift: number
  alpha: number
  phase: number
}

export function BeaconLightCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let disposed = false
    let rafId = 0
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const embers: EmberParticle[] = Array.from({ length: 58 }, (_, i) => ({
      x: 0.5 + (((i * 0.193) % 1) - 0.5) * 0.62,
      y: (i * 0.271) % 1,
      r: 0.8 + (i % 4) * 0.55,
      vy: 0.00028 + (i % 5) * 0.00012,
      drift: (i % 7) * 0.35,
      alpha: 0.22 + (i % 5) * 0.13,
      phase: i * 0.7,
    }))

    function resize() {
      const parent = canvas!.parentElement
      const w = parent ? parent.clientWidth : window.innerWidth
      const h = parent ? parent.clientHeight : window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas!.width = Math.round(w * dpr)
      canvas!.height = Math.round(h * dpr)
      canvas!.style.width = `${w}px`
      canvas!.style.height = `${h}px`
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function drawFrame(nowMs: number) {
      if (disposed) return
      const w = canvas!.clientWidth
      const h = canvas!.clientHeight
      if (w === 0 || h === 0) return

      const t = nowMs * 0.001
      ctx!.fillStyle = '#060504'
      ctx!.fillRect(0, 0, w, h)

      const cx = w * 0.5
      const pulse = prefersReduced ? 1 : 0.92 + 0.08 * Math.sin(t * 1.1)

      ctx!.save()
      ctx!.globalCompositeOperation = 'screen'

      // Outer molten copper atmospheric bloom around the pillar
      const outerBloom = ctx!.createRadialGradient(cx, h * 0.45, 8, cx, h * 0.45, Math.max(w, h) * 0.48)
      outerBloom.addColorStop(0, `rgba(247, 158, 117, ${0.26 * pulse})`)
      outerBloom.addColorStop(0.32, `rgba(217, 130, 54, ${0.14 * pulse})`)
      outerBloom.addColorStop(0.68, 'rgba(130, 58, 22, 0.04)')
      outerBloom.addColorStop(1, 'rgba(6, 5, 4, 0)')
      ctx!.fillStyle = outerBloom
      ctx!.fillRect(0, 0, w, h)

      // Vertical volumetric amber light column bisecting the hero
      const pillarW = Math.min(260, w * 0.28)
      const pillarGrad = ctx!.createLinearGradient(cx - pillarW, 0, cx + pillarW, 0)
      pillarGrad.addColorStop(0, 'rgba(217, 130, 54, 0)')
      pillarGrad.addColorStop(0.34, `rgba(217, 130, 54, ${0.18 * pulse})`)
      pillarGrad.addColorStop(0.47, `rgba(247, 158, 117, ${0.42 * pulse})`)
      pillarGrad.addColorStop(0.5, `rgba(255, 243, 226, ${0.65 * pulse})`)
      pillarGrad.addColorStop(0.53, `rgba(247, 158, 117, ${0.42 * pulse})`)
      pillarGrad.addColorStop(0.66, `rgba(217, 130, 54, ${0.18 * pulse})`)
      pillarGrad.addColorStop(1, 'rgba(217, 130, 54, 0)')

      ctx!.fillStyle = pillarGrad
      ctx!.fillRect(cx - pillarW, 0, pillarW * 2, h)

      // Vertical intensity taper (brightest at center-top, dissolving near bottom floor)
      const coreGrad = ctx!.createLinearGradient(0, 0, 0, h)
      coreGrad.addColorStop(0, 'rgba(255, 243, 226, 0.22)')
      coreGrad.addColorStop(0.45, 'rgba(247, 158, 117, 0.34)')
      coreGrad.addColorStop(0.88, 'rgba(217, 130, 54, 0.08)')
      coreGrad.addColorStop(1, 'rgba(6, 5, 4, 0)')
      ctx!.fillStyle = coreGrad
      ctx!.fillRect(cx - 18, 0, 36, h)

      // Undulating golden dot-wave meshes sweeping across the lower viewport
      const cols = 42
      const rows = 5
      for (let r = 0; r < rows; r++) {
        const yBase = h * (0.72 + r * 0.048)
        for (let c = 0; c <= cols; c++) {
          const nx = c / cols
          const px = nx * w
          const wave =
            Math.sin(nx * Math.PI * 3.2 + (prefersReduced ? 0 : t * 0.85) + r * 0.65) * 16 +
            Math.cos(nx * Math.PI * 5.1 - (prefersReduced ? 0 : t * 0.45) + r) * 7
          const py = yBase + wave
          const centerProximity = Math.max(0.12, 1 - Math.abs(nx - 0.5) * 1.8)
          const alpha = centerProximity * (0.48 - r * 0.07)
          ctx!.fillStyle = `rgba(247, 158, 117, ${alpha})`
          ctx!.beginPath()
          ctx!.arc(px, py, 1.35 - r * 0.14, 0, Math.PI * 2)
          ctx!.fill()
        }
      }

      // Rising ember particles
      for (const e of embers) {
        const py = prefersReduced ? e.y * h : ((e.y - t * e.vy * 18 + 10) % 1) * h
        const swayX = prefersReduced ? 0 : Math.sin(t * 0.9 + e.drift) * 14
        const px = e.x * w + swayX
        const shimmer = prefersReduced ? 0.8 : 0.45 + 0.55 * Math.sin(t * 1.7 + e.phase)
        ctx!.fillStyle = `rgba(255, 224, 190, ${e.alpha * shimmer})`
        ctx!.beginPath()
        ctx!.arc(px, py, e.r, 0, Math.PI * 2)
        ctx!.fill()
      }

      ctx!.restore()

      if (!prefersReduced) {
        rafId = requestAnimationFrame(drawFrame)
      }
    }

    resize()
    if (prefersReduced) {
      drawFrame(0)
    } else {
      rafId = requestAnimationFrame(drawFrame)
    }

    window.addEventListener('resize', resize)
    return () => {
      disposed = true
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-0"
    />
  )
}
