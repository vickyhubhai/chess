"use client"

import type { Move } from "@/lib/chess-logic"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, SkipBack, SkipForward } from "lucide-react"

interface MoveHistoryProps {
  moves: Move[]
  currentMoveIndex?: number
  onGoToMove?: (index: number) => void
}

export function MoveHistory({ moves, currentMoveIndex = -1, onGoToMove }: MoveHistoryProps) {
  const formatMove = (move: Move, index: number): string => {
    const from = `${String.fromCharCode(97 + move.from.col)}${8 - move.from.row}`
    const to = `${String.fromCharCode(97 + move.to.col)}${8 - move.to.row}`
    const capture = move.captured ? "x" : "-"
    return `${from}${capture}${to}`
  }

  const movePairs: [Move, Move | null][] = []
  for (let i = 0; i < moves.length; i += 2) {
    movePairs.push([moves[i], moves[i + 1] || null])
  }

  return (
    <Card className="p-3">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-sm text-muted-foreground">Move History</h3>
        
        {/* Navigation Controls */}
        {onGoToMove && (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onGoToMove(-1)}
              disabled={currentMoveIndex === -1}
              className="h-7 w-7 p-0"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onGoToMove(currentMoveIndex - 1)}
              disabled={currentMoveIndex <= -1}
              className="h-7 w-7 p-0"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <span className="text-xs text-muted-foreground min-w-[50px] text-center">
              {currentMoveIndex === -1 ? "Live" : `${currentMoveIndex + 1}`}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onGoToMove(currentMoveIndex + 1)}
              disabled={currentMoveIndex >= moves.length - 1}
              className="h-7 w-7 p-0"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onGoToMove(moves.length - 1)}
              disabled={currentMoveIndex === moves.length - 1 || moves.length === 0}
              className="h-7 w-7 p-0"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </div>

      {/* Multi-line Move History with Wrapping */}
      <div className="w-full">
        <div className="flex flex-wrap items-center gap-2 pb-2">
          {movePairs.length === 0 ? (
            <p className="text-sm text-muted-foreground py-2">No moves yet</p>
          ) : (
            movePairs.map((pair, index) => {
              const moveIndex1 = index * 2
              const moveIndex2 = index * 2 + 1
              const isCurrentMove1 = currentMoveIndex === moveIndex1
              const isCurrentMove2 = currentMoveIndex === moveIndex2

              return (
                <div key={index} className="flex items-center gap-1 text-sm font-mono">
                  <span className="text-muted-foreground">{index + 1}.</span>
                  <button
                    onClick={() => onGoToMove && onGoToMove(moveIndex1)}
                    className={`px-2 py-1 rounded transition-colors ${
                      isCurrentMove1 ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                    }`}
                  >
                    {formatMove(pair[0], moveIndex1)}
                  </button>
                  {pair[1] && (
                    <button
                      onClick={() => onGoToMove && onGoToMove(moveIndex2)}
                      className={`px-2 py-1 rounded transition-colors ${
                        isCurrentMove2 ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                      }`}
                    >
                      {formatMove(pair[1], moveIndex2)}
                    </button>
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>
    </Card>
  )
}
