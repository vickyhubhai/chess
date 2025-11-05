"use client"

import { PieceType } from "@/lib/chess-logic"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog"

interface PromotionDialogProps {
  isOpen: boolean
  onSelect: (pieceType: PieceType) => void
  color: "white" | "black"
}

export function PromotionDialog({ isOpen, onSelect, color }: PromotionDialogProps) {
  const pieces: PieceType[] = ["queen", "rook", "bishop", "knight"]
  
  const getPieceSymbol = (type: PieceType): string => {
    const symbols = {
      white: { queen: "♕", rook: "♖", bishop: "♗", knight: "♘" },
      black: { queen: "♛", rook: "♜", bishop: "♝", knight: "♞" }
    }
    return symbols[color][type as keyof typeof symbols.white]
  }

  return (
    <Dialog open={isOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-xl">Choose Promotion</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-4 gap-4 p-4">
          {pieces.map((piece) => (
            <button
              key={piece}
              onClick={() => onSelect(piece)}
              className="aspect-square flex items-center justify-center text-6xl hover:bg-primary/10 rounded-lg transition-all hover:scale-110 active:scale-95"
            >
              <span className={color === "white" ? "text-[#e0e0e0] filter drop-shadow-[0_3px_6px_rgba(0,0,0,0.8)]" : "text-[#000000] filter drop-shadow-[0_2px_4px_rgba(255,255,255,0.5)]"}>
                {getPieceSymbol(piece)}
              </span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
