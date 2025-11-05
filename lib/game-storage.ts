import type { Move } from "./chess-logic"

export interface GameRecord {
  date: string
  mode: "bot" | "friend"
  difficulty?: string
  playerName?: string
  moves: Move[]
  winner: "white" | "black" | "draw"
}

const STORAGE_KEY = "chess_game_records"

export function saveGame(record: GameRecord): void {
  try {
    const records = getGameRecords()
    records.push(record)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
  } catch (error) {
    console.error("Failed to save game:", error)
  }
}

export function getGameRecords(): GameRecord[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error("Failed to load game records:", error)
    return []
  }
}

export function analyzePlayerPatterns(playerName: string): {
  totalGames: number
  wins: number
  losses: number
  draws: number
  commonOpenings: string[]
} {
  const records = getGameRecords()
  const playerGames = records.filter((r) => r.playerName === playerName)

  const wins = playerGames.filter((g) => g.winner === "white").length
  const losses = playerGames.filter((g) => g.winner === "black").length
  const draws = playerGames.filter((g) => g.winner === "draw").length

  return {
    totalGames: playerGames.length,
    wins,
    losses,
    draws,
    commonOpenings: [],
  }
}

export interface PlayerStats {
  name: string
  totalGames: number
  wins: number
  losses: number
  draws: number
  winRate: number
}

export function getLeaderboard(): PlayerStats[] {
  const records = getGameRecords()
  const playerMap = new Map<string, PlayerStats>()

  records.forEach((record) => {
    if (!record.playerName) return

    const name = record.playerName
    const existing = playerMap.get(name) || {
      name,
      totalGames: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      winRate: 0,
    }

    existing.totalGames++
    if (record.winner === "white") existing.wins++
    else if (record.winner === "black") existing.losses++
    else existing.draws++

    existing.winRate = existing.totalGames > 0 ? (existing.wins / existing.totalGames) * 100 : 0

    playerMap.set(name, existing)
  })

  return Array.from(playerMap.values()).sort((a, b) => b.winRate - a.winRate || b.wins - a.wins)
}
