import useGameStore from '../../store/gameStore'

const RESULT_TEXT = {
  checkmate: (winner) => winner === 'w' ? 'White wins by checkmate!' : 'Black wins by checkmate!',
  stalemate: () => 'Draw by stalemate',
  draw: () => 'Draw',
  'draw agreement': () => 'Draw by agreement',
  resignation: (winner) => winner === 'w' ? 'White wins — Black resigned' : 'Black wins — White resigned',
  time: (winner) => winner === 'w' ? 'White wins on time!' : 'Black wins on time!',
}

export function GameResult({ onAnalyzeGame }) {
  const { gameStatus, gameResult, openNewGameModal, history, toggleAnalysis, analysisData, isAnalyzing, showAnalysis } = useGameStore()

  if (gameStatus !== 'ended' || !gameResult || showAnalysis) return null

  const text = RESULT_TEXT[gameResult.reason]?.(gameResult.winner) ?? 'Game over'

  const handleReview = () => {
    if (analysisData) {
      toggleAnalysis()
    } else {
      onAnalyzeGame?.()
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center modal-backdrop">
      <div className="glass p-8 flex flex-col items-center gap-4 max-w-sm w-full mx-4">
        <div className="text-5xl">
          {gameResult.winner === 'w' ? '♔' : gameResult.winner === 'b' ? '♚' : '🤝'}
        </div>
        <h2 className="text-xl font-bold text-[#e8eaf0] text-center">{text}</h2>
        <p className="text-sm text-[#8b90a8] capitalize">{gameResult.reason}</p>

        <div className="flex gap-2 w-full mt-2">
          <button onClick={openNewGameModal} className="btn-primary flex-1">
            New Game
          </button>
          {history.length > 0 && (
            <button
              onClick={handleReview}
              disabled={isAnalyzing}
              className="btn-ghost flex-1 disabled:opacity-50"
            >
              {isAnalyzing ? 'Analyzing...' : 'Review'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
