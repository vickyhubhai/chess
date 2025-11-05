"use client"

import { useMemo } from "react"
import type { Move } from "@/lib/chess-logic"
import { moveToAlgebraic } from "@/lib/chess-logic"
import { detectOpening } from "@/lib/openings"
import { Card } from "@/components/ui/card"
import { BookOpen } from "lucide-react"

interface OpeningDisplayProps {
  moves: Move[]
}

export function OpeningDisplay({ moves }: OpeningDisplayProps) {
  const currentOpening = useMemo(() => {
    const algebraicMoves = moves.map(move => moveToAlgebraic(move))
    return detectOpening(algebraicMoves)
  }, [moves])

  if (!currentOpening) {
    return (
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <BookOpen className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm text-muted-foreground">Opening</h3>
        </div>
        <p className="text-sm text-muted-foreground">No opening detected</p>
      </Card>
    )
  }

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 mb-2">
        <BookOpen className="w-4 h-4 text-primary" />
        <h3 className="font-semibold text-sm text-foreground">Opening</h3>
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-primary">{currentOpening.name}</p>
        <p className="text-xs text-muted-foreground">ECO: {currentOpening.eco}</p>
        <div className="text-xs text-muted-foreground">
          <span className="font-medium">Moves: </span>
          {currentOpening.moves.slice(0, Math.min(currentOpening.moves.length, 6)).join(', ')}
          {currentOpening.moves.length > 6 && '...'}
        </div>
      </div>
    </Card>
  )
}