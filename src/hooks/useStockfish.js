import { useEffect, useRef, useCallback, useState } from 'react'
import { Chess } from 'chess.js'
import useGameStore from '../store/gameStore'

// Parse "score cp 42" or "score mate -3" from info line
function parseScore(infoLine) {
  const cpMatch = infoLine.match(/score cp (-?\d+)/)
  const mateMatch = infoLine.match(/score mate (-?\d+)/)
  if (mateMatch) return { cp: mateMatch[1] > 0 ? 30000 : -30000, mate: parseInt(mateMatch[1]) }
  if (cpMatch) return { cp: parseInt(cpMatch[1]), mate: null }
  return null
}

function parsePv(infoLine) {
  const pvMatch = infoLine.match(/ pv (.+)$/)
  return pvMatch ? pvMatch[1].split(' ') : []
}

function parseMultiPv(infoLine) {
  const mpvMatch = infoLine.match(/multipv (\d+)/)
  return mpvMatch ? parseInt(mpvMatch[1]) : 1
}

// Convert UCI move (e.g. "e2e4") to {from, to, promotion}
function uciToMove(uci) {
  return {
    from: uci.slice(0, 2),
    to: uci.slice(2, 4),
    promotion: uci.length === 5 ? uci[4] : undefined,
  }
}


export function useStockfish() {
  const workerRef = useRef(null)
  const linesRef = useRef({})
  const currentFenRef = useRef(null)
  const [engineReady, setEngineReady] = useState(false)
  const analysisPosRef = useRef(null)

  const store = useGameStore()
  const {
    chess,
    fen,
    history,
    moveIndex,
    gameMode,
    playerColor,
    aiSkillLevel,
    gameStatus,
    setEvaluation,
    setEngineThinking,
    setHint,
    attemptMove,
    setAnalysisData,
    setIsAnalyzing,
  } = store

  useEffect(() => {
    let worker
    try {
      worker = new Worker('/stockfish.js')
      workerRef.current = worker
    } catch (e) {
      console.warn('Stockfish worker failed to load:', e)
      return
    }

    worker.onmessage = (e) => {
      const msg = typeof e.data === 'string' ? e.data : e.data?.toString()
      if (!msg) return

      if (msg === 'readyok' || msg.startsWith('uciok')) {
        setEngineReady(true)
      }

      if (msg.startsWith('info') && msg.includes('score') && msg.includes('pv')) {
        const score = parseScore(msg)
        if (!score) return
        const pvMoves = parsePv(msg)
        const mpv = parseMultiPv(msg)
        if (pvMoves.length === 0) return

        linesRef.current[mpv] = {
          uci: pvMoves[0],
          pv: pvMoves,
          cp: score.cp,
          mate: score.mate,
        }
      }

      if (msg.startsWith('bestmove')) {
        const parts = msg.split(' ')
        const bestUci = parts[1]
        if (!bestUci || bestUci === '(none)') {
          if (analysisPosRef.current !== null) {
            const posRef = analysisPosRef.current
            // Check if the analysis FEN is genuinely terminal (checkmate/stalemate)
            // If yes → resolve with the correct score
            // If no → this is just a stop response for a non-terminal position; ignore it
            try {
              const termChess = new Chess(posRef.fen)
              if (termChess.isGameOver()) {
                analysisPosRef.current = null
                let normalizedCp = 0
                if (termChess.isCheckmate()) {
                  normalizedCp = termChess.turn() === 'w' ? -30000 : 30000
                }
                posRef.callback(normalizedCp, null, null)
                return
              }
            } catch {}
            // Non-terminal position stop response — ignore
            return
          }
          setEvaluation(0, null, [])
          return
        }

        // Build lines array from multipv buffer, convert first move to SAN
        const posFen = currentFenRef.current || fen
        const lines = Object.values(linesRef.current)
          .sort((a, b) => a.mpv - b.mpv)
          .slice(0, 3)
          .map(l => {
            let san = l.uci
            try {
              const tmp = new Chess(posFen)
              const from = l.uci?.slice(0, 2)
              const to = l.uci?.slice(2, 4)
              const promotion = l.uci?.length === 5 ? l.uci[4] : undefined
              const result = tmp.move({ from, to, promotion })
              if (result) san = result.san
            } catch {}
            return {
              uci: l.uci,
              san,
              from: l.uci?.slice(0, 2),
              to: l.uci?.slice(2, 4),
              cp: l.cp,
              mate: l.mate,
            }
          })

        const bestLine = linesRef.current[1]
        const cp = bestLine?.cp ?? 0
        const mate = bestLine?.mate ?? null

        // Perspective: positive = advantage for the side to move in the position
        // We want positive = white advantage for the eval bar
        const currentChess = new Chess(currentFenRef.current || fen)
        const perspective = currentChess.turn() === 'w' ? 1 : -1
        const normalizedCp = cp * perspective

        // Post-game analysis: dispatch each position's eval
        if (analysisPosRef.current !== null) {
          const pos = analysisPosRef.current
          pos.callback(normalizedCp, mate, bestUci)
          return
        }

        setEvaluation(normalizedCp, mate, lines)

        // If it's AI's turn to play, make the move — read fresh state to avoid stale closure
        const fresh = useGameStore.getState()
        // Only auto-play when at the live end of the game, not when reviewing history via undo
        const atLiveEnd = fresh.moveIndex === fresh.history.length - 1
        if (atLiveEnd && fresh.gameMode === 'vs-ai' && fresh.gameStatus === 'playing') {
          const aiColor = fresh.playerColor === 'w' ? 'b' : 'w'
          if (currentChess.turn() === aiColor) {
            setTimeout(() => {
              const move = uciToMove(bestUci)
              fresh.attemptMove(move.from, move.to, move.promotion)
            }, 100)
          }
        }
      }
    }

    worker.onerror = (e) => {
      console.warn('Stockfish worker error:', e)
    }

    worker.postMessage('uci')
    worker.postMessage('setoption name MultiPV value 3')
    worker.postMessage('isready')

    return () => worker.terminate()
  }, [])

  const send = useCallback((cmd) => {
    workerRef.current?.postMessage(cmd)
  }, [])

  // Set skill level when it changes
  useEffect(() => {
    if (!engineReady) return
    const skill = Math.max(0, Math.min(20, aiSkillLevel))
    send(`setoption name Skill Level value ${skill}`)
  }, [engineReady, aiSkillLevel, send])

  // Start analysis when position changes
  useEffect(() => {
    if (!engineReady || gameStatus !== 'playing') return

    const currentFen = moveIndex >= 0 ? history[moveIndex]?.fen : fen
    currentFenRef.current = currentFen || fen

    linesRef.current = {}
    setEngineThinking(true)
    analysisPosRef.current = null

    const depth = gameMode === 'vs-ai' ? 18 : 15
    send('stop')
    send(`position fen ${currentFenRef.current}`)
    send(`go depth ${depth} multipv 3`)
  }, [engineReady, fen, moveIndex, gameStatus])

  const requestHint = useCallback(() => {
    if (!engineReady || gameStatus !== 'playing') return
    const currentFen = currentFenRef.current || fen

    // Stop current analysis, get best move
    send('stop')
    linesRef.current = {}

    const onBestMove = (bm) => {
      if (bm && bm !== '(none)') {
        setHint(bm.slice(0, 2), bm.slice(2, 4))
      }
    }

    const origHandler = workerRef.current.onmessage
    workerRef.current.onmessage = (e) => {
      const msg = typeof e.data === 'string' ? e.data : ''
      if (msg.startsWith('bestmove')) {
        const parts = msg.split(' ')
        if (!parts[1] || parts[1] === '(none)') return // skip stop response, wait for real bestmove
        onBestMove(parts[1])
        workerRef.current.onmessage = origHandler
        // Resume normal eval
        send(`position fen ${currentFen}`)
        send(`go depth 15 multipv 3`)
      }
    }

    send(`position fen ${currentFen}`)
    send('go depth 20')
  }, [engineReady, gameStatus, fen, send, setHint])

  const analyzeGame = useCallback(async () => {
    if (!engineReady || history.length === 0) return
    setIsAnalyzing(true)

    const positions = [
      { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', moveIndex: -1 },
      ...history.map((h, i) => ({ fen: h.fen, moveIndex: i })),
    ]

    const results = []

    for (let i = 0; i < positions.length; i++) {
      const pos = positions[i]

      // Skip terminal positions entirely — Stockfish won't respond to go on checkmate/stalemate
      try {
        const checkChess = new Chess(pos.fen)
        if (checkChess.isGameOver()) {
          let cp = 0
          if (checkChess.isCheckmate()) {
            cp = checkChess.turn() === 'w' ? -30000 : 30000
          }
          results.push({ ...pos, cp, mate: null, bestMove: null })
          continue
        }
      } catch {}

      await new Promise((resolve) => {
        linesRef.current = {}
        analysisPosRef.current = {
          fen: pos.fen,
          callback: (cp, mate, bestMove) => {
            analysisPosRef.current = null
            results.push({ ...pos, cp, mate, bestMove })
            resolve()
          }
        }
        send('stop')
        send(`position fen ${pos.fen}`)
        send('go depth 16')
      })
      await new Promise(r => setTimeout(r, 50))
    }

    // Classify moves
    const analysisData = history.map((move, i) => {
      const before = results[i]
      const after = results[i + 1]
      if (!before || !after) return { ...move, classification: 'good', evalBefore: 0, evalAfter: 0 }

      // From the perspective of the player who just moved
      const perspective = move.color === 'w' ? 1 : -1
      const evalBefore = before.cp * perspective
      const evalAfter = after.cp * -perspective // after is from opponent's view
      const loss = evalBefore - evalAfter

      let classification = 'good'
      if (loss >= 300) classification = 'blunder'
      else if (loss >= 100) classification = 'mistake'
      else if (loss >= 50) classification = 'inaccuracy'
      else if (loss <= -50) classification = 'excellent'

      return {
        ...move,
        classification,
        evalBefore: before.cp,
        evalAfter: after.cp,
        bestMove: before.bestMove,
        loss,
      }
    })

    setAnalysisData(analysisData)
    setEngineThinking(false)

    // Resume live eval
    const latestFen = history[history.length - 1]?.fen || fen
    send(`position fen ${latestFen}`)
    send(`go depth 15 multipv 3`)
  }, [engineReady, history, fen, send, setIsAnalyzing, setAnalysisData, setEngineThinking])

  return { engineReady, requestHint, analyzeGame }
}
