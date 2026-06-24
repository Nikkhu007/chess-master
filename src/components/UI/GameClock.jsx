import useGameStore from '../../store/gameStore'

function formatTime(seconds) {
  if (seconds <= 0) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export function GameClock({ color }) {
  const { chess, gameStatus, timeWhite, timeBlack, boardFlipped } = useGameStore()

  const time = color === 'w' ? timeWhite : timeBlack
  const isActive = gameStatus === 'playing' && chess.turn() === color
  const isLow = time <= 30 && time > 0
  const isDead = time <= 0

  return (
    <div
      className={`
        px-4 py-2 rounded-lg border font-mono text-xl font-bold tracking-wider
        transition-all duration-200
        ${isDead ? 'border-[#ef4444] text-[#ef4444]' :
          isLow ? 'clock-low' :
          isActive ? 'clock-active border-[#00d4ff] text-[#e8eaf0]' :
          'border-[#2a2d3d] text-[#555870]'}
        ${gameStatus !== 'playing' ? 'opacity-60' : ''}
      `}
      style={{ minWidth: 90, textAlign: 'center' }}
    >
      {formatTime(time)}
    </div>
  )
}
