const PIECES = [
  { piece: 'q', label: '♛', name: 'Queen' },
  { piece: 'r', label: '♜', name: 'Rook' },
  { piece: 'b', label: '♝', name: 'Bishop' },
  { piece: 'n', label: '♞', name: 'Knight' },
]

const WHITE_PIECES = {
  q: '♕', r: '♖', b: '♗', n: '♘',
}
const BLACK_PIECES = {
  q: '♛', r: '♜', b: '♝', n: '♞',
}

export function PromotionModal({ color, onSelect, onCancel }) {
  const pieces = color === 'w' ? WHITE_PIECES : BLACK_PIECES

  return (
    <div
      className="absolute inset-0 flex items-center justify-center z-50 modal-backdrop rounded-lg"
      onClick={onCancel}
    >
      <div
        className="glass p-4 flex gap-3"
        onClick={e => e.stopPropagation()}
      >
        <p className="text-xs text-[#8b90a8] mb-2 absolute -top-6 left-0 w-full text-center">
          Promote to:
        </p>
        {Object.entries(pieces).map(([key, symbol]) => (
          <button
            key={key}
            onClick={() => onSelect(key)}
            className="w-14 h-14 text-4xl flex items-center justify-center rounded-lg
              bg-[#1e2230] border border-[#2a2d3d] hover:border-[#00d4ff] hover:bg-[rgba(0,212,255,0.1)]
              transition-all duration-150 cursor-pointer"
            title={PIECES.find(p => p.piece === key)?.name}
          >
            {symbol}
          </button>
        ))}
      </div>
    </div>
  )
}
