import { useEffect, useMemo, useRef } from "react"
import { useSound } from "./useSound"
import { useGameStore } from "../store/gameStore"

export function useTimer() {
  const timerEnabled = useGameStore((s) => s.timerEnabled)
  const durationMs = useGameStore((s) => s.durationMs)
  const timeLeftMs = useGameStore((s) => s.timeLeftMs)
  const zenMode = useGameStore((s) => s.zenMode)

  const setTimeLeftMs = useGameStore((s) => s.setTimeLeftMs)
  const resetTimer = useGameStore((s) => s.resetTimer)
  const timeExpired = useGameStore((s) => s.timeExpired)
  const nextWord = useGameStore((s) => s.nextWord)

  const { playHeartRate } = useSound()

  const motionMult = useMemo(() => (zenMode ? 1.8 : 1), [zenMode])

  const rafRef = useRef<number | null>(null)
  const startRef = useRef<number>(0)
  const startLeftRef = useRef<number>(durationMs)
  const expiredRef = useRef(false)
  const lastSecondRef = useRef<number | null>(null)

  useEffect(() => {
    if (!timerEnabled) return
    expiredRef.current = false
    startRef.current = performance.now()
    startLeftRef.current = timeLeftMs

    const tick = () => {
      const now = performance.now()
      const elapsed = now - startRef.current
      const nextLeft = Math.max(0, startLeftRef.current - elapsed)
      setTimeLeftMs(nextLeft)
      if (nextLeft <= 8000 && nextLeft > 0) {
        const sec = Math.ceil(nextLeft / 1000)
        if (lastSecondRef.current !== sec) {
          lastSecondRef.current = sec
          const intensity = 1 - Math.max(0, Math.min(1, nextLeft / 8000))
          playHeartRate(intensity)
        }
      }
      if (nextLeft <= 0 && !expiredRef.current) {
        expiredRef.current = true
        timeExpired()
        window.setTimeout(() => {
          resetTimer()
          nextWord()
        }, 520 * motionMult)
        return
      }
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [motionMult, nextWord, resetTimer, setTimeLeftMs, timeExpired, timeLeftMs, timerEnabled])

  const progress = durationMs <= 0 ? 0 : Math.max(0, Math.min(1, timeLeftMs / durationMs))

  return { timeLeftMs, durationMs, progress, timerEnabled }
}

