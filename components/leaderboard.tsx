"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { getLeaderboard } from "@/lib/game-storage"
import { Trophy, TrendingUp, Target } from "lucide-react"

interface LeaderboardProps {
  onClose: () => void
}

export function Leaderboard({ onClose }: LeaderboardProps) {
  const stats = getLeaderboard()

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-3xl p-4 sm:p-6 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Trophy className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold">Leaderboard</h1>
          </div>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>

        {stats.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Target className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg">No games played yet</p>
            <p className="text-sm">Start playing to see your stats here!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {stats.map((player, index) => (
              <Card
                key={player.name}
                className={cn(
                  "p-4 transition-colors",
                  index === 0 && "border-yellow-500 bg-yellow-500/5",
                  index === 1 && "border-gray-400 bg-gray-400/5",
                  index === 2 && "border-orange-600 bg-orange-600/5",
                )}
              >
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center font-bold text-lg">
                    {index === 0 && "🥇"}
                    {index === 1 && "🥈"}
                    {index === 2 && "🥉"}
                    {index > 2 && `#${index + 1}`}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg truncate">{player.name}</h3>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                      <span>Games: {player.totalGames}</span>
                      <span className="text-green-600">W: {player.wins}</span>
                      <span className="text-red-600">L: {player.losses}</span>
                      <span className="text-yellow-600">D: {player.draws}</span>
                    </div>
                  </div>

                  <div className="flex-shrink-0 text-right">
                    <div className="flex items-center gap-1 text-primary font-bold text-xl">
                      <TrendingUp className="w-5 h-5" />
                      {player.winRate.toFixed(1)}%
                    </div>
                    <div className="text-xs text-muted-foreground">Win Rate</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ")
}
