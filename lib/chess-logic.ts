export type PieceType = "pawn" | "rook" | "knight" | "bishop" | "queen" | "king"
export type PieceColor = "white" | "black"

export interface Piece {
  type: PieceType
  color: PieceColor
}

export interface Position {
  row: number
  col: number
}

export interface Move {
  from: Position
  to: Position
  piece: Piece
  captured?: Piece
  isEnPassant?: boolean
  isCastling?: boolean
  promotion?: PieceType
}

export type Board = (Piece | null)[][]

export function createInitialBoard(): Board {
  const board: Board = Array(8)
    .fill(null)
    .map(() => Array(8).fill(null))

  // Setup pawns
  for (let col = 0; col < 8; col++) {
    board[1][col] = { type: "pawn", color: "black" }
    board[6][col] = { type: "pawn", color: "white" }
  }

  // Setup other pieces
  const pieceOrder: PieceType[] = ["rook", "knight", "bishop", "queen", "king", "bishop", "knight", "rook"]
  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: pieceOrder[col], color: "black" }
    board[7][col] = { type: pieceOrder[col], color: "white" }
  }

  return board
}

export function isValidPosition(pos: Position): boolean {
  return pos.row >= 0 && pos.row < 8 && pos.col >= 0 && pos.col < 8
}

export function moveToAlgebraic(move: Move): string {
  const piece = move.piece.type === "pawn" ? "" : move.piece.type.charAt(0).toUpperCase()
  const capture = move.captured ? "x" : ""
  const to = `${String.fromCharCode(97 + move.to.col)}${8 - move.to.row}`
  const promotion = move.promotion ? `=${move.promotion.charAt(0).toUpperCase()}` : ""
  const check = "" // We'll add check detection later
  const mate = "" // We'll add mate detection later

  return `${piece}${capture}${to}${promotion}${check}${mate}`
}

export function getPieceAt(board: Board, pos: Position): Piece | null {
  if (!isValidPosition(pos)) return null
  return board[pos.row][pos.col]
}

export function getValidMoves(board: Board, from: Position, lastMove?: Move): Position[] {
  const piece = getPieceAt(board, from)
  if (!piece) return []

  const moves: Position[] = []

  switch (piece.type) {
    case "pawn":
      moves.push(...getPawnMoves(board, from, piece.color, lastMove))
      break
    case "rook":
      moves.push(...getRookMoves(board, from, piece.color))
      break
    case "knight":
      moves.push(...getKnightMoves(board, from, piece.color))
      break
    case "bishop":
      moves.push(...getBishopMoves(board, from, piece.color))
      break
    case "queen":
      moves.push(...getQueenMoves(board, from, piece.color))
      break
    case "king":
      moves.push(...getKingMoves(board, from, piece.color))
      break
  }

  return moves
}

function getPawnMoves(board: Board, from: Position, color: PieceColor, lastMove?: Move): Position[] {
  const moves: Position[] = []
  const direction = color === "white" ? -1 : 1
  const startRow = color === "white" ? 6 : 1

  // Forward move
  const forward = { row: from.row + direction, col: from.col }
  if (isValidPosition(forward) && !getPieceAt(board, forward)) {
    moves.push(forward)

    // Double forward from start
    if (from.row === startRow) {
      const doubleForward = { row: from.row + 2 * direction, col: from.col }
      if (!getPieceAt(board, doubleForward)) {
        moves.push(doubleForward)
      }
    }
  }

  // Captures
  for (const colOffset of [-1, 1]) {
    const capture = { row: from.row + direction, col: from.col + colOffset }
    if (isValidPosition(capture)) {
      const target = getPieceAt(board, capture)
      if (target && target.color !== color) {
        moves.push(capture)
      }

      // En passant
      if (
        lastMove &&
        lastMove.piece.type === "pawn" &&
        Math.abs(lastMove.from.row - lastMove.to.row) === 2 &&
        lastMove.to.row === from.row &&
        lastMove.to.col === capture.col
      ) {
        moves.push(capture)
      }
    }
  }

  return moves
}

function getRookMoves(board: Board, from: Position, color: PieceColor): Position[] {
  return getSlidingMoves(board, from, color, [
    { row: 0, col: 1 },
    { row: 0, col: -1 },
    { row: 1, col: 0 },
    { row: -1, col: 0 },
  ])
}

function getBishopMoves(board: Board, from: Position, color: PieceColor): Position[] {
  return getSlidingMoves(board, from, color, [
    { row: 1, col: 1 },
    { row: 1, col: -1 },
    { row: -1, col: 1 },
    { row: -1, col: -1 },
  ])
}

function getQueenMoves(board: Board, from: Position, color: PieceColor): Position[] {
  return [...getRookMoves(board, from, color), ...getBishopMoves(board, from, color)]
}

function getKnightMoves(board: Board, from: Position, color: PieceColor): Position[] {
  const moves: Position[] = []
  const offsets = [
    { row: 2, col: 1 },
    { row: 2, col: -1 },
    { row: -2, col: 1 },
    { row: -2, col: -1 },
    { row: 1, col: 2 },
    { row: 1, col: -2 },
    { row: -1, col: 2 },
    { row: -1, col: -2 },
  ]

  for (const offset of offsets) {
    const to = { row: from.row + offset.row, col: from.col + offset.col }
    if (isValidPosition(to)) {
      const target = getPieceAt(board, to)
      if (!target || target.color !== color) {
        moves.push(to)
      }
    }
  }

  return moves
}

function getKingMoves(board: Board, from: Position, color: PieceColor): Position[] {
  const moves: Position[] = []

  for (let rowOffset = -1; rowOffset <= 1; rowOffset++) {
    for (let colOffset = -1; colOffset <= 1; colOffset++) {
      if (rowOffset === 0 && colOffset === 0) continue

      const to = { row: from.row + rowOffset, col: from.col + colOffset }
      if (isValidPosition(to)) {
        const target = getPieceAt(board, to)
        if (!target || target.color !== color) {
          moves.push(to)
        }
      }
    }
  }

  return moves
}

function getSlidingMoves(board: Board, from: Position, color: PieceColor, directions: Position[]): Position[] {
  const moves: Position[] = []

  for (const dir of directions) {
    let current = { row: from.row + dir.row, col: from.col + dir.col }

    while (isValidPosition(current)) {
      const target = getPieceAt(board, current)

      if (!target) {
        moves.push({ ...current })
      } else {
        if (target.color !== color) {
          moves.push({ ...current })
        }
        break
      }

      current = { row: current.row + dir.row, col: current.col + dir.col }
    }
  }

  return moves
}

export function makeMove(board: Board, move: Move): Board {
  const newBoard = board.map((row) => [...row])

  newBoard[move.to.row][move.to.col] = newBoard[move.from.row][move.from.col]
  newBoard[move.from.row][move.from.col] = null

  // Handle en passant
  if (move.isEnPassant) {
    const capturedRow = move.from.row
    newBoard[capturedRow][move.to.col] = null
  }

  // Handle promotion
  if (move.promotion) {
    newBoard[move.to.row][move.to.col] = { type: move.promotion, color: move.piece.color }
  }

  return newBoard
}

export function findKing(board: Board, color: PieceColor): Position | null {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col]
      if (piece && piece.type === "king" && piece.color === color) {
        return { row, col }
      }
    }
  }
  return null
}

export function isInCheck(board: Board, color: PieceColor): boolean {
  const kingPos = findKing(board, color)
  if (!kingPos) return false

  const opponentColor = color === "white" ? "black" : "white"

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col]
      if (piece && piece.color === opponentColor) {
        const moves = getValidMoves(board, { row, col })
        if (moves.some((m) => m.row === kingPos.row && m.col === kingPos.col)) {
          return true
        }
      }
    }
  }

  return false
}

export function isCheckmate(board: Board, color: PieceColor): boolean {
  if (!isInCheck(board, color)) return false

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col]
      if (piece && piece.color === color) {
        const moves = getValidMoves(board, { row, col })
        for (const move of moves) {
          const testMove: Move = {
            from: { row, col },
            to: move,
            piece,
          }
          const testBoard = makeMove(board, testMove)
          if (!isInCheck(testBoard, color)) {
            return false
          }
        }
      }
    }
  }

  return true
}

export function isStalemate(board: Board, color: PieceColor): boolean {
  if (isInCheck(board, color)) return false

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col]
      if (piece && piece.color === color) {
        const moves = getValidMoves(board, { row, col })
        for (const move of moves) {
          const testMove: Move = {
            from: { row, col },
            to: move,
            piece,
          }
          const testBoard = makeMove(board, testMove)
          if (!isInCheck(testBoard, color)) {
            return false
          }
        }
      }
    }
  }

  return true
}

export function getPieceSymbol(piece: Piece): string {
  const symbols = {
    white: { king: "♔", queen: "♕", rook: "♖", bishop: "♗", knight: "♘", pawn: "♙" },
    black: { king: "♚", queen: "♛", rook: "♜", bishop: "♝", knight: "♞", pawn: "♟" },
  }
  return symbols[piece.color][piece.type]
}
