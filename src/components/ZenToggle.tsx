import { AnimatePresence, motion } from "framer-motion"
import { useMemo, useRef } from "react"
import { useSound } from "../hooks/useSound"
import { useGameStore } from "../store/gameStore"

export function ZenToggle() {
  const zenMode = useGameStore((s) => s.zenMode)
  const toggleZen = useGameStore((s) => s.toggleZen)
  const btnRef = useRef<HTMLButtonElement | null>(null)
  const { playToggle } = useSound()

  const ease = useMemo<[number, number, number, number]>(() => [0.16, 1, 0.3, 1], [])

  return (
    <div className="relative">
      <motion.button
        ref={btnRef}
        type="button"
        onClick={() => {
          playToggle()
          toggleZen()
        }}
        className="glass glass--innerGlow relative overflow-hidden px-4 py-2"
        style={{ borderRadius: 999 }}
        whileTap={{ scale: 0.98 }}
      >
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={zenMode ? "zen" : "default"}
            className="relative z-10 flex items-center gap-2"
            initial={{ opacity: 0, rotateX: -90, y: 6, filter: "blur(8px)" }}
            animate={{ opacity: 1, rotateX: 0, y: 0, filter: "blur(0px)", transition: { duration: 0.6, ease } }}
            exit={{ opacity: 0, rotateX: 90, y: -6, filter: "blur(10px)", transition: { duration: 0.5, ease } }}
            style={{ transformStyle: "preserve-3d" }}
          >
            <span
              className="text-[10px] tracking-[0.22em]"
              style={{ fontFamily: "var(--font-display)", color: "var(--fg-muted)" }}
            >
              ZEN MODE
            </span>
            <span
              className="text-xs"
              style={{
                fontFamily: "var(--font-display)",
                letterSpacing: "0.08em",
                color: zenMode ? "color-mix(in oklab, var(--fg) 88%, transparent)" : "var(--accent)",
                textShadow: zenMode ? "none" : "0 0 16px rgba(0,229,192,0.22)",
              }}
            >
              {zenMode ? "ON" : "OFF"}
            </span>
          </motion.div>
        </AnimatePresence>

        <motion.div
          aria-hidden
          className="absolute inset-0"
          initial={false}
          animate={{
            clipPath: zenMode ? "circle(140% at 20% 50%)" : "circle(0% at 20% 50%)",
            transition: { duration: 1.2, ease },
          }}
          style={{
            background:
              "radial-gradient(120% 120% at 20% 50%, rgba(240,244,248,0.95), rgba(240,244,248,0.65), rgba(240,244,248,0.15))",
          }}
        />
      </motion.button>
    </div>
  )
}

