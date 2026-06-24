import useGameStore from '../../store/gameStore'

export function OpeningBadge() {
  const { currentOpening } = useGameStore()
  if (!currentOpening) return null

  return (
    <div className="opening-badge truncate max-w-xs text-center" title={currentOpening}>
      📖 {currentOpening}
    </div>
  )
}
