import {
  type Board,
  type Move,
  type Piece,
  type PieceColor,
  getValidMoves,
  makeMove,
  isInCheck,
  isCheckmate,
  getPieceAt,
} from "./chess-logic"

export type Difficulty = "easy" | "medium" | "hard" | "advanced"

interface EvaluatedMove {
  move: Move
  score: number
}

const PIECE_VALUES = {
  pawn: 100,
  knight: 320,
  bishop: 330,
  rook: 500,
  queen: 900,
  king: 20000,
}

export function getBotMove(board: Board, color: PieceColor, difficulty: Difficulty, gameHistory: Move[]): Move | null {
  const allMoves = getAllPossibleMoves(board, color)
  if (allMoves.length === 0) return null

  switch (difficulty) {
    case "easy":
      return getEasyMove(allMoves, board)
    case "medium":
      return getMediumMove(allMoves, board, color)
    case "hard":
      return getHardMove(board, color, 3)
    case "advanced":
      return getAdvancedMove(board, color, gameHistory)
    default:
      return allMoves[Math.floor(Math.random() * allMoves.length)]
  }
}

function getAllPossibleMoves(board: Board, color: PieceColor): Move[] {
  const moves: Move[] = []

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col]
      if (piece && piece.color === color) {
        const validMoves = getValidMoves(board, { row, col })
        for (const to of validMoves) {
          const move: Move = {
            from: { row, col },
            to,
            piece,
            captured: getPieceAt(board, to) || undefined,
          }

          // Only include moves that don't leave king in check
          const testBoard = makeMove(board, move)
          if (!isInCheck(testBoard, color)) {
            moves.push(move)
          }
        }
      }
    }
  }

  return moves
}

function getEasyMove(moves: Move[], board: Board): Move {
  // 80% prioritize captures, 20% random
  const captureMoves = moves.filter((m) => m.captured)

  if (captureMoves.length > 0 && Math.random() < 0.8) {
    // Choose best capture (highest value piece)
    captureMoves.sort((a, b) => {
      const aValue = a.captured ? PIECE_VALUES[a.captured.type] : 0
      const bValue = b.captured ? PIECE_VALUES[b.captured.type] : 0
      return bValue - aValue
    })
    return captureMoves[0]
  }

  return moves[Math.floor(Math.random() * moves.length)]
}

function getMediumMove(moves: Move[], board: Board, color: PieceColor): Move {
  // Evaluate moves with simple heuristics - prioritize captures heavily
  const evaluatedMoves: EvaluatedMove[] = moves.map((move) => ({
    move,
    score: evaluateMove(move, board, color),
  }))

  evaluatedMoves.sort((a, b) => b.score - a.score)

  // 70% best move, 30% random from top 5
  if (Math.random() < 0.7) {
    return evaluatedMoves[0].move
  } else {
    const topMoves = evaluatedMoves.slice(0, Math.min(5, evaluatedMoves.length))
    return topMoves[Math.floor(Math.random() * topMoves.length)].move
  }
}

function getHardMove(board: Board, color: PieceColor, depth: number): Move | null {
  const moves = getAllPossibleMoves(board, color)
  if (moves.length === 0) return null

  let bestMove = moves[0]
  let bestScore = Number.NEGATIVE_INFINITY

  for (const move of moves) {
    const newBoard = makeMove(board, move)
    const score = minimax(newBoard, depth - 1, Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY, false, color)

    if (score > bestScore) {
      bestScore = score
      bestMove = move
    }
  }

  return bestMove
}

function getAdvancedMove(board: Board, color: PieceColor, gameHistory: Move[]): Move | null {
  // Use very deep search and advanced evaluation - nearly unbeatable
  const moves = getAllPossibleMoves(board, color)
  if (moves.length === 0) return null

  // Only 10% chance to play suboptimal move for game balance
  if (Math.random() < 0.10) {
    // Play a decent move, not completely random
    const evaluatedMoves = moves.map((move) => ({
      move,
      score: evaluateBoard(makeMove(board, move), color)
    }))
    evaluatedMoves.sort((a, b) => b.score - a.score)
    const topMoves = evaluatedMoves.slice(0, Math.min(3, evaluatedMoves.length))
    return topMoves[Math.floor(Math.random() * topMoves.length)].move
  }

  // Early game: use opening principles
  if (gameHistory.length < 12) {
    const centerMoves = moves.filter((m) => m.to.row >= 3 && m.to.row <= 4 && m.to.col >= 3 && m.to.col <= 4)
    const developmentMoves = moves.filter((m) => {
      const piece = getPieceAt(board, m.from)
      return piece && (piece.type === 'knight' || piece.type === 'bishop')
    })

    const goodMoves = [...centerMoves, ...developmentMoves]
    if (goodMoves.length > 0) {
      return goodMoves[Math.floor(Math.random() * goodMoves.length)]
    }
  }

  // Use very deep minimax search (depth 5) for nearly unbeatable play
  return getHardMove(board, color, 5)
}

function minimax(
  board: Board,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizing: boolean,
  aiColor: PieceColor,
): number {
  const currentColor = isMaximizing ? aiColor : aiColor === "white" ? "black" : "white"

  if (depth === 0) {
    return evaluateBoard(board, aiColor)
  }

  if (isCheckmate(board, currentColor)) {
    return isMaximizing ? -100000 : 100000
  }

  const moves = getAllPossibleMoves(board, currentColor)
  if (moves.length === 0) {
    return 0 // Stalemate
  }

  if (isMaximizing) {
    let maxScore = Number.NEGATIVE_INFINITY
    for (const move of moves) {
      const newBoard = makeMove(board, move)
      const score = minimax(newBoard, depth - 1, alpha, beta, false, aiColor)
      maxScore = Math.max(maxScore, score)
      alpha = Math.max(alpha, score)
      if (beta <= alpha) break
    }
    return maxScore
  } else {
    let minScore = Number.POSITIVE_INFINITY
    for (const move of moves) {
      const newBoard = makeMove(board, move)
      const score = minimax(newBoard, depth - 1, alpha, beta, true, aiColor)
      minScore = Math.min(minScore, score)
      beta = Math.min(beta, score)
      if (beta <= alpha) break
    }
    return minScore
  }
}

function evaluateBoard(board: Board, aiColor: PieceColor): number {
  let score = 0
  let materialScore = 0

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col]
      if (piece) {
        const value = PIECE_VALUES[piece.type]
        const positionBonus = getPositionBonus(piece, row, col)
        const mobilityBonus = getMobilityBonus(piece, board, row, col)
        
        // Material is 10x more important than position
        const totalValue = (value * 10) + positionBonus + mobilityBonus

        if (piece.color === aiColor) {
          score += totalValue
          materialScore += value
        } else {
          score -= totalValue
          materialScore -= value
        }
      }
    }
  }

  // King safety bonus (less important than material)
  score += evaluateKingSafety(board, aiColor) - evaluateKingSafety(board, aiColor === "white" ? "black" : "white")

  return score
}

function getMobilityBonus(piece: Piece, board: Board, row: number, col: number): number {
  const moves = getValidMoves(board, { row, col })
  return moves.length * 2 // Small bonus for piece mobility
}

function evaluateKingSafety(board: Board, color: PieceColor): number {
  let safety = 0

  // Find king position
  let kingRow = -1, kingCol = -1
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c]
      if (piece && piece.type === "king" && piece.color === color) {
        kingRow = r
        kingCol = c
        break
      }
    }
  }

  if (kingRow === -1) return 0

  // Penalize exposed king
  const adjacentSquares = [
    [kingRow - 1, kingCol - 1], [kingRow - 1, kingCol], [kingRow - 1, kingCol + 1],
    [kingRow, kingCol - 1], [kingRow, kingCol + 1],
    [kingRow + 1, kingCol - 1], [kingRow + 1, kingCol], [kingRow + 1, kingCol + 1]
  ]

  for (const [r, c] of adjacentSquares) {
    if (r >= 0 && r < 8 && c >= 0 && c < 8) {
      const piece = board[r][c]
      if (piece && piece.color === color) {
        safety += 10 // Friendly pieces near king are good
      }
    }
  }

  return safety
}

function evaluateMove(move: Move, board: Board, color: PieceColor): number {
  let score = 0

  // Capture value - HEAVILY prioritize captures
  if (move.captured) {
    score += PIECE_VALUES[move.captured.type] * 10 // 10x multiplier for captures!
    
    // Extra bonus if capturing with lower value piece
    const capturedValue = PIECE_VALUES[move.captured.type]
    const capturingValue = PIECE_VALUES[move.piece.type]
    if (capturingValue < capturedValue) {
      score += (capturedValue - capturingValue) * 5 // Bonus for good trades
    }
  }

  // Center control
  const centerDistance = Math.abs(move.to.row - 3.5) + Math.abs(move.to.col - 3.5)
  score += (7 - centerDistance) * 10

  // Piece development
  if (move.piece.type === "knight" || move.piece.type === "bishop") {
    score += 20
  }

  return score
}

function getPositionBonus(piece: Piece, row: number, col: number): number {
  // Pawns are better in center and advanced
  if (piece.type === "pawn") {
    const advancement = piece.color === "white" ? 7 - row : row
    const centerBonus = Math.abs(col - 3.5) < 2 ? 10 : 0
    return advancement * 5 + centerBonus
  }

  // Knights and bishops better in center
  if (piece.type === "knight" || piece.type === "bishop") {
    const centerDistance = Math.abs(row - 3.5) + Math.abs(col - 3.5)
    return (7 - centerDistance) * 5
  }

  return 0
}
