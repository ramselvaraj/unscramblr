import { create } from "zustand"
import { WORDS } from "../data/words"

export type OverlayKind = "none" | "correct" | "wrong" | "time" | "skip"

export type GameState = {
  words: string[]
  currentIndex: number
  currentWord: string
  scrambledWord: string
  input: string

  correct: number
  attempted: number

  durationMs: number
  timeLeftMs: number
  timerEnabled: boolean

  zenMode: boolean
  overlay: OverlayKind
  revealAnswer: string | null
  eventId: number
}

export type GameActions = {
  init: () => void
  setInput: (value: string) => void
  clearInput: () => void
  setScrambledWord: (value: string) => void
  setOverlay: (overlay: OverlayKind) => void
  setRevealAnswer: (value: string | null) => void
  markSkip: (opts: { penalty: boolean; answer: string }) => void
  bumpEvent: () => void
  nextWord: () => void
  markCorrect: () => void
  markWrong: () => void
  skipWord: (opts?: { penalty?: boolean; reason?: OverlayKind }) => void
  timeExpired: () => void
  setTimeLeftMs: (ms: number) => void
  resetTimer: () => void
  toggleZen: () => void
}

function shuffle<T>(arr: T[]) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export const useGameStore = create<GameState & GameActions>((set, get) => ({
  words: [],
  currentIndex: 0,
  currentWord: "",
  scrambledWord: "",
  input: "",

  correct: 0,
  attempted: 0,

  durationMs: 30_000,
  timeLeftMs: 30_000,
  timerEnabled: true,

  zenMode: false,
  overlay: "none",
  revealAnswer: null,
  eventId: 0,

  init: () => {
    const words = shuffle([...WORDS])
    set({
      words,
      currentIndex: 0,
      currentWord: words[0] ?? "",
      scrambledWord: "",
      input: "",
      correct: 0,
      attempted: 0,
      overlay: "none",
      revealAnswer: null,
      eventId: 0,
      timeLeftMs: get().durationMs,
    })
  },

  setInput: (value) => set({ input: value }),
  clearInput: () => set({ input: "" }),
  setScrambledWord: (value) => set({ scrambledWord: value }),
  setOverlay: (overlay) => set({ overlay }),
  setRevealAnswer: (value) => set({ revealAnswer: value }),
  markSkip: ({ penalty, answer }) => {
    set({
      attempted: get().attempted + (penalty ? 1 : 0),
      overlay: "skip",
      revealAnswer: answer,
      input: "",
      eventId: get().eventId + 1,
    })
  },
  bumpEvent: () => set({ eventId: get().eventId + 1 }),

  nextWord: () => {
    const { words, currentIndex } = get()
    const nextIndex = (currentIndex + 1) % Math.max(1, words.length)
    set({
      currentIndex: nextIndex,
      currentWord: words[nextIndex] ?? "",
      scrambledWord: "",
      input: "",
      overlay: "none",
      revealAnswer: null,
      eventId: get().eventId + 1,
      timeLeftMs: get().durationMs,
    })
  },

  markCorrect: () => {
    set({
      correct: get().correct + 1,
      attempted: get().attempted + 1,
      overlay: "correct",
      revealAnswer: null,
      eventId: get().eventId + 1,
    })
  },

  markWrong: () => {
    set({
      attempted: get().attempted + 1,
      overlay: "wrong",
      revealAnswer: null,
      eventId: get().eventId + 1,
    })
  },

  skipWord: (opts) => {
    const reason = opts?.reason ?? "none"
    const penalty = opts?.penalty ?? false
    set({
      attempted: get().attempted + (penalty ? 1 : 0),
      overlay: reason,
      revealAnswer: null,
      eventId: get().eventId + 1,
    })
    get().nextWord()
  },

  timeExpired: () => {
    set({
      attempted: get().attempted + 1,
      overlay: "time",
      revealAnswer: null,
      input: "",
      eventId: get().eventId + 1,
      timeLeftMs: 0,
    })
  },

  setTimeLeftMs: (ms) => set({ timeLeftMs: Math.max(0, ms) }),
  resetTimer: () => set({ timeLeftMs: get().durationMs }),

  toggleZen: () => {
    const zenMode = !get().zenMode
    set({
      zenMode,
      timerEnabled: !zenMode,
      overlay: "none",
      revealAnswer: null,
      eventId: get().eventId + 1,
      timeLeftMs: get().durationMs,
    })
  },
}))

