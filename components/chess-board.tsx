"use client"

import { type Board, type Position, getPieceSymbol } from "@/lib/chess-logic"
import { cn } from "@/lib/utils"
import { useState, useEffect } from "react"

interface ChessBoardProps {
  board: Board
  selectedSquare: Position | null
  validMoves: Position[]
  onSquareClick: (pos: Position) => void
  flipped?: boolean
  lastMove?: { from: Position; to: Position } | null
}

export function ChessBoard({
  board,
  selectedSquare,
  validMoves,
  onSquareClick,
  flipped = false,
  lastMove,
}: ChessBoardProps) {
  const [animatingSquare, setAnimatingSquare] = useState<Position | null>(null)
  const [capturingSquare, setCapturingSquare] = useState<Position | null>(null)

  useEffect(() => {
    if (lastMove) {
      const capturedPiece = board[lastMove.to.row][lastMove.to.col]
      if (capturedPiece) {
        setCapturingSquare(lastMove.to)
        setTimeout(() => setCapturingSquare(null), 500)
      }

      setAnimatingSquare(lastMove.to)
      const timer = setTimeout(() => setAnimatingSquare(null), 400)
      return () => clearTimeout(timer)
    }
  }, [lastMove, board])

  const isValidMove = (row: number, col: number) => {
    return validMoves.some((m) => m.row === row && m.col === col)
  }

  const isSelected = (row: number, col: number) => {
    return selectedSquare?.row === row && selectedSquare?.col === col
  }

  const isLastMove = (row: number, col: number) => {
    if (!lastMove) return false
    return (
      (lastMove.from.row === row && lastMove.from.col === col) || (lastMove.to.row === row && lastMove.to.col === col)
    )
  }

  const isAnimating = (row: number, col: number) => {
    return animatingSquare?.row === row && animatingSquare?.col === col
  }

  const isCapturing = (row: number, col: number) => {
    return capturingSquare?.row === row && capturingSquare?.col === col
  }

  const renderSquare = (row: number, col: number) => {
    const displayRow = flipped ? 7 - row : row
    const displayCol = flipped ? 7 - col : col
    const piece = board[row][col]
    const isLight = (row + col) % 2 === 0
    const isHighlighted = isValidMove(row, col)
    const selected = isSelected(row, col)
    const wasLastMove = isLastMove(row, col)
    const animating = isAnimating(row, col)
    const capturing = isCapturing(row, col)

    return (
      <button
        key={`${row}-${col}`}
        onClick={() => onSquareClick({ row, col })}
        className={cn(
          "aspect-square flex items-center justify-center text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-medium transition-all duration-300 relative overflow-hidden",
          "hover:brightness-110 active:scale-95",
          isLight ? "bg-[#f0d9b5]" : "bg-[#b58863]",
          selected && "ring-4 ring-primary animate-pulse-border",
          wasLastMove && "bg-primary/30",
          isHighlighted && "after:absolute after:inset-0 after:bg-primary/25 after:animate-square-highlight",
        )}
      >
        {piece && (
          <span
            className={cn(
              "select-none transition-all duration-300 relative z-10",
              piece.color === "white"
                ? "text-[#e0e0e0] filter drop-shadow-[0_3px_6px_rgba(0,0,0,0.8)]"
                : "text-[#000000] filter drop-shadow-[0_2px_4px_rgba(255,255,255,0.5)]",
              animating && "animate-piece-move",
              capturing && "animate-piece-capture",
              selected && "scale-110",
            )}
          >
            {getPieceSymbol(piece)}
          </span>
        )}
        {isHighlighted && !piece && <div className="w-5 h-5 rounded-full bg-primary/50 animate-pulse" />}
        {isHighlighted && piece && (
          <div className="absolute inset-0 border-4 border-primary/70 rounded-sm animate-pulse" />
        )}
      </button>
    )
  }

  const rows = flipped ? [...Array(8)].map((_, i) => 7 - i) : [...Array(8)].map((_, i) => i)
  const cols = flipped ? [...Array(8)].map((_, i) => 7 - i) : [...Array(8)].map((_, i) => i)

  return (
    <div className="w-full max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto animate-slide-in-up">
      <div className="grid grid-cols-8 gap-0 border-4 border-primary/60 rounded-xl overflow-hidden backdrop-blur-sm">
        {rows.map((row) => cols.map((col) => renderSquare(row, col)))}
      </div>

      {/* Coordinates */}
      <div className="flex justify-between px-2 mt-3 text-sm text-primary/80 font-mono">
        {cols.map((col) => (
          <span key={col} className="w-[12.5%] text-center">
            {String.fromCharCode(97 + col)}
          </span>
        ))}
      </div>
    </div>
  )
}
