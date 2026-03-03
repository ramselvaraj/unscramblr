import { useCallback, useRef } from "react"

type SoundBank = {
  correct: () => void
  wrong: () => void
  tick: () => void
  type: () => void
  toggle: () => void
  heart: (intensity01: number) => void
  skip: () => void
}

function createBank(ctx: AudioContext): SoundBank {
  const now = () => ctx.currentTime

  const playTone = (opts: {
    type: OscillatorType
    freq: number
    dur: number
    gain: number
    detune?: number
    sweep?: number
  }) => {
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = opts.type
    osc.frequency.setValueAtTime(opts.freq, now())
    if (opts.sweep) {
      osc.frequency.linearRampToValueAtTime(opts.freq + opts.sweep, now() + opts.dur)
    }
    if (typeof opts.detune === "number") osc.detune.value = opts.detune
    g.gain.setValueAtTime(0.0001, now())
    g.gain.exponentialRampToValueAtTime(opts.gain, now() + 0.006)
    g.gain.exponentialRampToValueAtTime(0.0001, now() + opts.dur)
    osc.connect(g)
    g.connect(ctx.destination)
    osc.start()
    osc.stop(now() + opts.dur + 0.02)
  }

  return {
    correct: () => {
      // retro terminal "accept" bleep
      playTone({ type: "square", freq: 840, dur: 0.12, gain: 0.022, sweep: 120 })
      setTimeout(() => playTone({ type: "square", freq: 980, dur: 0.09, gain: 0.018, sweep: 80 }), 40)
    },
    wrong: () => {
      // short descending error chirp
      playTone({ type: "sawtooth", freq: 260, dur: 0.14, gain: 0.02, sweep: -120 })
      setTimeout(() => playTone({ type: "square", freq: 190, dur: 0.12, gain: 0.016, sweep: -90 }), 55)
    },
    tick: () => {
      // subtle UI tick
      playTone({ type: "square", freq: 620, dur: 0.05, gain: 0.01 })
    },
    type: () => {
      // very soft key click
      playTone({ type: "square", freq: 980, dur: 0.03, gain: 0.006, sweep: -120 })
    },
    toggle: () => {
      // mode toggle blip
      playTone({ type: "square", freq: 520, dur: 0.09, gain: 0.016, sweep: 90 })
    },
    heart: (intensity01) => {
      // increasing heart-rate pressure pulses (two quick thumps)
      const t = Math.max(0, Math.min(1, intensity01))
      const base = 180 + t * 140
      const g = 0.012 + t * 0.012
      playTone({ type: "square", freq: base, dur: 0.06, gain: g, sweep: 30 })
      setTimeout(() => playTone({ type: "square", freq: base + 110, dur: 0.045, gain: g * 0.85, sweep: 20 }), 90 - t * 35)
    },
    skip: () => {
      // skip whoosh
      playTone({ type: "sawtooth", freq: 260, dur: 0.08, gain: 0.014, sweep: 80 })
    },
  }
}

export function useSound() {
  const ctxRef = useRef<AudioContext | null>(null)
  const bankRef = useRef<SoundBank | null>(null)

  const ensure = useCallback(async () => {
    if (typeof window === "undefined") return null
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    if (!ctxRef.current) ctxRef.current = new AudioCtx()
    if (ctxRef.current.state !== "running") await ctxRef.current.resume()
    if (!bankRef.current) bankRef.current = createBank(ctxRef.current)
    return bankRef.current
  }, [])

  const playCorrect = useCallback(() => {
    void ensure().then((b) => b?.correct())
  }, [ensure])

  const playWrong = useCallback(() => {
    void ensure().then((b) => b?.wrong())
  }, [ensure])

  const playTick = useCallback(() => {
    void ensure().then((b) => b?.tick())
  }, [ensure])

  const playType = useCallback(() => {
    void ensure().then((b) => b?.type())
  }, [ensure])

  const playToggle = useCallback(() => {
    void ensure().then((b) => b?.toggle())
  }, [ensure])

  const playHeartRate = useCallback((intensity01: number) => {
    void ensure().then((b) => b?.heart(intensity01))
  }, [ensure])

  const playSkip = useCallback(() => {
    void ensure().then((b) => b?.skip())
  }, [ensure])

  return { playCorrect, playWrong, playTick, playType, playToggle, playHeartRate, playSkip }
}

