import useGameStore from '../../store/gameStore'

const WHITE_SYMBOLS = { p: '♙', n: '♘', b: '♗', r: '♖', q: '♕' }
const BLACK_SYMBOLS = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛' }

const PIECE_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9 }

function PieceTray({ pieces, symbols, color }) {
  const counts = {}
  pieces.forEach(p => { counts[p] = (counts[p] || 0) + 1 })

  const sorted = Object.entries(counts).sort(
    ([a], [b]) => (PIECE_VALUES[b] || 0) - (PIECE_VALUES[a] || 0)
  )

  if (sorted.length === 0) return null

  return (
    <div className="flex items-center gap-0.5 flex-wrap">
      {sorted.map(([piece, count]) => (
        <span key={piece} className="flex items-center">
          {Array.from({ length: count }).map((_, i) => (
            <span
              key={i}
              className="piece-tray-item"
              style={{
                color: color === 'white' ? '#f0d9b5' : '#4a3728',
                textShadow: color === 'white'
                  ? '0 1px 3px rgba(0,0,0,0.8)'
                  : '0 1px 3px rgba(0,0,0,0.5), 0 0 1px #000',
                fontSize: 16,
                lineHeight: 1,
                marginLeft: i > 0 ? -6 : 0,
              }}
            >
              {symbols[piece]}
            </span>
          ))}
        </span>
      ))}
    </div>
  )
}

function materialScore(pieces) {
  return pieces.reduce((sum, p) => sum + (PIECE_VALUES[p] || 0), 0)
}

export function CapturedPieces({ color }) {
  const { capturedByWhite, capturedByBlack } = useGameStore()

  const capturedByThisColor = color === 'w' ? capturedByWhite : capturedByBlack
  const capturedByOpponent = color === 'w' ? capturedByBlack : capturedByWhite

  const myScore = materialScore(capturedByThisColor)
  const theirScore = materialScore(capturedByOpponent)
  const advantage = myScore - theirScore

  const displayPieces = capturedByThisColor
  const symbols = color === 'w' ? BLACK_SYMBOLS : WHITE_SYMBOLS // white captures black pieces

  return (
    <div className="flex items-center gap-2 min-h-[20px]">
      <PieceTray
        pieces={displayPieces}
        symbols={symbols}
        color={color === 'w' ? 'black' : 'white'}
      />
      {advantage > 0 && (
        <span className="text-xs text-[#8b90a8] font-mono">+{advantage}</span>
      )}
    </div>
  )
}
