import type React from "react"
import { useCallback, useEffect, useMemo } from "react"
import { useSound } from "./useSound"
import { WORDS } from "../data/words"
import { useGameStore } from "../store/gameStore"

function scramble(word: string) {
  const chars = word.split("")
  if (chars.length <= 1) return word

  for (let tries = 0; tries < 10; tries++) {
    for (let i = chars.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[chars[i], chars[j]] = [chars[j], chars[i]]
    }
    const candidate = chars.join("")
    if (candidate.toLowerCase() !== word.toLowerCase()) return candidate
  }
  return word
}

export function useWordGame() {
  const currentWord = useGameStore((s) => s.currentWord)
  const scrambledWord = useGameStore((s) => s.scrambledWord)
  const input = useGameStore((s) => s.input)
  const zenMode = useGameStore((s) => s.zenMode)

  const init = useGameStore((s) => s.init)
  const setInput = useGameStore((s) => s.setInput)
  const clearInput = useGameStore((s) => s.clearInput)
  const setScrambledWord = useGameStore((s) => s.setScrambledWord)
  const markSkip = useGameStore((s) => s.markSkip)
  const markCorrect = useGameStore((s) => s.markCorrect)
  const markWrong = useGameStore((s) => s.markWrong)
  const nextWord = useGameStore((s) => s.nextWord)
  const { playCorrect, playWrong, playType, playSkip, playTick } = useSound()

  const motionMult = useMemo(() => (zenMode ? 1.8 : 1), [zenMode])

  const validAnswers = useMemo(() => {
    if (!currentWord) return []
    const key = currentWord.split("").sort().join("")
    return WORDS.filter((w) => w.length === currentWord.length && w.split("").sort().join("") === key)
  }, [currentWord])

  useEffect(() => {
    init()
  }, [init])

  useEffect(() => {
    if (!currentWord) return
    setScrambledWord(scramble(currentWord))
  }, [currentWord, setScrambledWord])

  const isCorrect = useCallback(
    (value: string) => {
      const v = value.trim().toLowerCase()
      if (!v) return false
      return validAnswers.some((w) => w.toLowerCase() === v)
    },
    [validAnswers],
  )

  const triggerAdvance = useCallback(
    (afterMs: number) => {
      window.setTimeout(() => nextWord(), Math.max(0, afterMs))
    },
    [nextWord],
  )

  const handleChange = useCallback(
    (value: string) => {
      setInput(value)
      if (value) {
        playType()
      }
      if (!currentWord) return
      if (isCorrect(value)) {
        markCorrect()
        playCorrect()
        triggerAdvance(650 * motionMult)
      }
    },
    [currentWord, isCorrect, markCorrect, motionMult, playCorrect, playType, setInput, triggerAdvance],
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        if (!isCorrect(input)) {
          markWrong()
          playWrong()
          window.setTimeout(() => clearInput(), 420 * motionMult)
        }
        return
      }

      if (e.key === "Escape") {
        e.preventDefault()
        clearInput()
        if (currentWord) {
          playTick()
          setScrambledWord(scramble(currentWord))
        }
        return
      }

      if (e.key === "Tab") {
        e.preventDefault()
        playSkip()
        if (currentWord) {
          markSkip({ penalty: true, answer: currentWord })
          window.setTimeout(() => nextWord(), 900 * motionMult)
        } else {
          window.setTimeout(() => nextWord(), 300 * motionMult)
        }
        return
      }
    },
    [clearInput, currentWord, input, isCorrect, markSkip, markWrong, motionMult, nextWord, playSkip, playTick, playWrong, setScrambledWord],
  )

  return {
    currentWord,
    scrambledWord,
    input,
    motionMult,
    handleChange,
    handleKeyDown,
  }
}

