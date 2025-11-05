"use client"

import type { PieceColor } from "@/lib/chess-logic"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface GameStatusProps {
  currentTurn: PieceColor
  isCheck: boolean
  isCheckmate: boolean
  isStalemate: boolean
  moveCount: number
}

export function GameStatus({ currentTurn, isCheck, isCheckmate, isStalemate, moveCount }: GameStatusProps) {
  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">Move</span>
          <span className="text-2xl font-bold">{Math.floor(moveCount / 2) + 1}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">Turn</span>
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "w-4 h-4 rounded-full",
                currentTurn === "white" ? "bg-white border-2 border-foreground" : "bg-foreground",
              )}
            />
            <span className="text-lg font-semibold capitalize">{currentTurn}</span>
          </div>
        </div>

        {isCheckmate && (
          <div className="bg-destructive/10 border border-destructive rounded-lg p-3 text-center">
            <p className="text-destructive font-bold text-lg">Checkmate!</p>
            <p className="text-sm text-muted-foreground mt-1">{currentTurn === "white" ? "Black" : "White"} wins!</p>
          </div>
        )}

        {isStalemate && (
          <div className="bg-muted border border-border rounded-lg p-3 text-center">
            <p className="font-bold text-lg">Stalemate!</p>
            <p className="text-sm text-muted-foreground mt-1">Game is a draw</p>
          </div>
        )}

        {isCheck && !isCheckmate && (
          <div className="bg-destructive/10 border border-destructive rounded-lg p-3 text-center">
            <p className="text-destructive font-bold">Check!</p>
          </div>
        )}
      </div>
    </Card>
  )
}
