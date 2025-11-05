"use client"

import { useState, useEffect } from "react"
import {
  type Board,
  type Move,
  type Position,
  type PieceColor,
  type PieceType,
  createInitialBoard,
  getValidMoves,
  makeMove,
  isInCheck,
  isCheckmate,
  isStalemate,
  getPieceAt,
} from "@/lib/chess-logic"
import { saveGame } from "@/lib/game-storage"
import { SoundEffects } from "@/lib/sound-effects"
import { ChessBoard } from "./chess-board"
import { PromotionDialog } from "./promotion-dialog"
import { GameStatus } from "./game-status"
import { MoveHistory } from "./move-history"
import { OpeningDisplay } from "./opening-display"
import { Timer } from "./timer"
import { Button } from "./ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog"

interface FriendGameProps {
  onExit: () => void
  timeControl?: number
}

export function FriendGame({ onExit, timeControl = 600 }: FriendGameProps) {
  const [board, setBoard] = useState<Board>(createInitialBoard())
  const [selectedSquare, setSelectedSquare] = useState<Position | null>(null)
  const [validMoves, setValidMoves] = useState<Position[]>([])
  const [currentTurn, setCurrentTurn] = useState<PieceColor>("white")
  const [moveHistory, setMoveHistory] = useState<Move[]>([])
  const [gameOver, setGameOver] = useState(false)
  const [winner, setWinner] = useState<"white" | "black" | "draw" | null>(null)
  const [currentMoveIndex, setCurrentMoveIndex] = useState(-1) // -1 means current game state
  const [whiteTimeLeft, setWhiteTimeLeft] = useState(timeControl)
  const [blackTimeLeft, setBlackTimeLeft] = useState(timeControl)
  const [pendingPromotion, setPendingPromotion] = useState<{move: Move, newBoard: Board} | null>(null)

  const soundEffects = new SoundEffects()

  // Initialize sound effects
  useEffect(() => {
    soundEffects.init()
  }, [])

  useEffect(() => {
    if (gameOver && winner) {
      saveGame({
        date: new Date().toISOString(),
        mode: "friend",
        moves: moveHistory,
        winner,
      })
    }
  }, [gameOver, winner, moveHistory])

  const handleSquareClick = (pos: Position) => {
    if (gameOver || currentMoveIndex !== -1) return

    const piece = getPieceAt(board, pos)

    // If clicking on own piece, select it (allow re-selection)
    if (piece && piece.color === currentTurn) {
      setSelectedSquare(pos)
      const moves = getValidMoves(board, pos, moveHistory[moveHistory.length - 1])
      // Filter out moves that would leave king in check
      const safeMoves = moves.filter((move) => {
        const testMove: Move = { from: pos, to: move, piece }
        const testBoard = makeMove(board, testMove)
        return !isInCheck(testBoard, currentTurn)
      })
      setValidMoves(safeMoves)
      return
    }

    // If a square is selected and clicking on valid move
    if (selectedSquare) {
      const isValid = validMoves.some((m) => m.row === pos.row && m.col === pos.col)

      if (isValid) {
        const movingPiece = getPieceAt(board, selectedSquare)
        if (!movingPiece) return

        const move: Move = {
          from: selectedSquare,
          to: pos,
          piece: movingPiece,
          captured: getPieceAt(board, pos) || undefined,
        }

        // Check for pawn promotion
        if (movingPiece.type === "pawn" && (pos.row === 0 || pos.row === 7)) {
          const newBoard = makeMove(board, { ...move, promotion: "queen" })
          setPendingPromotion({ move, newBoard })
          setSelectedSquare(null)
          setValidMoves([])
          return
        }

        const newBoard = makeMove(board, move)
        setBoard(newBoard)
        setMoveHistory((prev) => [...prev, move])
        setSelectedSquare(null)
        setValidMoves([])

        // Play sound effect
        if (move.captured) {
          soundEffects.playCapture()
        } else {
          soundEffects.playMove()
        }

        const nextTurn = currentTurn === "white" ? "black" : "white"

        // Check game state
        if (isCheckmate(newBoard, nextTurn)) {
          soundEffects.playCheckmate()
          setGameOver(true)
          setWinner(currentTurn)
        } else if (isStalemate(newBoard, nextTurn)) {
          setGameOver(true)
          setWinner("draw")
        } else if (isInCheck(newBoard, nextTurn)) {
          soundEffects.playCheck()
          setCurrentTurn(nextTurn)
        } else {
          setCurrentTurn(nextTurn)
        }
      } else {
        // Deselect if clicking elsewhere
        setSelectedSquare(null)
        setValidMoves([])
      }
    }
  }

  const handlePromotion = (pieceType: PieceType) => {
    if (!pendingPromotion) return

    const { move } = pendingPromotion
    const promotedMove = { ...move, promotion: pieceType }
    const finalBoard = makeMove(board, promotedMove)
    
    setBoard(finalBoard)
    setMoveHistory((prev) => [...prev, promotedMove])
    setPendingPromotion(null)

    // Play sound effect
    if (promotedMove.captured) {
      soundEffects.playCapture()
    } else {
      soundEffects.playMove()
    }

    const nextTurn = move.piece.color === "white" ? "black" : "white"

    // Check game state
    if (isCheckmate(finalBoard, nextTurn)) {
      soundEffects.playCheckmate()
      setGameOver(true)
      setWinner(move.piece.color)
    } else if (isStalemate(finalBoard, nextTurn)) {
      setGameOver(true)
      setWinner("draw")
    } else if (isInCheck(finalBoard, nextTurn)) {
      soundEffects.playCheck()
      setCurrentTurn(nextTurn)
    } else {
      setCurrentTurn(nextTurn)
    }
  }

  const handleNewGame = () => {
    setBoard(createInitialBoard())
    setSelectedSquare(null)
    setValidMoves([])
    setCurrentTurn("white")
    setMoveHistory([])
    setGameOver(false)
    setWinner(null)
    setCurrentMoveIndex(-1)
    setWhiteTimeLeft(timeControl)
    setBlackTimeLeft(timeControl)
  }

  const handleWhiteTimeUp = () => {
    if (!gameOver) {
      setGameOver(true)
      setWinner("black")
    }
  }

  const handleBlackTimeUp = () => {
    if (!gameOver) {
      setGameOver(true)
      setWinner("white")
    }
  }

  const getBoardAtMove = (moveIndex: number): Board => {
    let tempBoard = createInitialBoard()
    for (let i = 0; i <= moveIndex && i < moveHistory.length; i++) {
      tempBoard = makeMove(tempBoard, moveHistory[i])
    }
    return tempBoard
  }

  const getCurrentBoard = (): Board => {
    return currentMoveIndex === -1 ? board : getBoardAtMove(currentMoveIndex)
  }

  const getCurrentTurn = (): PieceColor => {
    if (currentMoveIndex === -1) return currentTurn
    return (currentMoveIndex + 1) % 2 === 0 ? "white" : "black"
  }

  const goToMove = (index: number) => {
    if (index < -1 || index >= moveHistory.length) return
    setCurrentMoveIndex(index)
    setSelectedSquare(null)
    setValidMoves([])
  }

  const goToStart = () => goToMove(-1)
  const goToEnd = () => goToMove(moveHistory.length - 1)
  const goToPrevious = () => goToMove(currentMoveIndex - 1)
  const goToNext = () => goToMove(currentMoveIndex + 1)

  const undoMove = () => {
    if (currentMoveIndex === -1 && moveHistory.length > 0) {
      // Undo the last move during live play
      const previousBoard = getBoardAtMove(moveHistory.length - 2) // Get board before last move
      setBoard(previousBoard)
      setMoveHistory(prev => prev.slice(0, -1))
      setCurrentTurn(currentTurn === "white" ? "black" : "white")
      setSelectedSquare(null)
      setValidMoves([])
    }
  }

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (timeControl > 0 && !gameOver && currentMoveIndex === -1) {
      interval = setInterval(() => {
        if (currentTurn === "white" && whiteTimeLeft > 0) {
          setWhiteTimeLeft((prev) => {
            if (prev <= 1) {
              handleWhiteTimeUp()
              return 0
            }
            return prev - 1
          })
        } else if (currentTurn === "black" && blackTimeLeft > 0) {
          setBlackTimeLeft((prev) => {
            if (prev <= 1) {
              handleBlackTimeUp()
              return 0
            }
            return prev - 1
          })
        }
      }, 1000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [currentTurn, gameOver, currentMoveIndex, whiteTimeLeft, blackTimeLeft, timeControl])

  const currentBoard = getCurrentBoard()
  const currentGameTurn = getCurrentTurn()
  const checkStatus = isInCheck(currentBoard, currentGameTurn)
  const checkmateStatus = isCheckmate(currentBoard, currentGameTurn)
  const stalemateStatus = isStalemate(currentBoard, currentGameTurn)

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Chess with Friend</h1>
            <p className="text-muted-foreground mt-1 text-sm md:text-base">Local multiplayer</p>
          </div>
          <Button variant="outline" onClick={onExit} className="w-full lg:w-auto">
            Exit Game
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] xl:grid-cols-[1fr_320px] gap-4 md:gap-6">
          <div className="space-y-4">
            <ChessBoard
              board={currentBoard}
              selectedSquare={selectedSquare}
              validMoves={validMoves}
              onSquareClick={handleSquareClick}
              flipped={false}
            />
            
            {/* Move History at Bottom */}
            <MoveHistory 
              moves={moveHistory} 
              currentMoveIndex={currentMoveIndex}
              onGoToMove={goToMove}
            />
          </div>

          <div className="space-y-4 order-first lg:order-last">
            {timeControl > 0 && (
              <>
                <Timer
                  initialTime={whiteTimeLeft}
                  isActive={currentTurn === "white" && !gameOver && currentMoveIndex === -1}
                  onTimeUp={handleWhiteTimeUp}
                  label="White Time"
                />
                <Timer
                  initialTime={blackTimeLeft}
                  isActive={currentTurn === "black" && !gameOver && currentMoveIndex === -1}
                  onTimeUp={handleBlackTimeUp}
                  label="Black Time"
                />
              </>
            )}
            <GameStatus
              currentTurn={currentGameTurn}
              isCheck={checkStatus}
              isCheckmate={checkmateStatus}
              isStalemate={stalemateStatus}
              moveCount={moveHistory.length}
            />
            <OpeningDisplay moves={moveHistory} />
            <div className="flex gap-2">
              <Button 
                onClick={undoMove} 
                className="flex-1 bg-transparent" 
                variant="outline"
                disabled={currentMoveIndex !== -1 || moveHistory.length === 0}
              >
                Undo Move
              </Button>
              <Button onClick={handleNewGame} className="flex-1 bg-transparent" variant="outline">
                New Game
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Game Over Dialog */}
      <Dialog open={gameOver} onOpenChange={setGameOver}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-2xl">
              {winner === "white" ? "White Wins!" : winner === "black" ? "Black Wins!" : "Draw!"}
            </DialogTitle>
            <DialogDescription>
              {winner === "draw"
                ? "The game ended in a draw."
                : `${winner === "white" ? "White" : "Black"} player won the game!`}
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 mt-4">
            <Button onClick={handleNewGame} className="flex-1">
              Play Again
            </Button>
            <Button onClick={onExit} variant="outline" className="flex-1 bg-transparent">
              Exit
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <PromotionDialog
        isOpen={!!pendingPromotion}
        onSelect={handlePromotion}
        color={pendingPromotion?.move.piece.color || "white"}
      />
    </div>
  )
}
