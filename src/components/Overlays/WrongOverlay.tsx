import type React from "react"
import { motion } from "framer-motion"
import { useEffect, useMemo, useState } from "react"

type Props = {
  anchorRef: React.RefObject<HTMLElement>
  motionMult: number
}

export function WrongOverlay({ anchorRef, motionMult }: Props) {
  const [origin, setOrigin] = useState<{ x: number; y: number }>({ x: window.innerWidth / 2, y: window.innerHeight / 2 })
  const ease = useMemo<[number, number, number, number]>(() => [0.16, 1, 0.3, 1], [])

  useEffect(() => {
    const rect = anchorRef.current?.getBoundingClientRect()
    if (!rect) return
    setOrigin({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })
  }, [anchorRef])

  return (
    <motion.div
      className="pointer-events-none absolute inset-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.12 * motionMult, ease } }}
      exit={{ opacity: 0, transition: { duration: 0.4 * motionMult, ease } }}
    >
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.2 * motionMult, ease } }}
        exit={{ opacity: 0, transition: { duration: 0.35 * motionMult, ease } }}
        style={{
          boxShadow: "inset 0 0 80px rgba(255,61,90,0.14), inset 0 0 140px rgba(255,61,90,0.10)",
        }}
      />

      <svg className="absolute inset-0 h-full w-full">
        {[0, 1, 2].map((i) => (
          <motion.circle
            key={i}
            cx={origin.x}
            cy={origin.y}
            r={0}
            fill="none"
            stroke="rgba(255,61,90,0.35)"
            strokeWidth={2}
            initial={{ opacity: 0.0, r: 0 }}
            animate={{
              opacity: [0, 0.55, 0],
              r: [0, 120 + i * 70],
              transition: { duration: (0.58 + i * 0.12) * motionMult, ease },
            }}
          />
        ))}
      </svg>
    </motion.div>
  )
}

