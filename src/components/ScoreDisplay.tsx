import { animate, motion, useAnimationControls, useMotionValue, useTransform } from "framer-motion"
import { useEffect, useMemo } from "react"
import { useGameStore } from "../store/gameStore"

export function ScoreDisplay() {
  const correct = useGameStore((s) => s.correct)
  const attempted = useGameStore((s) => s.attempted)
  const zenMode = useGameStore((s) => s.zenMode)

  const controls = useAnimationControls()
  const mvCorrect = useMotionValue(0)
  const mvAttempted = useMotionValue(0)
  const dCorrect = useTransform(mvCorrect, (v) => Math.round(v))
  const dAttempted = useTransform(mvAttempted, (v) => Math.max(1, Math.round(v)))

  useEffect(() => {
    const a1 = animate(mvCorrect, correct, { type: "spring", stiffness: 520, damping: 32, mass: 0.9 })
    const a2 = animate(mvAttempted, Math.max(1, attempted), { type: "spring", stiffness: 520, damping: 34, mass: 0.9 })
    return () => {
      a1.stop()
      a2.stop()
    }
  }, [attempted, correct, mvAttempted, mvCorrect])

  useEffect(() => {
    void controls.start({
      scale: [1, 1.07, 1],
      transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
    })
  }, [attempted, controls, correct])

  const label = useMemo(() => (zenMode ? "score" : "score"), [zenMode])

  return (
    <motion.div
      className="glass glass--innerGlow px-4 py-2"
      initial={false}
      animate={controls}
      style={{ borderRadius: 999 }}
    >
      <div className="flex items-baseline gap-2">
        <div
          className="text-[10px] tracking-[0.22em]"
          style={{ fontFamily: "var(--font-display)", color: "var(--fg-muted)" }}
        >
          {label.toUpperCase()}
        </div>
        <div className="text-sm md:text-[15px]" style={{ fontFamily: "var(--font-display)", letterSpacing: "0.06em" }}>
          <motion.span>{dCorrect}</motion.span>
          <span className="opacity-60">/</span>
          <motion.span>{dAttempted}</motion.span>
        </div>
      </div>
    </motion.div>
  )
}

