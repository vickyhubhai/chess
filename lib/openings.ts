export interface Opening {
  eco: string
  name: string
  moves: string[] // Array of move strings in algebraic notation
}

export const openings: Opening[] = [
  // King's Pawn Openings
  {
    eco: "A00",
    name: "Polish Opening",
    moves: ["b4"]
  },
  {
    eco: "A04",
    name: "Réti Opening",
    moves: ["Nf3"]
  },
  {
    eco: "A05",
    name: "King's Indian Attack",
    moves: ["Nf3", "g3"]
  },
  {
    eco: "B00",
    name: "King's Pawn Game",
    moves: ["e4"]
  },
  {
    eco: "B01",
    name: "Scandinavian Defense",
    moves: ["e4", "d5"]
  },
  {
    eco: "B02",
    name: "Alekhine's Defense",
    moves: ["e4", "Nf6"]
  },
  {
    eco: "B03",
    name: "Alekhine's Defense: Four Pawns Attack",
    moves: ["e4", "Nf6", "e5", "Nd5", "c4", "Nb6", "d4"]
  },
  {
    eco: "B06",
    name: "Modern Defense",
    moves: ["e4", "g6"]
  },
  {
    eco: "B07",
    name: "Pirc Defense",
    moves: ["e4", "d6", "d4", "Nf6", "Nc3", "Nbd7"]
  },
  {
    eco: "B08",
    name: "Pirc Defense: Classical Variation",
    moves: ["e4", "d6", "d4", "Nf6", "Nc3", "Nbd7", "Nf3"]
  },
  {
    eco: "B10",
    name: "Caro-Kann Defense",
    moves: ["e4", "c6"]
  },
  {
    eco: "B12",
    name: "Caro-Kann Defense: Advance Variation",
    moves: ["e4", "c6", "d4", "d5", "e5"]
  },
  {
    eco: "B13",
    name: "Caro-Kann Defense: Exchange Variation",
    moves: ["e4", "c6", "d4", "d5", "exd5", "cxd5"]
  },
  {
    eco: "B14",
    name: "Caro-Kann Defense: Panov-Botvinnik Attack",
    moves: ["e4", "c6", "d4", "d5", "exd5", "cxd5", "c4"]
  },
  {
    eco: "B20",
    name: "Sicilian Defense",
    moves: ["e4", "c5"]
  },
  {
    eco: "B21",
    name: "Sicilian Defense: Smith-Morra Gambit",
    moves: ["e4", "c5", "d4", "cxd4", "c3"]
  },
  {
    eco: "B22",
    name: "Sicilian Defense: Alapin Variation",
    moves: ["e4", "c5", "c3"]
  },
  {
    eco: "B23",
    name: "Sicilian Defense: Closed Variation",
    moves: ["e4", "c5", "Nc3"]
  },
  {
    eco: "B30",
    name: "Sicilian Defense: Old Sicilian",
    moves: ["e4", "c5", "Nf3", "Nc6"]
  },
  {
    eco: "B40",
    name: "Sicilian Defense: French Variation",
    moves: ["e4", "c5", "Nf3", "e6"]
  },
  {
    eco: "B50",
    name: "Sicilian Defense: Wing Gambit",
    moves: ["e4", "c5", "Nf3", "d6", "b4"]
  },
  {
    eco: "B52",
    name: "Sicilian Defense: Canal-Sokolsky Attack",
    moves: ["e4", "c5", "Nf3", "d6", "Bb5+"]
  },
  {
    eco: "B53",
    name: "Sicilian Defense: Chekhover Variation",
    moves: ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Qxd4"]
  },
  {
    eco: "B54",
    name: "Sicilian Defense: Prins Variation",
    moves: ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "f3"]
  },
  {
    eco: "B56",
    name: "Sicilian Defense: Classical Variation",
    moves: ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "Nc6"]
  },
  {
    eco: "B70",
    name: "Sicilian Defense: Dragon Variation",
    moves: ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "g6"]
  },
  {
    eco: "B90",
    name: "Sicilian Defense: Najdorf Variation",
    moves: ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6"]
  },
  {
    eco: "C00",
    name: "French Defense",
    moves: ["e4", "e6"]
  },
  {
    eco: "C01",
    name: "French Defense: Exchange Variation",
    moves: ["e4", "e6", "d4", "d5", "exd5", "exd5"]
  },
  {
    eco: "C02",
    name: "French Defense: Advance Variation",
    moves: ["e4", "e6", "d4", "d5", "e5"]
  },
  {
    eco: "C10",
    name: "French Defense: Rubinstein Variation",
    moves: ["e4", "e6", "d4", "d5", "Nc3", "dxe4"]
  },
  {
    eco: "C11",
    name: "French Defense: Burn Variation",
    moves: ["e4", "e6", "d4", "d5", "Nc3", "Nf6", "Bg5", "dxe4"]
  },
  {
    eco: "C15",
    name: "French Defense: Winawer Variation",
    moves: ["e4", "e6", "d4", "d5", "Nc3", "Bb4"]
  },
  {
    eco: "D00",
    name: "Queen's Pawn Game",
    moves: ["d4"]
  },
  {
    eco: "D01",
    name: "Richter-Veresov Attack",
    moves: ["d4", "d5", "Nc3", "Nf6", "Bg5"]
  },
  {
    eco: "D02",
    name: "Queen's Pawn Game: London System",
    moves: ["d4", "Nf6", "Nf3", "g6", "Bf4"]
  },
  {
    eco: "D04",
    name: "Queen's Pawn Game: Colle System",
    moves: ["d4", "d5", "Nf3", "Nf6", "e3"]
  },
  {
    eco: "D06",
    name: "Queen's Gambit",
    moves: ["d4", "d5", "c4"]
  },
  {
    eco: "D07",
    name: "Queen's Gambit Declined: Chigorin Defense",
    moves: ["d4", "d5", "c4", "Nc6"]
  },
  {
    eco: "D10",
    name: "Slav Defense",
    moves: ["d4", "d5", "c4", "c6"]
  },
  {
    eco: "D11",
    name: "Slav Defense: Slav Gambit",
    moves: ["d4", "d5", "c4", "c6", "Nf3", "Nf6", "Nc3", "dxc4"]
  },
  {
    eco: "D12",
    name: "Slav Defense: Quiet Variation",
    moves: ["d4", "d5", "c4", "c6", "Nf3", "Nf6", "e3", "Bg4"]
  },
  {
    eco: "D15",
    name: "Slav Defense: Two Knights Attack",
    moves: ["d4", "d5", "c4", "c6", "Nf3", "Nf6", "Nc3", "dxc4", "e4"]
  },
  {
    eco: "D20",
    name: "Queen's Gambit Accepted",
    moves: ["d4", "d5", "c4", "dxc4"]
  },
  {
    eco: "D30",
    name: "Queen's Gambit Declined",
    moves: ["d4", "d5", "c4", "e6"]
  },
  {
    eco: "D31",
    name: "Queen's Gambit Declined: Semi-Slav Defense",
    moves: ["d4", "d5", "c4", "e6", "Nc3", "Nf6", "Nf3", "c6"]
  },
  {
    eco: "D35",
    name: "Queen's Gambit Declined: Exchange Variation",
    moves: ["d4", "d5", "c4", "e6", "Nc3", "Nf6", "cxd5", "exd5"]
  },
  {
    eco: "D37",
    name: "Queen's Gambit Declined: Classical Variation",
    moves: ["d4", "d5", "c4", "e6", "Nc3", "Nf6", "Nf3", "Be7"]
  },
  {
    eco: "D40",
    name: "Queen's Gambit Declined: Semi-Tarrasch Defense",
    moves: ["d4", "d5", "c4", "e6", "Nc3", "Nf6", "Nf3", "c5"]
  },
  {
    eco: "D43",
    name: "Queen's Gambit Declined: Semi-Slav Defense",
    moves: ["d4", "d5", "c4", "e6", "Nc3", "Nf6", "Nf3", "c6", "Bg5", "h6", "Bh4", "dxc4"]
  },
  {
    eco: "E00",
    name: "Queen's Pawn Game",
    moves: ["d4", "Nf6", "c4"]
  },
  {
    eco: "E01",
    name: "Catalan Opening",
    moves: ["d4", "Nf6", "c4", "e6", "g3"]
  },
  {
    eco: "E04",
    name: "Catalan Opening: Open Defense",
    moves: ["d4", "Nf6", "c4", "e6", "g3", "dxc4"]
  },
  {
    eco: "E06",
    name: "Catalan Opening: Closed Variation",
    moves: ["d4", "Nf6", "c4", "e6", "g3", "Be7"]
  },
  {
    eco: "E10",
    name: "Blumenfeld Countergambit",
    moves: ["d4", "Nf6", "c4", "e6", "Nf3", "c5", "d5", "b5"]
  },
  {
    eco: "E11",
    name: "Bogo-Indian Defense",
    moves: ["d4", "Nf6", "c4", "e6", "Nf3", "Bb4+"]
  },
  {
    eco: "E12",
    name: "Queen's Indian Defense",
    moves: ["d4", "Nf6", "c4", "e6", "Nf3", "b6"]
  },
  {
    eco: "E14",
    name: "Queen's Indian Defense: Classical Variation",
    moves: ["d4", "Nf6", "c4", "e6", "Nf3", "b6", "e3", "Bb7", "Bd3", "c5", "O-O"]
  },
  {
    eco: "E15",
    name: "Queen's Indian Defense: Fianchetto Variation",
    moves: ["d4", "Nf6", "c4", "e6", "Nf3", "b6", "g3"]
  },
  {
    eco: "E20",
    name: "Nimzo-Indian Defense",
    moves: ["d4", "Nf6", "c4", "e6", "Nc3", "Bb4"]
  },
  {
    eco: "E21",
    name: "Nimzo-Indian Defense: Three Knights Variation",
    moves: ["d4", "Nf6", "c4", "e6", "Nc3", "Bb4", "Nf3"]
  },
  {
    eco: "E24",
    name: "Nimzo-Indian Defense: Saemisch Variation",
    moves: ["d4", "Nf6", "c4", "e6", "Nc3", "Bb4", "a3", "Bxc3+", "bxc3"]
  },
  {
    eco: "E32",
    name: "Nimzo-Indian Defense: Classical Variation",
    moves: ["d4", "Nf6", "c4", "e6", "Nc3", "Bb4", "Qc2"]
  },
  {
    eco: "E34",
    name: "Nimzo-Indian Defense: Classical Variation",
    moves: ["d4", "Nf6", "c4", "e6", "Nc3", "Bb4", "Qc2", "d5"]
  },
  {
    eco: "E60",
    name: "King's Indian Defense",
    moves: ["d4", "Nf6", "c4", "g6"]
  },
  {
    eco: "E61",
    name: "King's Indian Defense: Smyslov Variation",
    moves: ["d4", "Nf6", "c4", "g6", "Nc3", "Bg7", "Nf3", "d6", "Bg5"]
  },
  {
    eco: "E62",
    name: "King's Indian Defense: Fianchetto Variation",
    moves: ["d4", "Nf6", "c4", "g6", "Nc3", "Bg7", "Nf3", "d6", "g3"]
  },
  {
    eco: "E70",
    name: "King's Indian Defense: Normal Variation",
    moves: ["d4", "Nf6", "c4", "g6", "Nc3", "Bg7", "e4"]
  },
  {
    eco: "E71",
    name: "King's Indian Defense: Makogonov Variation",
    moves: ["d4", "Nf6", "c4", "g6", "Nc3", "Bg7", "e4", "d6", "h3"]
  },
  {
    eco: "E73",
    name: "King's Indian Defense: Averbakh Variation",
    moves: ["d4", "Nf6", "c4", "g6", "Nc3", "Bg7", "e4", "d6", "Be2"]
  },
  {
    eco: "E80",
    name: "King's Indian Defense: Sämisch Variation",
    moves: ["d4", "Nf6", "c4", "g6", "Nc3", "Bg7", "e4", "d6", "f3"]
  },
  {
    eco: "E81",
    name: "King's Indian Defense: Sämisch Variation",
    moves: ["d4", "Nf6", "c4", "g6", "Nc3", "Bg7", "e4", "d6", "f3", "O-O"]
  },
  {
    eco: "E90",
    name: "King's Indian Defense: Classical Variation",
    moves: ["d4", "Nf6", "c4", "g6", "Nc3", "Bg7", "e4", "d6", "Nf3"]
  },
  {
    eco: "E91",
    name: "King's Indian Defense: Classical Variation",
    moves: ["d4", "Nf6", "c4", "g6", "Nc3", "Bg7", "e4", "d6", "Nf3", "O-O"]
  }
]

export function detectOpening(moves: string[]): Opening | null {
  // Convert moves to the format expected by our database
  const moveString = moves.join(' ')

  // Find the longest matching opening
  let bestMatch: Opening | null = null
  let longestMatch = 0

  for (const opening of openings) {
    const openingMoves = opening.moves.join(' ')
    if (moveString.startsWith(openingMoves) && opening.moves.length > longestMatch) {
      bestMatch = opening
      longestMatch = opening.moves.length
    }
  }

  return bestMatch
}