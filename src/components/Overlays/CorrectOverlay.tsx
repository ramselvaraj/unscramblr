import type React from "react"
import { motion } from "framer-motion"
import { useEffect, useMemo, useRef } from "react"

type Props = {
  anchorRef: React.RefObject<HTMLElement>
  motionMult: number
}

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  size: number
  hue: number
}

export function CorrectOverlay({ anchorRef, motionMult }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const particlesRef = useRef<Particle[]>([])

  const ease = useMemo<[number, number, number, number]>(() => [0.16, 1, 0.3, 1], [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = Math.min(1.5, window.devicePixelRatio || 1)
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr)
      canvas.height = Math.floor(window.innerHeight * dpr)
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const rect = anchorRef.current?.getBoundingClientRect()
    const ox = rect ? rect.left + rect.width / 2 : window.innerWidth / 2
    const oy = rect ? rect.top + rect.height * 0.45 : window.innerHeight / 2

    const particles: Particle[] = []
    const count = 140
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2
      const sp = 2.4 + Math.random() * 7.8
      particles.push({
        x: ox,
        y: oy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - (1.6 + Math.random() * 2.2),
        life: 1,
        size: 1.2 + Math.random() * 3.2,
        hue: 160 + Math.random() * 40,
      })
    }

    particlesRef.current = particles

    const start = performance.now()
    const tick = () => {
      const t = (performance.now() - start) / (900 * motionMult)
      const fade = Math.max(0, 1 - t)

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)

      // glow pulse
      const glowR = 30 + t * 220
      const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, glowR)
      g.addColorStop(0, `rgba(0,229,192,${0.22 * fade})`)
      g.addColorStop(0.5, `rgba(0,185,255,${0.12 * fade})`)
      g.addColorStop(1, "rgba(0,0,0,0)")
      ctx.fillStyle = g
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight)

      ctx.globalCompositeOperation = "lighter"
      for (const p of particlesRef.current) {
        p.vy += 0.08
        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.985
        p.vy *= 0.985
        p.life *= 0.972
        const alpha = p.life * fade
        if (alpha < 0.01) continue
        ctx.fillStyle = `hsla(${p.hue}, 95%, 65%, ${alpha})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalCompositeOperation = "source-over"

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    window.addEventListener("resize", resize)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
      window.removeEventListener("resize", resize)
    }
  }, [anchorRef, motionMult])

  return (
    <motion.div
      className="pointer-events-none absolute inset-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.2 * motionMult, ease } }}
      exit={{ opacity: 0, transition: { duration: 0.45 * motionMult, ease } }}
    >
      <canvas ref={canvasRef} className="absolute inset-0" />
      <motion.div
        className="absolute inset-0 grid place-items-center"
        initial={{ opacity: 0, scale: 0.8, filter: "blur(12px)" }}
        animate={{
          opacity: 1,
          scale: 1,
          filter: "blur(0px)",
          transition: { duration: 0.42 * motionMult, ease },
        }}
        exit={{ opacity: 0, scale: 1.02, filter: "blur(12px)", transition: { duration: 0.38 * motionMult, ease } }}
      >
        <div
          className="glass px-7 py-4 text-center"
          style={{
            borderRadius: 999,
            borderColor: "rgba(0,229,192,0.45)",
            boxShadow: "0 0 48px rgba(0,229,192,0.22), 0 0 80px rgba(0,185,255,0.14), var(--shadow)",
          }}
        >
          <div
            style={{
              fontFamily: "var(--font-display)",
              letterSpacing: "0.18em",
              textShadow: "0 0 30px rgba(0,229,192,0.22)",
            }}
            className="text-sm md:text-base"
          >
            ✓ CORRECT
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

