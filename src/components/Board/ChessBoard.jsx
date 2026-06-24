import { useCallback, useMemo } from 'react'
import { Chessboard } from 'react-chessboard'
import useGameStore from '../../store/gameStore'
import { PromotionModal } from './PromotionModal'

export function ChessBoard() {
  const {
    fen,
    chess,
    boardFlipped,
    selectedSquare,
    legalMoveSquares,
    lastMove,
    pendingPromotion,
    bestMoveArrow,
    showHint,
    gameStatus,
    gameMode,
    playerColor,
    selectSquare,
    attemptMove,
    setPendingPromotion,
  } = useGameStore()

  const isMyTurn = gameMode !== 'vs-ai' || chess.turn() === playerColor

  // Build per-square style overrides — applied to inner overlay div by react-chessboard v5
  const squareStyles = useMemo(() => {
    const styles = {}

    // Last move highlight
    if (lastMove) {
      styles[lastMove.from] = { background: 'rgba(255, 214, 0, 0.35)' }
      styles[lastMove.to]   = { background: 'rgba(255, 214, 0, 0.35)' }
    }

    // Check highlight — king square
    if (chess.isCheck()) {
      const board = chess.board()
      const turn  = chess.turn()
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const sq = board[r][c]
          if (sq && sq.type === 'k' && sq.color === turn) {
            const file = String.fromCharCode(97 + c)
            const rank = 8 - r
            styles[`${file}${rank}`] = {
              background: 'radial-gradient(circle, rgba(239,68,68,0.9) 0%, rgba(239,68,68,0.4) 60%, transparent 100%)',
            }
          }
        }
      }
    }

    // Selected square
    if (selectedSquare) {
      styles[selectedSquare] = {
        background: 'rgba(0, 212, 255, 0.5)',
        ...(styles[selectedSquare] || {}),
      }
    }

    // Legal move indicators
    legalMoveSquares.forEach(sq => {
      const hasPiece = chess.get(sq)
      styles[sq] = hasPiece
        ? { background: 'radial-gradient(circle, rgba(0,212,255,0.5) 0%, rgba(0,212,255,0.2) 60%, transparent 100%)' }
        : { background: 'radial-gradient(circle, rgba(0,212,255,0.55) 26%, transparent 27%)' }
    })

    return styles
  }, [selectedSquare, legalMoveSquares, lastMove, chess.fen()])

  // Hint arrow: react-chessboard v5 Arrow format is { startSquare, endSquare, color }
  const arrows = useMemo(() => {
    if (!showHint || !bestMoveArrow) return []
    return [{ startSquare: bestMoveArrow.from, endSquare: bestMoveArrow.to, color: '#00d4ff' }]
  }, [showHint, bestMoveArrow])

  // v5: onPieceDrop receives { piece, sourceSquare, targetSquare }
  const onPieceDrop = useCallback(({ sourceSquare, targetSquare }) => {
    if (!targetSquare) return false
    if (gameStatus !== 'playing') return false
    if (!isMyTurn) return false

    // Check for pawn promotion before attempting
    const piece = chess.get(sourceSquare)
    if (piece?.type === 'p') {
      const rank = targetSquare[1]
      if ((piece.color === 'w' && rank === '8') || (piece.color === 'b' && rank === '1')) {
        setPendingPromotion({ from: sourceSquare, to: targetSquare })
        return false
      }
    }

    const result = attemptMove(sourceSquare, targetSquare)
    return !!result && result !== 'needs-promotion'
  }, [gameStatus, isMyTurn, chess, attemptMove, setPendingPromotion])

  // v5: onSquareClick receives { piece, square }
  const onSquareClick = useCallback(({ square }) => {
    if (gameStatus !== 'playing') return
    if (!isMyTurn) return
    selectSquare(square)
  }, [gameStatus, isMyTurn, selectSquare])

  // v5: onPieceClick receives { piece, square }
  const onPieceClick = useCallback(({ square }) => {
    if (gameStatus !== 'playing') return
    if (!isMyTurn) return
    selectSquare(square)
  }, [gameStatus, isMyTurn, selectSquare])

  const handlePromotion = useCallback((piece) => {
    if (!pendingPromotion) return
    const promotionPiece = (typeof piece === 'string' ? piece : piece?.[1] ?? 'q').toLowerCase()
    attemptMove(pendingPromotion.from, pendingPromotion.to, promotionPiece)
    setPendingPromotion(null)
  }, [pendingPromotion, attemptMove, setPendingPromotion])

  return (
    <div className="relative select-none" style={{ touchAction: 'none' }}>
      <Chessboard
        options={{
          id: 'main-board',
          position: fen,
          boardOrientation: boardFlipped ? 'black' : 'white',

          // Styles
          boardStyle: {
            borderRadius: '8px',
            boxShadow: '0 0 0 2px #2a2d3d, 0 20px 60px rgba(0,0,0,0.6)',
          },
          lightSquareStyle: { backgroundColor: '#f0d9b5' },
          darkSquareStyle: { backgroundColor: '#b58863' },
          squareStyles,
          lightSquareNotationStyle: { color: 'rgba(0,0,0,0.4)', fontWeight: '600', fontSize: '11px' },
          darkSquareNotationStyle: { color: 'rgba(255,255,255,0.4)', fontWeight: '600', fontSize: '11px' },

          // Interaction
          allowDragging: gameStatus === 'playing' && isMyTurn,
          allowDrawingArrows: true,
          showNotation: true,
          animationDurationInMs: 150,
          arrows,

          // Callbacks
          onPieceDrop,
          onSquareClick,
          onPieceClick,
        }}
      />

      {pendingPromotion && (
        <PromotionModal
          color={chess.turn()}
          onSelect={handlePromotion}
          onCancel={() => setPendingPromotion(null)}
        />
      )}
    </div>
  )
}
