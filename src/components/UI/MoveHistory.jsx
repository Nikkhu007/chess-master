import { useEffect, useRef } from 'react'
import useGameStore from '../../store/gameStore'

const CLASS_SYMBOLS = {
  brilliant: '!!',
  excellent: '!',
  good: '',
  inaccuracy: '?!',
  mistake: '?',
  blunder: '??',
}
const CLASS_COLORS = {
  brilliant: '#00e5ff',
  excellent: '#22c55e',
  good: '',
  inaccuracy: '#f59e0b',
  mistake: '#fb923c',
  blunder: '#ef4444',
}

export function MoveHistory() {
  const { history, moveIndex, jumpToMove, analysisData } = useGameStore()
  const listRef = useRef(null)
  const activeRef = useRef(null)

  // Scroll active move into view
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [moveIndex])

  if (history.length === 0) {
    return (
      <div className="flex flex-col h-full">
        <h3 className="text-xs font-semibold text-[#555870] uppercase tracking-wider mb-2">Moves</h3>
        <div className="flex-1 flex items-center justify-center">
          <p className="text-[#555870] text-sm">Game not started</p>
        </div>
      </div>
    )
  }

  // Group into pairs (white + black)
  const pairs = []
  for (let i = 0; i < history.length; i += 2) {
    pairs.push({
      moveNum: Math.floor(i / 2) + 1,
      white: { move: history[i], index: i },
      black: history[i + 1] ? { move: history[i + 1], index: i + 1 } : null,
    })
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      <h3 className="text-xs font-semibold text-[#555870] uppercase tracking-wider mb-2 flex-shrink-0">
        Moves
        <span className="ml-2 text-[#3a3d52]">({moveIndex + 1})</span>
      </h3>
      <div
        ref={listRef}
        className="flex-1 overflow-y-auto min-h-0 font-mono text-sm"
        style={{ scrollbarWidth: 'thin' }}
      >
        {pairs.map(({ moveNum, white, black }) => (
          <div key={moveNum} className="flex items-stretch text-xs">
            <span className="w-7 text-[#3a3d52] flex-shrink-0 flex items-center py-0.5">
              {moveNum}.
            </span>
            <MoveCell
              entry={white}
              isActive={moveIndex === white.index}
              analysisEntry={analysisData?.[white.index]}
              onClick={() => jumpToMove(white.index)}
              ref={moveIndex === white.index ? activeRef : null}
            />
            {black ? (
              <MoveCell
                entry={black}
                isActive={moveIndex === black.index}
                analysisEntry={analysisData?.[black.index]}
                onClick={() => jumpToMove(black.index)}
                ref={moveIndex === black.index ? activeRef : null}
              />
            ) : (
              <div className="flex-1" />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

import { forwardRef } from 'react'

const MoveCell = forwardRef(function MoveCell({ entry, isActive, analysisEntry, onClick }, ref) {
  const sym = analysisEntry ? CLASS_SYMBOLS[analysisEntry.classification] : ''
  const col = analysisEntry ? CLASS_COLORS[analysisEntry.classification] : ''

  return (
    <button
      ref={ref}
      onClick={onClick}
      className={`flex-1 text-left px-1.5 py-0.5 rounded transition-colors duration-100 move-item ${
        isActive ? 'active' : 'text-[#c8cad4] hover:text-[#e8eaf0]'
      }`}
    >
      {entry.move.san}
      {sym && (
        <span
          className="ml-0.5 font-bold text-xs"
          style={{ color: col || '#8b90a8' }}
        >
          {sym}
        </span>
      )}
    </button>
  )
})
