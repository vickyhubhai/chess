"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BotGame } from "@/components/bot-game"
import { FriendGame } from "@/components/friend-game"
import { Leaderboard } from "@/components/leaderboard"
import type { Difficulty } from "@/lib/chess-ai"
import { Trophy, Bot, Users } from "lucide-react"

type GameMode = "menu" | "bot" | "friend" | "leaderboard"

export default function Home() {
  const [gameMode, setGameMode] = useState<GameMode>("menu")
  const [playerName, setPlayerName] = useState("")
  const [difficulty, setDifficulty] = useState<Difficulty>("medium")
  const [showBotSetup, setShowBotSetup] = useState(false)
  const [showFriendSetup, setShowFriendSetup] = useState(false)
  const [timeControl, setTimeControl] = useState<number>(600) // 10 minutes in seconds

  const handlePlayWithBot = () => {
    setShowBotSetup(true)
  }

  const handleStartBotGame = () => {
    if (playerName.trim()) {
      setPlayerName(playerName.trim())
      setGameMode("bot")
    }
  }

  const handlePlayWithFriend = () => {
    setShowFriendSetup(true)
  }

  const handleStartFriendGame = () => {
    setGameMode("friend")
  }

  const handleExitGame = () => {
    setGameMode("menu")
    setShowBotSetup(false)
    setShowFriendSetup(false)
    setPlayerName("")
    setDifficulty("medium")
  }

  if (gameMode === "leaderboard") {
    return <Leaderboard onClose={handleExitGame} />
  }

  if (gameMode === "bot") {
    return <BotGame playerName={playerName} difficulty={difficulty} timeControl={timeControl} onExit={handleExitGame} />
  }

  if (gameMode === "friend") {
    return <FriendGame onExit={handleExitGame} timeControl={timeControl} />
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {!showBotSetup && !showFriendSetup && (
          <Card className="p-6 sm:p-8 md:p-12 border-2 border-primary/30 animate-slide-in-up backdrop-blur-sm bg-card/95">
            <div className="text-center mb-10">
              <h1 className="text-5xl md:text-6xl font-bold mb-4 text-balance bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent animate-in fade-in duration-700">
                Chess Game
              </h1>
              <p className="text-foreground/80 text-lg">Choose your game mode to begin</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Card
                className="p-8 border-2 border-primary/40 hover:border-primary hover:scale-105 transition-all duration-300 cursor-pointer group bg-card/80 backdrop-blur-sm"
                onClick={handlePlayWithBot}
              >
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 mx-auto bg-primary/20 rounded-full flex items-center justify-center group-hover:bg-primary/30 transition-colors">
                    <Bot className="w-8 h-8 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground group-hover:text-primary transition-colors">
                    Play with Bot
                  </h2>
                  <p className="text-sm text-foreground/70">Challenge an AI opponent with multiple difficulty levels</p>
                  <Button className="w-full mt-4 bg-primary hover:bg-primary/90 transition-all duration-300">
                    Select
                  </Button>
                </div>
              </Card>

              <Card
                className="p-8 border-2 border-secondary/40 hover:border-secondary hover:scale-105 transition-all duration-300 cursor-pointer group bg-card/80 backdrop-blur-sm"
                onClick={handlePlayWithFriend}
              >
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 mx-auto bg-secondary/20 rounded-full flex items-center justify-center group-hover:bg-secondary/30 transition-colors">
                    <Users className="w-8 h-8 text-secondary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground group-hover:text-secondary transition-colors">
                    Play with Friend
                  </h2>
                  <p className="text-sm text-foreground/70">Play locally with another person on the same device</p>
                  <Button className="w-full mt-4 bg-secondary hover:bg-secondary/90 transition-all duration-300">
                    Select
                  </Button>
                </div>
              </Card>
            </div>

            <div className="mt-8">
              <Button
                variant="outline"
                className="w-full border-2 border-accent/40 hover:border-accent hover:bg-accent/10 transition-all duration-300 bg-transparent"
                onClick={() => setGameMode("leaderboard")}
              >
                <Trophy className="w-5 h-5 mr-2 text-accent" />
                View Leaderboard
              </Button>
            </div>

            <div className="mt-8 text-center text-sm text-foreground/60">
              <p>All games are automatically saved and recorded</p>
            </div>
          </Card>
        )}

        {showBotSetup && (
          <Card className="p-6 sm:p-8 md:p-12 border-2 border-primary/30 animate-slide-in-up backdrop-blur-sm bg-card/95">
            <div className="mb-6">
              <Button
                variant="ghost"
                onClick={() => setShowBotSetup(false)}
                className="hover:bg-primary/10 transition-colors"
              >
                ← Back
              </Button>
            </div>

            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold mb-3 text-primary">Bot Game Setup</h1>
              <p className="text-foreground/70">Configure your game settings</p>
            </div>

            <div className="space-y-6 max-w-md mx-auto">
              <div className="space-y-2">
                <Label htmlFor="playerName" className="text-foreground">
                  Your Name
                </Label>
                <Input
                  id="playerName"
                  placeholder="Enter your name"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleStartBotGame()}
                  className="border-2 border-primary/30 focus:border-primary transition-colors bg-background/50"
                />
                <p className="text-xs text-primary/70">Enter your name!</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="difficulty" className="text-foreground">
                  Difficulty Level
                </Label>
                <Select value={difficulty} onValueChange={(value) => setDifficulty(value as Difficulty)}>
                  <SelectTrigger id="difficulty" className="border-2 border-primary/30 focus:border-primary">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy - Good for beginners</SelectItem>
                    <SelectItem value="medium">Medium - Moderate challenge</SelectItem>
                    <SelectItem value="hard">Hard - Experienced level</SelectItem>
                    <SelectItem value="advanced">Advanced Hard - Expert (~10% win chance)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="timeControl" className="text-foreground">
                  Time Control
                </Label>
                <Select value={timeControl.toString()} onValueChange={(value) => setTimeControl(parseInt(value))}>
                  <SelectTrigger id="timeControl" className="border-2 border-primary/30 focus:border-primary">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="180">3 minutes</SelectItem>
                    <SelectItem value="300">5 minutes</SelectItem>
                    <SelectItem value="600">10 minutes</SelectItem>
                    <SelectItem value="900">15 minutes</SelectItem>
                    <SelectItem value="1800">30 minutes</SelectItem>
                    <SelectItem value="0">No time limit</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleStartBotGame}
                className="w-full bg-primary hover:bg-primary/90 transition-all duration-300 hover:scale-105"
                size="lg"
                disabled={!playerName.trim()}
              >
                Start Game
              </Button>
            </div>
          </Card>
        )}

        {showFriendSetup && (
          <Card className="p-6 sm:p-8 md:p-12 border-2 border-secondary/30 animate-slide-in-up backdrop-blur-sm bg-card/95">
            <div className="mb-6">
              <Button
                variant="ghost"
                onClick={() => setShowFriendSetup(false)}
                className="hover:bg-secondary/10 transition-colors"
              >
                ← Back
              </Button>
            </div>

            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold mb-3 text-secondary">Friend Game Setup</h1>
              <p className="text-foreground/70">Configure your game settings</p>
            </div>

            <div className="space-y-6 max-w-md mx-auto">
              <div className="space-y-2">
                <Label htmlFor="friendTimeControl" className="text-foreground">
                  Time Control
                </Label>
                <Select value={timeControl.toString()} onValueChange={(value) => setTimeControl(parseInt(value))}>
                  <SelectTrigger id="friendTimeControl" className="border-2 border-secondary/30 focus:border-secondary">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="180">3 minutes</SelectItem>
                    <SelectItem value="300">5 minutes</SelectItem>
                    <SelectItem value="600">10 minutes</SelectItem>
                    <SelectItem value="900">15 minutes</SelectItem>
                    <SelectItem value="1800">30 minutes</SelectItem>
                    <SelectItem value="0">No time limit</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleStartFriendGame}
                className="w-full bg-secondary hover:bg-secondary/90 transition-all duration-300 hover:scale-105"
                size="lg"
              >
                Start Game
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
