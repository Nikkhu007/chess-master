import { useState } from 'react'
import { Chess } from 'chess.js'
import useGameStore from '../../store/gameStore'

const TIME_CONTROLS = [
  { label: '1 min', name: 'Bullet', time: 60, increment: 0 },
  { label: '2+1', name: 'Bullet', time: 120, increment: 1 },
  { label: '3 min', name: 'Blitz', time: 180, increment: 0 },
  { label: '3+2', name: 'Blitz', time: 180, increment: 2 },
  { label: '5 min', name: 'Blitz', time: 300, increment: 0 },
  { label: '10 min', name: 'Rapid', time: 600, increment: 0 },
  { label: '15+10', name: 'Rapid', time: 900, increment: 10 },
  { label: '30 min', name: 'Classical', time: 1800, increment: 0 },
  { label: '∞', name: 'Untimed', time: 99999, increment: 0 },
]

const SKILL_LEVELS = [
  { value: 1, label: 'Beginner', desc: '~800 Elo' },
  { value: 5, label: 'Casual', desc: '~1200 Elo' },
  { value: 10, label: 'Intermediate', desc: '~1600 Elo' },
  { value: 15, label: 'Advanced', desc: '~2000 Elo' },
  { value: 20, label: 'Master', desc: '~2400+ Elo' },
]

export function NewGameModal() {
  const { showNewGameModal, closeNewGameModal, initGame } = useGameStore()
  const [gameMode, setGameMode] = useState('vs-ai')
  const [playerColor, setPlayerColor] = useState('w')
  const [aiSkillLevel, setAiSkillLevel] = useState(10)
  const [selectedTimeIdx, setSelectedTimeIdx] = useState(5) // 10 min default
  const [customFen, setCustomFen] = useState('')
  const [fenError, setFenError] = useState('')

  if (!showNewGameModal) return null

  const handleFenChange = (val) => {
    setCustomFen(val)
    if (!val.trim()) { setFenError(''); return }
    try { new Chess(val.trim()); setFenError('') }
    catch { setFenError('Invalid FEN') }
  }

  const handleStart = () => {
    if (customFen.trim() && fenError) return
    const tc = TIME_CONTROLS[selectedTimeIdx]
    let startFen = null
    if (customFen.trim()) {
      try { new Chess(customFen.trim()); startFen = customFen.trim() }
      catch { setFenError('Invalid FEN'); return }
    }
    initGame({
      gameMode,
      playerColor: gameMode === 'vs-human' ? 'w' : playerColor,
      aiSkillLevel,
      timeControl: { time: tc.time, increment: tc.increment },
      startFen,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center modal-backdrop p-4">
      <div className="glass w-full max-w-md p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#e8eaf0]">New Game</h2>
          <button
            onClick={closeNewGameModal}
            className="text-[#555870] hover:text-[#8b90a8] text-xl leading-none"
          >
            ✕
          </button>
        </div>

        {/* Mode */}
        <div>
          <label className="text-xs text-[#555870] uppercase tracking-wider block mb-2">Game Mode</label>
          <div className="flex gap-2">
            {[
              { value: 'vs-ai', label: '🤖 vs Computer' },
              { value: 'vs-human', label: '👥 2 Players' },
            ].map(m => (
              <button
                key={m.value}
                onClick={() => setGameMode(m.value)}
                className={`flex-1 py-2 px-3 rounded-lg text-sm border transition-all ${
                  gameMode === m.value
                    ? 'border-[#00d4ff] bg-[rgba(0,212,255,0.1)] text-[#00d4ff]'
                    : 'border-[#2a2d3d] text-[#8b90a8] hover:border-[#3a3d52]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Color (AI mode only) */}
        {gameMode === 'vs-ai' && (
          <div>
            <label className="text-xs text-[#555870] uppercase tracking-wider block mb-2">Play as</label>
            <div className="flex gap-2">
              {[
                { value: 'w', label: '♔ White' },
                { value: 'b', label: '♚ Black' },
                { value: 'random', label: '🎲 Random' },
              ].map(c => (
                <button
                  key={c.value}
                  onClick={() => {
                    if (c.value === 'random') {
                      setPlayerColor(Math.random() < 0.5 ? 'w' : 'b')
                    } else {
                      setPlayerColor(c.value)
                    }
                  }}
                  className={`flex-1 py-2 rounded-lg text-sm border transition-all ${
                    (c.value !== 'random' && playerColor === c.value)
                      ? 'border-[#00d4ff] bg-[rgba(0,212,255,0.1)] text-[#00d4ff]'
                      : 'border-[#2a2d3d] text-[#8b90a8] hover:border-[#3a3d52]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* AI difficulty */}
        {gameMode === 'vs-ai' && (
          <div>
            <label className="text-xs text-[#555870] uppercase tracking-wider block mb-2">
              AI Difficulty — {SKILL_LEVELS.find(s => s.value === aiSkillLevel)?.label}
            </label>
            <input
              type="range"
              min={1}
              max={20}
              step={1}
              value={aiSkillLevel}
              onChange={e => {
                // Snap to named levels
                const v = parseInt(e.target.value)
                const closest = SKILL_LEVELS.reduce((a, b) =>
                  Math.abs(b.value - v) < Math.abs(a.value - v) ? b : a
                )
                setAiSkillLevel(closest.value)
              }}
              className="w-full accent-[#00d4ff]"
            />
            <div className="flex justify-between text-[10px] text-[#3a3d52] mt-1">
              {SKILL_LEVELS.map(s => (
                <span key={s.value}>{s.label}</span>
              ))}
            </div>
          </div>
        )}

        {/* Time control */}
        <div>
          <label className="text-xs text-[#555870] uppercase tracking-wider block mb-2">Time Control</label>
          <div className="grid grid-cols-3 gap-1.5">
            {TIME_CONTROLS.map((tc, i) => (
              <button
                key={i}
                onClick={() => setSelectedTimeIdx(i)}
                className={`py-1.5 px-2 rounded-lg text-xs border transition-all text-center ${
                  selectedTimeIdx === i
                    ? 'border-[#00d4ff] bg-[rgba(0,212,255,0.1)] text-[#00d4ff]'
                    : 'border-[#2a2d3d] text-[#8b90a8] hover:border-[#3a3d52]'
                }`}
              >
                <div className="font-bold">{tc.label}</div>
                <div className="text-[9px] opacity-70">{tc.name}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Custom position (FEN) */}
        <div>
          <label className="text-xs text-[#555870] uppercase tracking-wider block mb-2">
            Custom Position <span className="normal-case text-[#3a3d52]">(optional FEN)</span>
          </label>
          <input
            type="text"
            value={customFen}
            onChange={e => handleFenChange(e.target.value)}
            placeholder="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
            className="w-full bg-[#13151c] border rounded-lg px-3 py-2 text-xs text-[#e8eaf0] placeholder-[#3a3d52] outline-none focus:border-[#00d4ff] transition-colors font-mono"
            style={{ borderColor: fenError ? '#ef4444' : '#2a2d3d' }}
          />
          {fenError && <p className="text-[#ef4444] text-[10px] mt-1">{fenError}</p>}
          {customFen.trim() && !fenError && (
            <p className="text-[#22c55e] text-[10px] mt-1">✓ Valid position</p>
          )}
        </div>

        <button onClick={handleStart} className="btn-primary py-3 text-base">
          Start Game
        </button>
      </div>
    </div>
  )
}
