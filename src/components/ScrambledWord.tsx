import { motion } from "framer-motion"
import gsap from "gsap"
import { useEffect, useMemo, useRef } from "react"
import type { OverlayKind } from "../store/gameStore"

type Props = {
  word: string
  overlay: OverlayKind
  eventId: number
  motionMult: number
}

function rand(min: number, max: number) {
  return min + Math.random() * (max - min)
}

export function ScrambledWord({ word, overlay, eventId, motionMult }: Props) {
  const letters = useMemo(() => word.split(""), [word])
  const containerRef = useRef<HTMLDivElement | null>(null)

  // Idle float (each tile gets its own sinusoid)
  useEffect(() => {
    const root = containerRef.current
    if (!root) return
    const tiles = Array.from(root.querySelectorAll<HTMLElement>("[data-tile]"))
    if (!tiles.length) return

    const tl = gsap.timeline({ repeat: -1, yoyo: true })
    tiles.forEach((t, i) => {
      tl.to(
        t,
        {
          y: rand(-4, -10),
          rotateZ: rand(-1.2, 1.2),
          duration: rand(2.1, 3.8) * motionMult,
          ease: "sine.inOut",
        },
        i * 0.08,
      )
    })

    return () => {
      tl.kill()
      gsap.set(tiles, { y: 0, rotateZ: 0 })
    }
  }, [eventId, motionMult, word])

  // Correct burst (GSAP “physics-ish” scatter + scale-to-zero)
  useEffect(() => {
    const root = containerRef.current
    if (!root) return
    if (overlay !== "correct") return
    const tiles = Array.from(root.querySelectorAll<HTMLElement>("[data-tile]"))
    if (!tiles.length) return

    gsap.killTweensOf(tiles)
    const tl = gsap.timeline()
    tl.to(tiles, {
      x: () => rand(-80, 80),
      y: () => rand(-60, 40),
      rotateZ: () => rand(-28, 28),
      scale: () => rand(0.6, 1.05),
      duration: 0.28 * motionMult,
      ease: "power3.out",
      stagger: { each: 0.02, from: "center" },
    }).to(tiles, {
      scale: 0,
      opacity: 0,
      duration: 0.26 * motionMult,
      ease: "power2.in",
      stagger: { each: 0.018, from: "random" },
    })

    return () => {
      tl.kill()
    }
  }, [eventId, motionMult, overlay])

  return (
    <div className="select-none text-center">
      <div
        ref={containerRef}
        className="mx-auto flex max-w-full flex-wrap items-center justify-center gap-2 md:gap-2.5"
        style={{ perspective: 900 }}
      >
        {letters.map((ch, i) => (
          <motion.div
            key={`${ch}-${i}-${word}`}
            data-tile
            initial={{ y: -26, opacity: 0, rotateX: 22, scale: 0.96 }}
            animate={{
              y: 0,
              opacity: 1,
              rotateX: 0,
              scale: 1,
              transition: {
                type: "spring",
                stiffness: 420,
                damping: 30,
                mass: 0.9,
                delay: i * 0.055 * motionMult,
              },
            }}
            className="grid h-12 w-12 place-items-center md:h-14 md:w-14"
            style={{
              borderRadius: "var(--tile-radius)",
              background: "color-mix(in oklab, var(--panel-strong) 88%, transparent)",
              border: "1px solid color-mix(in oklab, var(--panel-border) 72%, transparent)",
              boxShadow:
                "inset 0 0 0 1px color-mix(in oklab, var(--panel-inner) 70%, transparent), 0 18px 40px rgba(0,0,0,0.22)",
              transformStyle: "preserve-3d",
            }}
          >
            <div
              className="leading-none"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "1.45rem",
                fontWeight: 700,
                letterSpacing: "0.02em",
                textTransform: "uppercase",
                textShadow: "0 0 10px rgba(0,0,0,0.55)",
              }}
            >
              {ch}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

