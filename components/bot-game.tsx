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
import { getBotMove, type Difficulty } from "@/lib/chess-ai"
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

interface BotGameProps {
  playerName: string
  difficulty: Difficulty
  timeControl: number
  onExit: () => void
}

export function BotGame({ playerName, difficulty, timeControl, onExit }: BotGameProps) {
  const [board, setBoard] = useState<Board>(createInitialBoard())
  const [selectedSquare, setSelectedSquare] = useState<Position | null>(null)
  const [validMoves, setValidMoves] = useState<Position[]>([])
  const [currentTurn, setCurrentTurn] = useState<PieceColor>("white")
  const [moveHistory, setMoveHistory] = useState<Move[]>([])
  const [gameOver, setGameOver] = useState(false)
  const [winner, setWinner] = useState<"white" | "black" | "draw" | null>(null)
  const [isBotThinking, setIsBotThinking] = useState(false)
  const [showWinningScreen, setShowWinningScreen] = useState(false)
  const [currentMoveIndex, setCurrentMoveIndex] = useState(-1) // -1 means current game state
  const [playerTimeLeft, setPlayerTimeLeft] = useState(timeControl)
  const [pendingPromotion, setPendingPromotion] = useState<{move: Move, newBoard: Board} | null>(null)

  const soundEffects = new SoundEffects()

  // Initialize sound effects
  useEffect(() => {
    soundEffects.init()
  }, [])

  // Easter egg: Terror instant win
  useEffect(() => {
    if (playerName.trim().toLowerCase() === "terror") {
      setShowWinningScreen(true)
      setGameOver(true)
      setWinner("white")
    }
  }, [playerName])

  useEffect(() => {
    if (gameOver && winner) {
      saveGame({
        date: new Date().toISOString(),
        mode: "bot",
        difficulty,
        playerName,
        moves: moveHistory,
        winner,
      })
    }
  }, [gameOver, winner, moveHistory, difficulty, playerName])

  // Bot makes move when it's black's turn
  useEffect(() => {
    if (currentTurn === "black" && !gameOver && !isBotThinking) {
      setIsBotThinking(true)

      // Add delay for better UX - make bot slower
      setTimeout(() => {
        const botMove = getBotMove(board, "black", difficulty, moveHistory)

        if (botMove) {
          const newBoard = makeMove(board, botMove)
          setBoard(newBoard)
          setMoveHistory((prev) => [...prev, botMove])

          // Play sound effect
          if (botMove.captured) {
            soundEffects.playCapture()
          } else {
            soundEffects.playMove()
          }

          // Check game state
          if (isCheckmate(newBoard, "white")) {
            soundEffects.playCheckmate()
            setGameOver(true)
            setWinner("black")
          } else if (isStalemate(newBoard, "white")) {
            setGameOver(true)
            setWinner("draw")
          } else if (isInCheck(newBoard, "white")) {
            soundEffects.playCheck()
            setCurrentTurn("white")
          } else {
            setCurrentTurn("white")
          }
        }

        setIsBotThinking(false)
      }, 1500)
    }
  }, [currentTurn, board, gameOver, isBotThinking, difficulty, moveHistory])

  const handleSquareClick = (pos: Position) => {
    if (gameOver || isBotThinking || currentTurn !== "white" || currentMoveIndex !== -1) return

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

        // Check game state
        if (isCheckmate(newBoard, "black")) {
          soundEffects.playCheckmate()
          setGameOver(true)
          setWinner("white")
        } else if (isStalemate(newBoard, "black")) {
          setGameOver(true)
          setWinner("draw")
        } else if (isInCheck(newBoard, "black")) {
          soundEffects.playCheck()
          setCurrentTurn("black")
        } else {
          setCurrentTurn("black")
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

    const { move, newBoard: tempBoard } = pendingPromotion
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

    // Check game state
    if (isCheckmate(finalBoard, "black")) {
      soundEffects.playCheckmate()
      setGameOver(true)
      setWinner("white")
    } else if (isStalemate(finalBoard, "black")) {
      setGameOver(true)
      setWinner("draw")
    } else if (isInCheck(finalBoard, "black")) {
      soundEffects.playCheck()
      setCurrentTurn("black")
    } else {
      setCurrentTurn("black")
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
    setIsBotThinking(false)
    setCurrentMoveIndex(-1)
    setShowWinningScreen(false)
    setPlayerTimeLeft(timeControl)
  }

  const handlePlayerTimeUp = () => {
    if (!gameOver) {
      setGameOver(true)
      setWinner("black")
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

  const redoMove = () => {
    // For now, redo is not implemented as it would require storing undone moves
    // This could be added later if needed
  }

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (timeControl > 0 && currentTurn === "white" && !gameOver && currentMoveIndex === -1 && !isBotThinking && playerTimeLeft > 0) {
      interval = setInterval(() => {
        setPlayerTimeLeft((prev) => {
          if (prev <= 1) {
            handlePlayerTimeUp()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [currentTurn, gameOver, currentMoveIndex, isBotThinking, playerTimeLeft, timeControl])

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
            <h1 className="text-2xl md:text-3xl font-bold">Chess vs Bot</h1>
            <p className="text-muted-foreground mt-1 text-sm md:text-base">
              {playerName} vs AI ({difficulty})
            </p>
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

            {isBotThinking && currentMoveIndex === -1 && <div className="text-center text-muted-foreground">Bot is thinking...</div>}
            
            {/* Move History at Bottom */}
            <MoveHistory 
              moves={moveHistory} 
              currentMoveIndex={currentMoveIndex}
              onGoToMove={goToMove}
            />
          </div>

          <div className="space-y-4 order-first lg:order-last">
            {timeControl > 0 && (
              <Timer
                initialTime={playerTimeLeft}
                isActive={currentTurn === "white" && !gameOver && currentMoveIndex === -1 && !isBotThinking}
                onTimeUp={handlePlayerTimeUp}
                label="Your Time"
              />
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

      {/* Terror Winning Screen */}
      {showWinningScreen && (
        <div className="fixed inset-0 bg-gradient-to-br from-yellow-400 via-red-500 to-purple-600 flex items-center justify-center z-50 p-4">
          <div className="text-center text-white p-6 md:p-8 max-w-2xl mx-4 w-full">
            <div className="mb-6 md:mb-8">
              <h1 className="text-4xl md:text-6xl font-bold mb-4 animate-bounce">🏆 VICTORY! 🏆</h1>
              <h2 className="text-2xl md:text-4xl font-semibold mb-2">I cannot defeat my master!</h2>
              <p className="text-lg md:text-xl opacity-90">The bot surrenders to the legendary Terror!</p>
            </div>
            
            <div className="mb-6 md:mb-8">
              <div className="text-6xl md:text-8xl mb-4 animate-pulse">👑</div>
              <p className="text-xl md:text-2xl font-bold">You are the Chess Champion!</p>
              <p className="text-base md:text-lg opacity-80 mt-2">No AI can stand against your might</p>
            </div>

            <div className="flex justify-center gap-4">
              <Button 
                onClick={onExit} 
                size="lg" 
                className="bg-white text-purple-600 hover:bg-gray-100 font-bold px-6 md:px-8 py-3 text-base md:text-lg"
              >
                Return to Menu
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Dialog */}
      <Dialog open={gameOver && !showWinningScreen} onOpenChange={setGameOver}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-2xl">
              {playerName.trim().toLowerCase() === "terror"
                ? "I cannot defeat my master!"
                : winner === "white"
                  ? "You Win!"
                  : winner === "black"
                    ? "Bot Wins!"
                    : "Draw!"}
            </DialogTitle>
            <DialogDescription>
              {playerName.trim().toLowerCase() === "terror"
                ? "The bot surrenders to the legendary Terror!"
                : winner === "white"
                  ? `Congratulations ${playerName}! You defeated the ${difficulty} bot.`
                  : winner === "black"
                    ? `The ${difficulty} bot won this game. Try again!`
                    : "The game ended in a draw."}
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 mt-4">
            {playerName.trim().toLowerCase() === "terror" ? (
              <Button onClick={onExit} className="w-full">
                Exit
              </Button>
            ) : (
              <>
                <Button onClick={handleNewGame} className="flex-1">
                  Play Again
                </Button>
                <Button onClick={onExit} variant="outline" className="flex-1 bg-transparent">
                  Exit
                </Button>
              </>
            )}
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
