import { useMemo } from 'react'
import useGameStore from '../../store/gameStore'

function cpToY(cp, height) {
  // Positive cp = white advantage = top of graph
  const pct = 0.5 - (Math.atan(cp / 400) / Math.PI) * 0.8
  return pct * height
}

export function EvalGraph({ analysisData }) {
  const { moveIndex, jumpToMove } = useGameStore()

  const W = 500
  const H = 100

  const points = useMemo(() => {
    if (!analysisData || analysisData.length === 0) return []
    return analysisData.map((d, i) => ({
      x: ((i + 1) / analysisData.length) * W,
      y: cpToY(d.evalAfter ?? 0, H),
      cp: d.evalAfter,
      index: i,
    }))
  }, [analysisData])

  if (points.length === 0) return null

  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ')

  // Fill: above midline = white, below = black
  const fillWhite = pathD + ` L${W},${H / 2} L0,${H / 2} Z`
  const fillBlack = pathD + ` L${W},0 L0,0 Z`

  const active = moveIndex >= 0 && moveIndex < points.length ? points[moveIndex] : null

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full cursor-crosshair"
        style={{ height: 80 }}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          const x = ((e.clientX - rect.left) / rect.width) * W
          const idx = Math.round((x / W) * analysisData.length) - 1
          const clamped = Math.max(0, Math.min(analysisData.length - 1, idx))
          jumpToMove(clamped)
        }}
      >
        {/* Background */}
        <rect x={0} y={0} width={W} height={H} fill="#13151c" />

        {/* Black advantage fill */}
        <path d={fillBlack} fill="rgba(42,45,61,0.6)" clipPath="url(#clip-top)" />
        {/* White advantage fill */}
        <path d={fillWhite} fill="rgba(240,217,181,0.25)" clipPath="url(#clip-bottom)" />

        <defs>
          <clipPath id="clip-top">
            <rect x={0} y={0} width={W} height={H / 2} />
          </clipPath>
          <clipPath id="clip-bottom">
            <rect x={0} y={H / 2} width={W} height={H / 2} />
          </clipPath>
        </defs>

        {/* Middle line */}
        <line x1={0} y1={H / 2} x2={W} y2={H / 2} stroke="#3a3d52" strokeWidth={1} />

        {/* Eval line */}
        <path d={pathD} fill="none" stroke="#00d4ff" strokeWidth={1.5} strokeLinejoin="round" />

        {/* Active marker */}
        {active && (
          <circle
            cx={active.x}
            cy={active.y}
            r={4}
            fill="#00d4ff"
            stroke="#0d0f14"
            strokeWidth={2}
          />
        )}
      </svg>
    </div>
  )
}
