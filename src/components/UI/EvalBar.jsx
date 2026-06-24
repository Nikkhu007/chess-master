import useGameStore from '../../store/gameStore'

function cpToPercent(cp, mate) {
  if (mate !== null && mate !== undefined) {
    return mate > 0 ? 95 : 5
  }
  // Sigmoid-like curve: ±500cp → near edges, 0 → 50%
  const capped = Math.max(-1000, Math.min(1000, cp))
  return 50 + (Math.atan(capped / 400) / Math.PI) * 80
}

function formatEval(cp, mate) {
  if (mate !== null && mate !== undefined) {
    return mate > 0 ? `M${mate}` : `M${Math.abs(mate)}`
  }
  const abs = Math.abs(cp) / 100
  return (cp >= 0 ? '+' : '-') + abs.toFixed(1)
}

export function EvalBar() {
  const { evaluation, mate, isEngineThinking, boardFlipped } = useGameStore()

  const whitePct = cpToPercent(evaluation, mate)
  const blackPct = 100 - whitePct
  const evalLabel = formatEval(evaluation, mate)
  const whiteAdvantage = evaluation > 0

  // When board is flipped, white is at top
  const topColor = boardFlipped ? 'white' : 'black'
  const topPct = boardFlipped ? whitePct : blackPct
  const bottomPct = boardFlipped ? blackPct : whitePct

  return (
    <div className="flex flex-col items-center gap-1 h-full">
      {/* Eval score label */}
      <div className={`text-xs font-mono font-bold ${
        isEngineThinking ? 'text-[#555870] thinking-pulse' :
        evaluation === 0 ? 'text-[#8b90a8]' :
        whiteAdvantage ? 'text-[#f0d9b5]' : 'text-[#8b90a8]'
      }`}>
        {isEngineThinking ? '...' : evalLabel}
      </div>

      {/* Bar */}
      <div
        className="relative w-4 flex-1 rounded-full overflow-hidden border border-[#2a2d3d]"
        style={{ background: '#1a1d27', minHeight: 200 }}
      >
        {/* Black portion (top) */}
        <div
          className="absolute top-0 left-0 right-0 transition-all duration-500 ease-out"
          style={{
            height: `${topPct}%`,
            background: topColor === 'black'
              ? 'linear-gradient(180deg, #2a2d3d 0%, #1a1d27 100%)'
              : 'linear-gradient(180deg, #f0d9b5 0%, #d4b896 100%)',
          }}
        />
        {/* White portion (bottom) */}
        <div
          className="absolute bottom-0 left-0 right-0 transition-all duration-500 ease-out"
          style={{
            height: `${bottomPct}%`,
            background: topColor === 'white'
              ? 'linear-gradient(180deg, #2a2d3d 0%, #1a1d27 100%)'
              : 'linear-gradient(180deg, #f0d9b5 0%, #d4b896 100%)',
          }}
        />
        {/* Center line */}
        <div
          className="absolute left-0 right-0 h-px bg-[#3a3d52] z-10"
          style={{ top: '50%' }}
        />
      </div>

      {/* Bottom label */}
      <div className="text-xs text-[#555870]">
        {isEngineThinking ? (
          <span className="thinking-pulse">⚡</span>
        ) : (
          <span style={{ fontSize: 10 }}>
            {mate !== null ? (mate > 0 ? '♔' : '♚') : ''}
          </span>
        )}
      </div>
    </div>
  )
}
