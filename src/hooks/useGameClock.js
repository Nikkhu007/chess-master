import { useEffect, useRef } from 'react'
import useGameStore from '../store/gameStore'

export function useGameClock() {
  const intervalRef = useRef(null)
  const { chess, gameStatus, timeWhite, timeBlack, setTimeWhite, setTimeBlack, timeLoss } = useGameStore()

  useEffect(() => {
    if (gameStatus !== 'playing') {
      clearInterval(intervalRef.current)
      return
    }

    intervalRef.current = setInterval(() => {
      const turn = chess.turn()
      if (turn === 'w') {
        const next = timeWhite - 1
        if (next <= 0) {
          clearInterval(intervalRef.current)
          timeLoss('w')
        } else {
          setTimeWhite(next)
        }
      } else {
        const next = timeBlack - 1
        if (next <= 0) {
          clearInterval(intervalRef.current)
          timeLoss('b')
        } else {
          setTimeBlack(next)
        }
      }
    }, 1000)

    return () => clearInterval(intervalRef.current)
  }, [gameStatus, chess.turn(), timeWhite, timeBlack])
}
