import { motion } from "framer-motion"
import { useMemo } from "react"

type Props = {
  progress: number
  timeLeftMs: number
}

export function Timer({ progress, timeLeftMs }: Props) {
  const size = 46
  const stroke = 4
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const dash = c * progress
  const isFinal = timeLeftMs <= 5000

  const label = useMemo(() => {
    const s = Math.ceil(timeLeftMs / 1000)
    return Number.isFinite(s) ? String(Math.max(0, s)) : "—"
  }, [timeLeftMs])

  return (
    <div className="grid place-items-center">
      <motion.svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ overflow: "visible" }}
        animate={
          isFinal
            ? {
                scale: [1, 1.06, 1],
                filter: ["blur(0px)", "blur(0px)", "blur(0px)"],
                transition: { duration: 0.85, repeat: Infinity, ease: [0.2, 0.9, 0.25, 1] },
              }
            : { scale: 1 }
        }
      >
        <defs>
          <filter id="timerGlow">
            <feGaussianBlur stdDeviation="2.2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="rgba(255,255,255,0.10)"
          strokeWidth={stroke}
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={isFinal ? "rgba(255,61,90,0.95)" : "rgba(0,229,192,0.95)"}
          strokeWidth={stroke}
          fill="transparent"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          filter="url(#timerGlow)"
        />
      </motion.svg>
      <div
        className="-mt-9 text-[11px] tracking-[0.18em]"
        style={{
          fontFamily: "var(--font-display)",
          color: "color-mix(in oklab, var(--fg) 80%, transparent)",
        }}
      >
        {label}
      </div>
    </div>
  )
}

