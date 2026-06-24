import { useCallback, useRef } from 'react'
import useGameStore from '../../store/gameStore'

function IconBtn({ title, onClick, children, danger = false, disabled = false }) {
  return (
    <button
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={`
        flex flex-col items-center gap-1 px-2 py-2 rounded-lg text-xs transition-all duration-150
        ${disabled ? 'opacity-30 cursor-not-allowed' :
          danger
            ? 'text-[#ef4444] border border-[rgba(239,68,68,0.3)] hover:bg-[rgba(239,68,68,0.1)]'
            : 'text-[#8b90a8] border border-[#2a2d3d] hover:border-[#00d4ff] hover:text-[#00d4ff] hover:bg-[rgba(0,212,255,0.05)]'
        }
      `}
    >
      <span className="text-lg leading-none">{children}</span>
      <span className="text-[9px] leading-none">{title}</span>
    </button>
  )
}

export function ControlPanel({ onRequestHint, onAnalyzeGame }) {
  const {
    history,
    moveIndex,
    gameStatus,
    gameMode,
    undoMove,
    redoMove,
    flipBoard,
    openNewGameModal,
    resignGame,
    offerDraw,
    hideHint,
    showHint,
    getPgn,
    loadPgn,
    isAnalyzing,
    toggleAnalysis,
    analysisData,
  } = useGameStore()

  const fileInputRef = useRef(null)

  const handleExportPgn = useCallback(() => {
    const pgn = getPgn()
    if (!pgn) return
    const blob = new Blob([pgn], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `chess-game-${Date.now()}.pgn`
    a.click()
    URL.revokeObjectURL(url)
  }, [getPgn])

  const handleImportPgn = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleFileChange = useCallback((e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const pgn = ev.target?.result
      if (typeof pgn === 'string') loadPgn(pgn)
    }
    reader.readAsText(file)
    e.target.value = ''
  }, [loadPgn])

  const handleHint = useCallback(() => {
    if (showHint) {
      hideHint()
    } else {
      onRequestHint?.()
    }
  }, [showHint, hideHint, onRequestHint])

  const canUndo = moveIndex >= 0
  const canRedo = moveIndex < history.length - 1
  const isPlaying = gameStatus === 'playing'
  const hasGame = history.length > 0

  return (
    <div className="flex flex-col gap-3">
      {/* Main action */}
      <button
        onClick={openNewGameModal}
        className="btn-primary w-full flex items-center justify-center gap-2"
      >
        <span>♟</span> New Game
      </button>

      {/* Game controls row 1 */}
      <div className="flex gap-1.5 justify-center flex-wrap">
        <IconBtn title="Undo" onClick={undoMove} disabled={!canUndo}>⟵</IconBtn>
        <IconBtn title="Redo" onClick={redoMove} disabled={!canRedo}>⟶</IconBtn>
        <IconBtn title="Flip" onClick={flipBoard}>⇅</IconBtn>
        <IconBtn
          title={showHint ? 'Hide' : 'Hint'}
          onClick={handleHint}
          disabled={!isPlaying}
        >
          💡
        </IconBtn>
      </div>

      {/* Game controls row 2 */}
      <div className="flex gap-1.5 justify-center flex-wrap">
        <IconBtn
          title="Analyze"
          onClick={onAnalyzeGame}
          disabled={!hasGame || isAnalyzing}
        >
          {isAnalyzing ? '⏳' : '🔍'}
        </IconBtn>
        <IconBtn title="Export" onClick={handleExportPgn} disabled={!hasGame}>📤</IconBtn>
        <IconBtn title="Import" onClick={handleImportPgn}>📥</IconBtn>
        {analysisData && (
          <IconBtn title="Review" onClick={toggleAnalysis}>📊</IconBtn>
        )}
      </div>

      {/* Danger zone */}
      {isPlaying && (
        <div className="flex gap-1.5 justify-center">
          <IconBtn title="Resign" onClick={resignGame} danger>🏳️</IconBtn>
          <IconBtn title="Draw" onClick={offerDraw} danger>🤝</IconBtn>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".pgn,.txt"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  )
}
