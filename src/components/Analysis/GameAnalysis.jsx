import useGameStore from '../../store/gameStore'
import { EvalGraph } from './EvalGraph'

const CLASS_SYMBOLS = {
  brilliant: { sym: '!!', color: '#00e5ff', label: 'Brilliant' },
  excellent: { sym: '!', color: '#22c55e', label: 'Excellent' },
  good: { sym: '✓', color: '#555870', label: 'Good' },
  inaccuracy: { sym: '?!', color: '#f59e0b', label: 'Inaccuracy' },
  mistake: { sym: '?', color: '#fb923c', label: 'Mistake' },
  blunder: { sym: '??', color: '#ef4444', label: 'Blunder' },
}

function countBy(arr, key) {
  return arr.reduce((acc, item) => {
    const val = item[key]
    acc[val] = (acc[val] || 0) + 1
    return acc
  }, {})
}

export function GameAnalysis() {
  const { analysisData, showAnalysis, toggleAnalysis, history, jumpToMove, moveIndex, isAnalyzing } = useGameStore()

  if (!showAnalysis) return null

  if (isAnalyzing) {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center modal-backdrop">
        <div className="glass p-8 flex flex-col items-center gap-4">
          <div className="text-3xl thinking-pulse">🔍</div>
          <p className="text-[#e8eaf0] font-semibold">Analyzing game...</p>
          <p className="text-[#8b90a8] text-sm">Stockfish is reviewing each position</p>
        </div>
      </div>
    )
  }

  if (!analysisData) return null

  const whiteMoves = analysisData.filter(m => m.color === 'w')
  const blackMoves = analysisData.filter(m => m.color === 'b')

  const whiteStats = countBy(whiteMoves, 'classification')
  const blackStats = countBy(blackMoves, 'classification')

  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center modal-backdrop p-2 sm:p-4">
      <div className="glass w-full max-w-2xl max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#2a2d3d] flex-shrink-0">
          <h2 className="text-lg font-bold text-[#e8eaf0]">Game Analysis</h2>
          <button onClick={toggleAnalysis} className="text-[#555870] hover:text-[#8b90a8] text-xl">✕</button>
        </div>

        <div className="overflow-y-auto flex-1 p-4 space-y-4">
          {/* Eval graph */}
          <div>
            <h3 className="text-xs text-[#555870] uppercase tracking-wider mb-2">Evaluation Graph</h3>
            <EvalGraph analysisData={analysisData} />
          </div>

          {/* Accuracy summary */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'White ♔', stats: whiteStats, moves: whiteMoves },
              { label: 'Black ♚', stats: blackStats, moves: blackMoves },
            ].map(({ label, stats, moves }) => (
              <div key={label} className="bg-[#13151c] rounded-lg p-3 border border-[#2a2d3d]">
                <div className="text-sm font-semibold text-[#e8eaf0] mb-2">{label}</div>
                {Object.entries(CLASS_SYMBOLS).map(([cls, { sym, color, label: clsLabel }]) => {
                  const count = stats[cls] || 0
                  if (count === 0 && cls === 'good') return null
                  return (
                    <div key={cls} className="flex items-center justify-between text-xs mb-0.5">
                      <span style={{ color }}>{sym} {clsLabel}</span>
                      <span className="text-[#8b90a8] font-mono">{count}</span>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>

          {/* Move-by-move */}
          <div>
            <h3 className="text-xs text-[#555870] uppercase tracking-wider mb-2">Move Review</h3>
            <div className="space-y-1">
              {analysisData.map((entry, i) => {
                if (entry.classification === 'good') return null
                const cls = CLASS_SYMBOLS[entry.classification]
                const moveNum = Math.floor(i / 2) + 1
                const isWhite = entry.color === 'w'
                return (
                  <button
                    key={i}
                    onClick={() => jumpToMove(i)}
                    className={`w-full text-left flex items-center gap-2 p-2 rounded-lg text-xs
                      border transition-all
                      ${moveIndex === i
                        ? 'border-[#00d4ff] bg-[rgba(0,212,255,0.08)]'
                        : 'border-[#2a2d3d] hover:border-[#3a3d52] bg-[#13151c]'}
                    `}
                  >
                    <span className="text-[#555870] w-8 flex-shrink-0">
                      {moveNum}{isWhite ? '.' : '…'}
                    </span>
                    <span className="font-mono text-[#e8eaf0] w-16 flex-shrink-0">
                      {entry.san}
                    </span>
                    <span style={{ color: cls.color }} className="font-bold w-6 flex-shrink-0">
                      {cls.sym}
                    </span>
                    <span style={{ color: cls.color }} className="flex-shrink-0">
                      {cls.label}
                    </span>
                    {entry.bestMove && entry.bestMove !== entry.from + entry.to && (
                      <span className="text-[#555870] ml-auto text-[10px]">
                        Best: {entry.bestMove}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
