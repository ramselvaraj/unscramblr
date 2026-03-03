import { AnimatePresence, motion, useAnimationControls } from "framer-motion"
import gsap from "gsap"
import { useEffect, useMemo, useRef, useState } from "react"
import { useTimer } from "../hooks/useTimer"
import { useWordGame } from "../hooks/useWordGame"
import { useGameStore } from "../store/gameStore"
import { ScrambledWord } from "./ScrambledWord"
import { Timer } from "./Timer"
import { ScoreDisplay } from "./ScoreDisplay"
import { ZenToggle } from "./ZenToggle"
import { CorrectOverlay } from "./Overlays/CorrectOverlay"
import { WrongOverlay } from "./Overlays/WrongOverlay"

export function GameBoard() {
  const overlay = useGameStore((s) => s.overlay)
  const eventId = useGameStore((s) => s.eventId)
  const zenMode = useGameStore((s) => s.zenMode)
  const revealAnswer = useGameStore((s) => s.revealAnswer)

  const { scrambledWord, input, motionMult, handleChange, handleKeyDown } = useWordGame()
  const { progress, timeLeftMs, timerEnabled } = useTimer()

  const inputRef = useRef<HTMLInputElement | null>(null)
  const wordRef = useRef<HTMLDivElement | null>(null)

  // Keystroke pulse
  const pulseControls = useAnimationControls()
  const [pulseSeq, setPulseSeq] = useState(0)

  useEffect(() => {
    void pulseControls.start({
      scale: [1, 1.04, 1],
      transition: { duration: 0.28 * motionMult, ease: [0.16, 1, 0.3, 1] },
    })
  }, [motionMult, pulseControls, pulseSeq])

  // Wrong answer sequence (GSAP shake + border flash)
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    if (overlay !== "wrong") return

    const tl = gsap.timeline()
    tl.to(el, {
      x: 10,
      duration: 0.06 * motionMult,
      ease: "power2.inOut",
      yoyo: true,
      repeat: 5,
    })
      .to(
        el,
        {
          boxShadow:
            "0 0 0 2px rgba(255,61,90,0.22), 0 0 26px rgba(255,61,90,0.22), inset 0 0 0 1px rgba(255,61,90,0.25)",
          borderColor: "rgba(255,61,90,0.75)",
          duration: 0.14 * motionMult,
          ease: "power3.out",
        },
        "<",
      )
      .to(el, {
        boxShadow: "",
        borderColor: "",
        duration: 0.42 * motionMult,
        ease: "power3.out",
      })

    return () => {
      tl.kill()
      gsap.set(el, { x: 0 })
    }
  }, [motionMult, overlay, eventId])

  // Correct answer sequence (border flash + dissolve)
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    if (overlay !== "correct") return

    const tl = gsap.timeline()
    tl.to(el, {
      borderColor: "rgba(0,229,192,0.9)",
      boxShadow: "0 0 0 2px rgba(0,229,192,0.22), 0 0 34px rgba(0,229,192,0.22)",
      duration: 0.16 * motionMult,
      ease: "power3.out",
    }).to(el, {
      filter: "blur(1.6px)",
      opacity: 0.2,
      duration: 0.42 * motionMult,
      ease: "power2.out",
    })

    return () => {
      tl.kill()
      gsap.set(el, { opacity: 1, filter: "none" })
    }
  }, [motionMult, overlay, eventId])

  // Autofocus for quick play
  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true })
  }, [])

  const layoutEase = useMemo<[number, number, number, number]>(() => [0.16, 1, 0.3, 1], [])
  const pressure = timerEnabled && !zenMode && timeLeftMs > 0 && timeLeftMs <= 8000
  const pressureT = pressure ? 1 - Math.max(0, Math.min(1, timeLeftMs / 8000)) : 0

  return (
    <motion.div
      className="mx-auto flex h-full w-full max-w-6xl flex-col px-4 py-5 md:px-7 md:py-7"
      animate={
        pressure
          ? {
              scale: 1 + pressureT * 0.04,
              y: [0, pressureT * 4, 0],
              filter: `blur(${pressureT * 1.3}px)`,
              transition: {
                duration: 0.9 - pressureT * 0.25,
                repeat: Infinity,
                ease: [0.2, 0.9, 0.25, 1],
              },
            }
          : { scale: 1, y: 0, filter: "none" }
      }
    >
      {pressure && (
        <motion.div
          className="pointer-events-none absolute inset-0 z-0"
          initial={{ opacity: 0 }}
          animate={{
            opacity: 0.15 + pressureT * 0.3,
            transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
          }}
          style={{
            backgroundImage:
              "radial-gradient(circle at 50% 0%, rgba(255,255,255,0.02), transparent 55%), radial-gradient(circle at 50% 100%, rgba(0,0,0,0.85), transparent 55%)",
            mixBlendMode: "multiply",
          }}
        />
      )}
      <div className="relative z-10 mb-4 flex items-start justify-end gap-3 md:mb-6">
        <ScoreDisplay />
      </div>

      <div className="relative z-10 flex flex-1 items-center justify-center py-6 md:py-10">
        <div className="relative w-full max-w-2xl">
          <motion.div
            layout
            transition={{ duration: 0.8 * motionMult, ease: layoutEase }}
            className="glass glass--innerGlow relative overflow-hidden px-5 py-6 md:px-7 md:py-8"
            animate={
              pressure
                ? {
                    scale: [1, 0.996 - pressureT * 0.004, 1],
                    rotateZ: [0, (pressureT * 0.7) as number, 0],
                    transition: { duration: 0.72, repeat: Infinity, ease: [0.2, 0.9, 0.25, 1] },
                  }
                : { scale: 1, rotateZ: 0 }
            }
          >
            {pressure && (
              <motion.div
                className="pointer-events-none absolute inset-0"
                initial={false}
                animate={{
                  opacity: 0.18 + pressureT * 0.32,
                  filter: ["blur(0px)", `blur(${2 + pressureT * 6}px)`, "blur(0px)"],
                  backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"],
                  transition: { duration: 1.1 - pressureT * 0.35, repeat: Infinity, ease: [0.16, 1, 0.3, 1] },
                }}
                style={{
                  backgroundImage:
                    "radial-gradient(120% 80% at 30% 20%, rgba(255,61,90,0.35), transparent 60%), radial-gradient(110% 90% at 70% 60%, rgba(255,61,90,0.22), transparent 62%), linear-gradient(180deg, rgba(255,61,90,0.10), transparent 40%, rgba(255,61,90,0.08))",
                  backgroundSize: "140% 140%",
                  mixBlendMode: "multiply",
                }}
              />
            )}
            <div className="absolute inset-0 opacity-60 [mask-image:radial-gradient(60%_55%_at_50%_20%,black,transparent)]">
              <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[color:var(--accent)] blur-[90px] opacity-25" />
              <div className="absolute -right-24 -bottom-28 h-72 w-72 rounded-full bg-[color:var(--accent-2)] blur-[110px] opacity-20" />
            </div>

            <div ref={wordRef} className="relative">
              <ScrambledWord word={scrambledWord} overlay={overlay} eventId={eventId} motionMult={motionMult} />
            </div>

            <div className="relative mt-6 md:mt-7">
              <motion.div animate={pulseControls}>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => {
                    setPulseSeq((s) => s + 1)
                    handleChange(e.target.value)
                  }}
                  onKeyDown={handleKeyDown}
                  spellCheck={false}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="none"
                  placeholder={zenMode ? "breathe… then type" : "type to unscramble"}
                  className="premium-input w-full px-4 py-3 text-[16px] tracking-tight md:px-5 md:py-4 md:text-[18px]"
                  style={{
                    fontFamily: "var(--font-body)",
                    transition: `opacity ${420 * motionMult}ms cubic-bezier(0.16,1,0.3,1)`,
                  }}
                />
              </motion.div>

              <div className="mt-4 flex flex-row items-center gap-4">
                <ZenToggle />
                <AnimatePresence mode="popLayout">
                  {timerEnabled && (
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 8, filter: "blur(8px)" }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        filter: "blur(0px)",
                        transition: { duration: 0.8 * motionMult, ease: layoutEase },
                      }}
                      exit={{
                        opacity: 0,
                        y: 10,
                        filter: "blur(10px)",
                        transition: { duration: 0.6 * motionMult, ease: layoutEase },
                      }}
                    >
                      <Timer progress={progress} timeLeftMs={timeLeftMs} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="mt-3 space-y-1.5 text-xs tracking-wide text-[color:var(--fg-muted)] md:text-sm">
                <div style={{ fontFamily: "var(--font-body)" }}>
                  No submit button. Match instantly. Enter shakes on wrong. Esc reshuffles. Tab skips (penalty + reveal).
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <span className="rounded-full border border-[color:var(--panel-border)] bg-[color:var(--panel)] px-2 py-0.5 text-[10px] uppercase tracking-[0.16em]">
                    <span className="mr-1 opacity-70">Esc</span> reshuffle
                  </span>
                  <span className="rounded-full border border-[color:var(--panel-border)] bg-[color:var(--panel)] px-2 py-0.5 text-[10px] uppercase tracking-[0.16em]">
                    <span className="mr-1 opacity-70">Enter</span> check
                  </span>
                  <span className="rounded-full border border-[color:var(--panel-border)] bg-[color:var(--panel)] px-2 py-0.5 text-[10px] uppercase tracking-[0.16em]">
                    <span className="mr-1 opacity-70">Tab</span> skip&nbsp;(-1)
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          <AnimatePresence>
            {overlay === "correct" && (
              <CorrectOverlay key={`c-${eventId}`} anchorRef={wordRef} motionMult={motionMult} />
            )}
            {overlay === "wrong" && <WrongOverlay key={`w-${eventId}`} anchorRef={inputRef} motionMult={motionMult} />}
            {overlay === "time" && (
              <motion.div
                key={`t-${eventId}`}
                className="pointer-events-none absolute inset-0 grid place-items-center"
                initial={{ opacity: 0, scale: 0.98, filter: "blur(10px)" }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  filter: "blur(0px)",
                  transition: { duration: 0.35 * motionMult, ease: layoutEase },
                }}
                exit={{
                  opacity: 0,
                  scale: 1.02,
                  filter: "blur(10px)",
                  transition: { duration: 0.45 * motionMult, ease: layoutEase },
                }}
              >
                <div
                  className="glass px-6 py-4 text-center"
                  style={{
                    borderRadius: 999,
                    boxShadow: "0 0 34px rgba(255,61,90,0.16), var(--shadow)",
                    borderColor: "rgba(255,61,90,0.35)",
                  }}
                >
                  <div style={{ fontFamily: "var(--font-display)" }} className="text-lg tracking-[0.14em]">
                    TIME
                  </div>
                </div>
              </motion.div>
            )}
            {overlay === "skip" && (
              <motion.div
                key={`s-${eventId}`}
                className="pointer-events-none absolute inset-0 grid place-items-center"
                initial={{ opacity: 0, scale: 0.98, filter: "blur(10px)" }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  filter: "blur(0px)",
                  transition: { duration: 0.28 * motionMult, ease: layoutEase },
                }}
                exit={{
                  opacity: 0,
                  scale: 1.02,
                  filter: "blur(10px)",
                  transition: { duration: 0.4 * motionMult, ease: layoutEase },
                }}
              >
                <div
                  className="glass px-6 py-4 text-center"
                  style={{
                    borderRadius: 18,
                    boxShadow: "0 0 34px rgba(15,23,42,0.12), var(--shadow)",
                    borderColor: "color-mix(in oklab, var(--panel-border) 60%, transparent)",
                    minWidth: 220,
                  }}
                >
                  <div style={{ fontFamily: "var(--font-display)" }} className="text-sm tracking-[0.18em] opacity-80">
                    SKIP
                  </div>
                  <div
                    style={{ fontFamily: "var(--font-display)" }}
                    className="mt-1 text-lg tracking-[0.12em] text-[color:var(--fg)]"
                  >
                    {revealAnswer?.toUpperCase()}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  )
}

