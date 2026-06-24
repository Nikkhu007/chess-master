// ECO opening database — key moves joined by spaces, value is opening name
// Indexed by SAN move sequence prefix
const OPENINGS = [
  // e4 openings
  ['e4', "King's Pawn Opening"],
  ['e4 e5', 'Open Game'],
  ['e4 e5 Nf3', "King's Knight Opening"],
  ['e4 e5 Nf3 Nc6', 'Two Knights / Italian / Spanish'],
  ['e4 e5 Nf3 Nc6 Bc4', 'Italian Game'],
  ['e4 e5 Nf3 Nc6 Bc4 Bc5', 'Giuoco Piano'],
  ['e4 e5 Nf3 Nc6 Bc4 Nf6', 'Two Knights Defense'],
  ['e4 e5 Nf3 Nc6 Bb5', 'Ruy Lopez (Spanish Game)'],
  ['e4 e5 Nf3 Nc6 Bb5 a6', 'Ruy Lopez: Morphy Defense'],
  ['e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6', 'Ruy Lopez: Open Defense'],
  ['e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7', 'Ruy Lopez: Closed'],
  ['e4 e5 Nf3 Nc6 d4', "Scotch Game"],
  ['e4 e5 Nf3 Nc6 d4 exd4 Nxd4', 'Scotch Game'],
  ['e4 e5 Nf3 Nc6 d4 exd4 Bc4', 'Scotch Gambit'],
  ['e4 e5 Nf3 f5', "Latvian Gambit"],
  ['e4 e5 f4', "King's Gambit"],
  ['e4 e5 f4 exf4', "King's Gambit Accepted"],
  ['e4 e5 f4 Bc5', "King's Gambit Declined"],
  ['e4 e5 Nc3', 'Vienna Game'],
  ['e4 e5 d4', 'Center Game'],
  // Sicilian
  ['e4 c5', 'Sicilian Defense'],
  ['e4 c5 Nf3', 'Sicilian: Open'],
  ['e4 c5 Nf3 d6', 'Sicilian: Open, ...d6'],
  ['e4 c5 Nf3 d6 d4 cxd4 Nxd4', 'Sicilian: Open Main Line'],
  ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', 'Sicilian: Najdorf'],
  ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6', 'Sicilian: Dragon'],
  ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6', 'Sicilian: Scheveningen'],
  ['e4 c5 Nf3 Nc6', 'Sicilian: Open, ...Nc6'],
  ['e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6', 'Sicilian: Accelerated Dragon'],
  ['e4 c5 Nf3 e6', 'Sicilian: Open, ...e6'],
  ['e4 c5 Nc3', 'Sicilian: Closed'],
  ['e4 c5 c3', 'Sicilian: Alapin'],
  ['e4 c5 d4', 'Sicilian: Smith-Morra Gambit'],
  // French
  ['e4 e6', 'French Defense'],
  ['e4 e6 d4 d5', 'French Defense'],
  ['e4 e6 d4 d5 Nc3', 'French: Classical'],
  ['e4 e6 d4 d5 Nc3 Nf6', 'French: Classical Main Line'],
  ['e4 e6 d4 d5 e5', 'French: Advance'],
  ['e4 e6 d4 d5 exd5', 'French: Exchange'],
  ['e4 e6 d4 d5 Nd2', 'French: Tarrasch'],
  // Caro-Kann
  ['e4 c6', 'Caro-Kann Defense'],
  ['e4 c6 d4 d5', 'Caro-Kann Defense'],
  ['e4 c6 d4 d5 Nc3', 'Caro-Kann: Classical'],
  ['e4 c6 d4 d5 e5', 'Caro-Kann: Advance'],
  ['e4 c6 d4 d5 exd5 cxd5', 'Caro-Kann: Exchange'],
  ['e4 c6 d4 d5 Nd2', 'Caro-Kann: Tarrasch'],
  // Pirc / Modern
  ['e4 d6', 'Pirc Defense'],
  ['e4 d6 d4 Nf6', 'Pirc Defense'],
  ['e4 g6', 'Modern Defense'],
  // Scandinavian
  ['e4 d5', 'Scandinavian Defense'],
  ['e4 d5 exd5 Qxd5', 'Scandinavian: Main Line'],
  ['e4 d5 exd5 Nf6', 'Scandinavian: Icelandic Gambit'],
  // Alekhine
  ["e4 Nf6", "Alekhine's Defense"],
  // d4 openings
  ['d4', "Queen's Pawn Opening"],
  ['d4 d5', "Queen's Pawn: Closed"],
  ['d4 d5 c4', "Queen's Gambit"],
  ['d4 d5 c4 dxc4', "Queen's Gambit Accepted"],
  ['d4 d5 c4 e6', "Queen's Gambit Declined"],
  ['d4 d5 c4 c6', "Slav Defense"],
  ['d4 d5 c4 c6 Nf3 Nf6 Nc3', 'Slav: Main Line'],
  ['d4 d5 c4 Nc6', "Chigorin Defense"],
  ['d4 Nf6', "Indian Defense"],
  ['d4 Nf6 c4', "Indian Defense"],
  ['d4 Nf6 c4 g6', "King's Indian Defense"],
  ['d4 Nf6 c4 g6 Nc3 Bg7', "King's Indian: Classical"],
  ['d4 Nf6 c4 g6 Nc3 Bg7 e4 d6', "King's Indian: Main Line"],
  ['d4 Nf6 c4 e6', "Nimzo-Indian / QID"],
  ['d4 Nf6 c4 e6 Nc3 Bb4', "Nimzo-Indian Defense"],
  ['d4 Nf6 c4 e6 Nf3 b6', "Queen's Indian Defense"],
  ['d4 Nf6 c4 e6 g3', 'Catalan Opening'],
  ['d4 Nf6 c4 c5', "Benoni Defense"],
  ['d4 Nf6 c4 c5 d5', "Modern Benoni"],
  ['d4 Nf6 c4 Nc6', "Nimzowitsch Defense"],
  ['d4 e6', "Queen's Pawn: ...e6"],
  ['d4 f5', "Dutch Defense"],
  ['d4 f5 c4', "Dutch Defense"],
  // c4 openings
  ['c4', "English Opening"],
  ['c4 e5', "English: Reversed Sicilian"],
  ['c4 c5', "English: Symmetrical"],
  ['c4 Nf6', "English: Anglo-Indian"],
  ['c4 e6', "English: Agincourt"],
  // Nf3 openings
  ['Nf3', "Réti Opening"],
  ['Nf3 d5 c4', "Réti: Main Line"],
  ['Nf3 Nf6', "Réti / King's Indian Attack"],
  // London / Trompowsky
  ['d4 d5 Nf3 Nf6 Bf4', "London System"],
  ['d4 d5 Bf4', "London System"],
  ['d4 Nf6 Bg5', "Trompowsky Attack"],
  // Budapest
  ['d4 Nf6 c4 e5', "Budapest Gambit"],
  // Grünfeld
  ['d4 Nf6 c4 g6 Nc3 d5', "Grünfeld Defense"],
  ['d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4', "Grünfeld: Exchange Variation"],
  // Dutch Stonewall
  ['d4 f5 c4 Nf6 g3 e6 Bg2 d5', "Dutch: Stonewall"],
  // Bird's
  ['f4', "Bird's Opening"],
]

// Build a prefix-lookup map for fast detection
const openingMap = new Map()
OPENINGS.forEach(([moves, name]) => {
  openingMap.set(moves, name)
})

export function detectOpening(sanMoves) {
  // Try longest prefix match
  for (let len = Math.min(sanMoves.length, 8); len >= 1; len--) {
    const key = sanMoves.slice(0, len).join(' ')
    if (openingMap.has(key)) return openingMap.get(key)
  }
  return null
}
