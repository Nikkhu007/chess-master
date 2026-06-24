import useGameStore from '../../store/gameStore'

function formatCp(cp, mate) {
  if (mate !== null && mate !== undefined) {
    return `M${Math.abs(mate)}`
  }
  const abs = Math.abs(cp) / 100
  return (cp >= 0 ? '+' : '') + abs.toFixed(2)
}

export function EngineLines() {
  const { engineLines, isEngineThinking } = useGameStore()

  if (engineLines.length === 0 && !isEngineThinking) return null

  return (
    <div className="space-y-1">
      <h3 className="text-xs font-semibold text-[#555870] uppercase tracking-wider mb-2">
        Engine Lines
      </h3>
      {isEngineThinking && engineLines.length === 0 ? (
        <div className="text-xs text-[#555870] thinking-pulse">Calculating...</div>
      ) : (
        engineLines.slice(0, 3).map((line, i) => (
          <div
            key={i}
            className="flex items-center gap-2 text-xs font-mono px-2 py-1 rounded
              bg-[#13151c] border border-[#2a2d3d]"
          >
            <span
              className={`w-12 font-bold flex-shrink-0 ${
                (line.cp ?? 0) > 0 ? 'text-[#f0d9b5]' :
                (line.cp ?? 0) < 0 ? 'text-[#8b90a8]' : 'text-[#555870]'
              }`}
            >
              {formatCp(line.cp, line.mate)}
            </span>
            <span className="text-[#555870] flex-shrink-0">{i + 1}.</span>
            <span className="text-[#8b90a8] truncate">
              {line.san ?? line.uci ?? '—'}
            </span>
          </div>
        ))
      )}
    </div>
  )
}
