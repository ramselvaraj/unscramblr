import { memo } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { useGameStore } from "../../store/gameStore"
import { DefaultCanvas } from "./DefaultCanvas"
import { ZenCanvas } from "./ZenCanvas"

function ParticleBackgroundImpl() {
  const zenMode = useGameStore((s) => s.zenMode)

  return (
    <div className="pointer-events-none absolute inset-0 -z-10">
      <AnimatePresence mode="wait">
        {zenMode ? (
          <motion.div
            key="zen"
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } }}
            exit={{ opacity: 0, transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] } }}
          >
            <ZenCanvas />
          </motion.div>
        ) : (
          <motion.div
            key="default"
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.75, ease: [0.16, 1, 0.3, 1] } }}
            exit={{ opacity: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }}
          >
            <DefaultCanvas />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const ParticleBackground = memo(ParticleBackgroundImpl)
export default ParticleBackground

