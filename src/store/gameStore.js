import { create } from 'zustand'
import { Chess } from 'chess.js'
import { detectOpening } from '../utils/openings'
import { playSound } from '../utils/sounds'

const INITIAL_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

function recalculateCaptures(history) {
  const byWhite = []
  const byBlack = []
  history.forEach(m => {
    if (m.captured) {
      if (m.color === 'w') byWhite.push(m.captured)
      else byBlack.push(m.captured)
    }
    // En passant capture isn't shown as captured in flags but piece is 'p'
    if (m.flags && m.flags.includes('e')) {
      if (m.color === 'w') byWhite.push('p')
      else byBlack.push('p')
    }
  })
  return { byWhite, byBlack }
}

function buildHistoryWithFens(verboseMoves) {
  const temp = new Chess()
  return verboseMoves.map(move => {
    temp.move(move)
    return {
      san: move.san,
      fen: temp.fen(),
      from: move.from,
      to: move.to,
      flags: move.flags,
      piece: move.piece,
      captured: move.captured,
      promotion: move.promotion,
      color: move.color,
    }
  })
}

const useGameStore = create((set, get) => ({
  chess: new Chess(),
  fen: INITIAL_FEN,
  history: [],
  moveIndex: -1,

  gameMode: 'vs-ai',
  playerColor: 'w',
  aiSkillLevel: 10,

  boardFlipped: false,
  selectedSquare: null,
  legalMoveSquares: [],
  lastMove: null,
  pendingPromotion: null,

  evaluation: 0,
  mate: null,
  engineLines: [],
  isEngineThinking: false,
  bestMoveArrow: null,
  showHint: false,

  gameStatus: 'idle',
  gameResult: null,

  currentOpening: null,

  analysisData: null,
  isAnalyzing: false,
  showAnalysis: false,

  timeControl: { time: 600, increment: 0 },
  timeWhite: 600,
  timeBlack: 600,

  capturedByWhite: [],
  capturedByBlack: [],

  showNewGameModal: true,

  initGame: ({ gameMode, playerColor, aiSkillLevel, timeControl, startFen }) => {
    const chess = startFen ? new Chess(startFen) : new Chess()
    const fen = chess.fen()
    const time = timeControl?.time ?? 600
    set({
      chess,
      fen,
      history: [],
      moveIndex: -1,
      gameMode: gameMode ?? 'vs-ai',
      playerColor: playerColor ?? 'w',
      aiSkillLevel: aiSkillLevel ?? 10,
      boardFlipped: playerColor === 'b',
      selectedSquare: null,
      legalMoveSquares: [],
      lastMove: null,
      pendingPromotion: null,
      evaluation: 0,
      mate: null,
      engineLines: [],
      isEngineThinking: false,
      bestMoveArrow: null,
      showHint: false,
      gameStatus: 'playing',
      gameResult: null,
      currentOpening: null,
      analysisData: null,
      isAnalyzing: false,
      showAnalysis: false,
      timeControl: timeControl ?? { time: 600, increment: 0 },
      timeWhite: time,
      timeBlack: time,
      capturedByWhite: [],
      capturedByBlack: [],
      showNewGameModal: false,
    })
  },

  selectSquare: (square) => {
    const { chess, selectedSquare, legalMoveSquares, gameStatus, gameMode, playerColor } = get()
    if (gameStatus !== 'playing') return

    // In vs-ai mode, only allow moving your own color
    if (gameMode === 'vs-ai' && chess.turn() !== playerColor) return

    if (selectedSquare && legalMoveSquares.includes(square)) {
      get().attemptMove(selectedSquare, square)
      return
    }

    const piece = chess.get(square)
    if (piece && piece.color === chess.turn()) {
      const moves = chess.moves({ square, verbose: true })
      set({
        selectedSquare: square,
        legalMoveSquares: moves.map(m => m.to),
      })
    } else {
      set({ selectedSquare: null, legalMoveSquares: [] })
    }
  },

  attemptMove: (from, to, promotion) => {
    const { chess, history, moveIndex, timeControl, capturedByWhite, capturedByBlack } = get()

    // Check if pawn promotion needed
    if (!promotion) {
      const piece = chess.get(from)
      if (piece?.type === 'p') {
        const rank = to[1]
        if ((piece.color === 'w' && rank === '8') || (piece.color === 'b' && rank === '1')) {
          set({ pendingPromotion: { from, to } })
          return 'needs-promotion'
        }
      }
    }

    const moveArg = { from, to, promotion: promotion ?? 'q' }
    let move
    try {
      move = chess.move(moveArg)
    } catch {
      set({ selectedSquare: null, legalMoveSquares: [] })
      return false
    }
    if (!move) {
      set({ selectedSquare: null, legalMoveSquares: [] })
      return false
    }

    const newCapturedByWhite = [...capturedByWhite]
    const newCapturedByBlack = [...capturedByBlack]
    if (move.captured) {
      if (move.color === 'w') newCapturedByWhite.push(move.captured)
      else newCapturedByBlack.push(move.captured)
    }
    if (move.flags?.includes('e')) {
      if (move.color === 'w') newCapturedByWhite.push('p')
      else newCapturedByBlack.push('p')
    }

    const newHistory = history.slice(0, moveIndex + 1)
    newHistory.push({
      san: move.san,
      fen: chess.fen(),
      from: move.from,
      to: move.to,
      flags: move.flags,
      piece: move.piece,
      captured: move.captured,
      promotion: move.promotion,
      color: move.color,
    })

    if (move.flags?.includes('p')) {
      playSound('promote')
    } else if (chess.isCheck() && !chess.isCheckmate()) {
      playSound('check')
    } else if (chess.isCheckmate()) {
      playSound('end')
    } else if (move.captured) {
      playSound('capture')
    } else if (move.flags?.includes('k') || move.flags?.includes('q')) {
      playSound('castle')
    } else {
      playSound('move')
    }

    const opening = detectOpening(newHistory.map(h => h.san))

    let gameStatus = 'playing'
    let gameResult = null
    if (chess.isGameOver()) {
      gameStatus = 'ended'
      if (chess.isCheckmate()) {
        gameResult = { winner: move.color, reason: 'checkmate' }
      } else if (chess.isStalemate()) {
        gameResult = { winner: null, reason: 'stalemate' }
        playSound('end')
      } else if (chess.isDraw()) {
        gameResult = { winner: null, reason: 'draw' }
        playSound('end')
      }
    }

    const inc = timeControl?.increment ?? 0
    const prevTimeWhite = get().timeWhite
    const prevTimeBlack = get().timeBlack

    set({
      fen: chess.fen(),
      history: newHistory,
      moveIndex: newHistory.length - 1,
      selectedSquare: null,
      legalMoveSquares: [],
      lastMove: { from: move.from, to: move.to },
      pendingPromotion: null,
      capturedByWhite: newCapturedByWhite,
      capturedByBlack: newCapturedByBlack,
      currentOpening: opening,
      gameStatus,
      gameResult,
      showHint: false,
      bestMoveArrow: null,
      timeWhite: move.color === 'w' ? prevTimeWhite + inc : prevTimeWhite,
      timeBlack: move.color === 'b' ? prevTimeBlack + inc : prevTimeBlack,
    })

    return move
  },

  undoMove: () => {
    const { history, moveIndex, gameStatus, gameMode, playerColor } = get()
    if (moveIndex < 0) return

    // In vs-AI, undo 2 moves so player gets their own turn back
    let newIndex = moveIndex - 1
    if (gameMode === 'vs-ai' && newIndex >= 0) {
      const fenAfterOneUndo = history[newIndex].fen
      const chessAfterOneUndo = new Chess(fenAfterOneUndo)
      if (chessAfterOneUndo.turn() !== playerColor) {
        newIndex = Math.max(-1, newIndex - 1)
      }
    }

    const targetFen = newIndex >= 0 ? history[newIndex].fen : INITIAL_FEN
    const newChess = new Chess(targetFen)
    const newHistory = history.slice(0, newIndex + 1)
    const captured = recalculateCaptures(newHistory)
    const opening = detectOpening(newHistory.map(h => h.san))

    playSound('move')
    set({
      chess: newChess,
      fen: targetFen,
      moveIndex: newIndex,
      selectedSquare: null,
      legalMoveSquares: [],
      lastMove: newIndex >= 0 ? { from: history[newIndex].from, to: history[newIndex].to } : null,
      capturedByWhite: captured.byWhite,
      capturedByBlack: captured.byBlack,
      currentOpening: opening,
      gameStatus: gameStatus === 'ended' ? 'playing' : gameStatus,
      gameResult: null,
      showHint: false,
      bestMoveArrow: null,
    })
  },

  redoMove: () => {
    const { history, moveIndex } = get()
    if (moveIndex >= history.length - 1) return

    const newIndex = moveIndex + 1
    const nextMove = history[newIndex]
    const newChess = new Chess(nextMove.fen)
    const newHistory = history.slice(0, newIndex + 1)
    const captured = recalculateCaptures(newHistory)
    const opening = detectOpening(newHistory.map(h => h.san))

    let gameStatus = 'playing'
    let gameResult = null
    if (newChess.isGameOver()) {
      gameStatus = 'ended'
      if (newChess.isCheckmate()) {
        gameResult = { winner: nextMove.color, reason: 'checkmate' }
      } else if (newChess.isStalemate()) {
        gameResult = { winner: null, reason: 'stalemate' }
      } else if (newChess.isDraw()) {
        gameResult = { winner: null, reason: 'draw' }
      }
    }

    playSound('move')
    set({
      chess: newChess,
      fen: nextMove.fen,
      moveIndex: newIndex,
      selectedSquare: null,
      legalMoveSquares: [],
      lastMove: { from: nextMove.from, to: nextMove.to },
      capturedByWhite: captured.byWhite,
      capturedByBlack: captured.byBlack,
      currentOpening: opening,
      gameStatus,
      gameResult,
    })
  },

  jumpToMove: (index) => {
    const { history } = get()
    if (index < -1 || index >= history.length) return

    const targetFen = index >= 0 ? history[index].fen : INITIAL_FEN
    const newChess = new Chess(targetFen)
    const newHistory = history.slice(0, index + 1)
    const captured = recalculateCaptures(newHistory)
    const opening = detectOpening(newHistory.map(h => h.san))

    set({
      chess: newChess,
      fen: targetFen,
      moveIndex: index,
      selectedSquare: null,
      legalMoveSquares: [],
      lastMove: index >= 0 ? { from: history[index].from, to: history[index].to } : null,
      capturedByWhite: captured.byWhite,
      capturedByBlack: captured.byBlack,
      currentOpening: opening,
    })
  },

  setPendingPromotion: (v) => set({ pendingPromotion: v }),

  setEvaluation: (cp, mate, lines) => set({
    evaluation: cp ?? 0,
    mate: mate ?? null,
    engineLines: lines ?? [],
    isEngineThinking: false,
  }),

  setEngineThinking: (thinking) => set({ isEngineThinking: thinking }),

  setHint: (from, to) => set({ bestMoveArrow: { from, to }, showHint: true }),

  hideHint: () => set({ bestMoveArrow: null, showHint: false }),

  flipBoard: () => set(s => ({ boardFlipped: !s.boardFlipped })),

  setTimeWhite: (t) => set({ timeWhite: Math.max(0, t) }),
  setTimeBlack: (t) => set({ timeBlack: Math.max(0, t) }),

  timeLoss: (color) => {
    playSound('end')
    set({
      gameStatus: 'ended',
      gameResult: { winner: color === 'w' ? 'b' : 'w', reason: 'time' },
    })
  },

  setAnalysisData: (data) => set({ analysisData: data, isAnalyzing: false, showAnalysis: true }),
  setIsAnalyzing: (v) => set({ isAnalyzing: v }),
  toggleAnalysis: () => set(s => ({ showAnalysis: !s.showAnalysis })),

  openNewGameModal: () => set({ showNewGameModal: true }),
  closeNewGameModal: () => set({ showNewGameModal: false }),

  resignGame: () => {
    const { chess } = get()
    const winner = chess.turn() === 'w' ? 'b' : 'w'
    playSound('end')
    set({ gameStatus: 'ended', gameResult: { winner, reason: 'resignation' } })
  },

  offerDraw: () => {
    playSound('end')
    set({ gameStatus: 'ended', gameResult: { winner: null, reason: 'draw agreement' } })
  },

  loadPgn: (pgn) => {
    try {
      const newChess = new Chess()
      newChess.loadPgn(pgn)
      const verboseMoves = newChess.history({ verbose: true })
      const history = buildHistoryWithFens(verboseMoves)
      const captured = recalculateCaptures(history)
      const newIndex = history.length - 1

      set({
        chess: newChess,
        fen: newChess.fen(),
        history,
        moveIndex: newIndex,
        lastMove: newIndex >= 0 ? { from: history[newIndex].from, to: history[newIndex].to } : null,
        capturedByWhite: captured.byWhite,
        capturedByBlack: captured.byBlack,
        currentOpening: detectOpening(history.map(h => h.san)),
        gameStatus: newChess.isGameOver() ? 'ended' : 'playing',
        selectedSquare: null,
        legalMoveSquares: [],
        pendingPromotion: null,
        showNewGameModal: false,
      })
      return true
    } catch (e) {
      console.error('Failed to load PGN:', e)
      return false
    }
  },

  getPgn: () => {
    const { history } = get()
    if (history.length === 0) return ''
    // Rebuild from initial position so PGN includes all moves even after undo/redo
    const game = new Chess()
    for (const move of history) {
      try { game.move({ from: move.from, to: move.to, promotion: move.promotion }) } catch { break }
    }
    return game.pgn()
  },
}))

export default useGameStore
