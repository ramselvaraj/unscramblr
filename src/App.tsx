import { useEffect, useMemo, useRef } from "react"
import { motion, useMotionValue, useSpring } from "framer-motion"
import ParticleBackground from "./components/ParticleBackground"
import { GameBoard } from "./components/GameBoard"
import { useGameStore } from "./store/gameStore"

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

export default function App() {
  const zenMode = useGameStore((s) => s.zenMode)
  const correct = useGameStore((s) => s.correct)
  const attempted = useGameStore((s) => s.attempted)

  const rootRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    document.documentElement.dataset.theme = zenMode ? "zen" : "default"
  }, [zenMode])

  useEffect(() => {
    document.title = `Jumble — ${correct}/${Math.max(1, attempted)}`
  }, [attempted, correct])

  // Custom cursor (hidden on coarse pointers by CSS)
  const mx = useMotionValue(-100)
  const my = useMotionValue(-100)
  const ringX = useSpring(mx, { stiffness: 340, damping: 28, mass: 0.7 })
  const ringY = useSpring(my, { stiffness: 340, damping: 28, mass: 0.7 })

  useEffect(() => {
    const el = rootRef.current
    if (!el) return

    const onMove = (e: PointerEvent) => {
      const x = clamp(e.clientX, 0, window.innerWidth)
      const y = clamp(e.clientY, 0, window.innerHeight)
      mx.set(x)
      my.set(y)
    }

    el.addEventListener("pointermove", onMove)
    return () => el.removeEventListener("pointermove", onMove)
  }, [mx, my])

  const cursorSize = useMemo(() => (zenMode ? 16 : 10), [zenMode])

  return (
    <div ref={rootRef} className="relative h-full w-full overflow-hidden">
      <div className="scanlines absolute inset-0">
        <ParticleBackground />
      </div>

      <div className="pointer-events-none absolute inset-0 z-40 hidden md:block">
        <motion.div
          className="absolute"
          style={{
            x: mx,
            y: my,
            translateX: "-50%",
            translateY: "-50%",
            width: cursorSize,
            height: cursorSize,
            borderRadius: 9999,
            background: "var(--cursor-dot)",
            filter: zenMode ? "blur(0.6px)" : "none",
            mixBlendMode: zenMode ? "soft-light" : "screen",
          }}
        />
        <motion.div
          className="absolute"
          style={{
            x: ringX,
            y: ringY,
            translateX: "-50%",
            translateY: "-50%",
            width: zenMode ? 44 : 30,
            height: zenMode ? 44 : 30,
            borderRadius: 9999,
            border: zenMode ? "1px solid rgba(255,255,255,0.55)" : "1px solid var(--cursor-ring)",
            boxShadow: zenMode
              ? "0 0 24px rgba(255,255,255,0.22)"
              : "0 0 22px rgba(0,229,192,0.22)",
            backdropFilter: zenMode ? "blur(8px)" : "none",
          }}
        />
      </div>

      <div className="relative z-10 h-full w-full">
        <GameBoard />
      </div>
    </div>
  )
}
