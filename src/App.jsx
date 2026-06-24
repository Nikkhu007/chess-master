import { useEffect } from 'react'
import { ChessBoard } from './components/Board/ChessBoard'
import { MoveHistory } from './components/UI/MoveHistory'
import { EvalBar } from './components/UI/EvalBar'
import { CapturedPieces } from './components/UI/CapturedPieces'
import { GameClock } from './components/UI/GameClock'
import { ControlPanel } from './components/UI/ControlPanel'
import { OpeningBadge } from './components/UI/OpeningBadge'
import { EngineLines } from './components/UI/EngineLines'
import { NewGameModal } from './components/UI/NewGameModal'
import { GameResult } from './components/UI/GameResult'
import { GameAnalysis } from './components/Analysis/GameAnalysis'
import { useStockfish } from './hooks/useStockfish'
import { useGameClock } from './hooks/useGameClock'
import useGameStore from './store/gameStore'

function App() {
  const { engineReady, requestHint, analyzeGame } = useStockfish()
  useGameClock()

  const { gameStatus, gameMode, playerColor, boardFlipped, chess, isAnalyzing } = useGameStore()

  // Determine which color goes on top vs bottom based on board orientation
  // In standard view (white at bottom), black is on top
  // When flipped, white is on top
  const topColor = boardFlipped ? 'w' : 'b'
  const bottomColor = boardFlipped ? 'b' : 'w'

  const topLabel = topColor === 'w' ? 'White ♔' : 'Black ♚'
  const bottomLabel = bottomColor === 'w' ? 'White ♔' : 'Black ♚'

  const isUntimed = useGameStore(s => s.timeControl?.time >= 99999)

  return (
    <div className="min-h-screen bg-[#0d0f14] flex flex-col">
      {/* Header */}
      <header className="flex-shrink-0 px-4 py-3 border-b border-[#1a1d27] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">♟</span>
          <span className="font-bold text-[#e8eaf0] tracking-tight">Chess<span className="text-[#00d4ff]">Master</span></span>
        </div>
        <div className="flex items-center gap-3 text-xs text-[#555870]">
          {!engineReady && (
            <span className="thinking-pulse text-[#f59e0b]">⚡ Loading engine...</span>
          )}
          {engineReady && (
            <span className="text-[#22c55e]">✓ Stockfish ready</span>
          )}
          <OpeningBadge />
        </div>
      </header>

      {/* Main content — stacks vertically on mobile, side-by-side on desktop */}
      <div className="flex-1 flex main-layout items-start justify-center gap-3 p-3">

        {/* Board column */}
        <div className="flex flex-col items-center gap-2 flex-shrink-0">
          <PlayerRow color={topColor} label={topLabel} isUntimed={isUntimed} />

          {/* Board + eval bar */}
          <div className="flex items-stretch gap-2">
            <div className="board-container">
              <ChessBoard />
            </div>
            <div className="flex flex-col items-center py-1 flex-shrink-0" style={{ width: 22 }}>
              <EvalBar />
            </div>
          </div>

          <PlayerRow color={bottomColor} label={bottomLabel} isUntimed={isUntimed} />
        </div>

        {/* Right column: controls + move history + engine lines */}
        <div className="right-panel flex flex-col gap-3">
          <ControlPanel onRequestHint={requestHint} onAnalyzeGame={analyzeGame} />
          <div className="glass p-3 flex-1 flex flex-col min-h-0" style={{ minHeight: 120 }}>
            <MoveHistory />
          </div>
          <div className="glass p-3 flex-shrink-0">
            <EngineLines />
          </div>
        </div>
      </div>

      {/* Modals */}
      <NewGameModal />
      <GameResult onAnalyzeGame={analyzeGame} />
      <GameAnalysis />
    </div>
  )
}

function PlayerRow({ color, label, isUntimed }) {
  return (
    <div className="flex items-center justify-between w-full" style={{ maxWidth: 560 }}>
      <div className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-[#e8eaf0]">{label}</span>
        <CapturedPieces color={color} />
      </div>
      {!isUntimed && <GameClock color={color} />}
    </div>
  )
}

export default App
