# Chess Master

A full chess app in the browser: play Stockfish, then review the finished game move by move with classifications and an eval graph.

**Live:** https://chess-master-rouge.vercel.app

## Stack

- React 19 + Vite, Tailwind CSS 4
- `chess.js` for legal moves, `react-chessboard` for the board
- Stockfish (WASM build in `public/stockfish.js` + `stockfish.wasm`) running in a Web Worker
- Zustand for game state
- PWA manifest and service worker

## The interesting problem: turning a UCI engine stream into a game review

Stockfish talks in plain text lines: `info depth 18 multipv 1 score cp 34 pv e2e4 e7e5 ...`. `src/hooks/useStockfish.js` runs the engine in a worker and parses those lines into score, mate distance, principal variation and multipv index, so the UI gets an eval bar, three engine lines and a best-move hint without freezing the board.

The same hook replays a finished game position by position, compares each played move against the engine's choice, and labels it brilliant, excellent, good, inaccuracy, mistake or blunder. `GameAnalysis` and `EvalGraph` turn that data into the review screen, and clicking a point on the graph jumps to that move.

## Features

- Play against Stockfish at selectable skill levels, or two players on one board
- Legal move handling, castling, en passant and a promotion picker (via chess.js)
- Evaluation bar, engine lines, hint button
- Game review with per-move classification, accuracy summary and clickable eval graph
- Opening detection from the move list
- Game clock, captured pieces, move history, move sounds
- PGN export and import
- Installable PWA

## Local setup

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build
```

On Windows, `Play Chess.bat` starts the dev server.

## Screenshots

None committed in this repo yet.

## License

No license file, so all rights reserved.
