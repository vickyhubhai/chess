# ♟️ Chess Game with AI

A modern, feature-rich chess game built with Next.js, featuring multiple AI difficulty levels, local multiplayer, and a beautiful responsive UI.

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/pandeyvicky185-gmailcoms-projects/v0-chess-game-with-ai)
[![Built with v0](https://img.shields.io/badge/Built%20with-v0.app-black?style=for-the-badge)](https://v0.app/chat/r6ZYztE1jgO)

## ✨ Features

### 🎮 Game Modes
- **Bot Mode**: Play against AI with multiple difficulty levels
- **Friend Mode**: Local multiplayer for 2 players
- **Time Controls**: Optional time limits for competitive play

### 🤖 AI Difficulty Levels
- **Easy**: Random moves with occasional captures
- **Medium**: Basic evaluation with positional awareness
- **Hard**: Advanced minimax algorithm (depth 3)
- **Advanced**: Nearly unbeatable AI (depth 5, 10% win chance)

### 🎯 Game Features
- **Pawn Promotion**: Automatic promotion with piece selection dialog
- **Move Validation**: Complete chess rules enforcement
- **Check/Checkmate Detection**: Real-time game state analysis
- **Move History**: Horizontal scrolling move history (chess.com style)
- **Sound Effects**: Audio feedback for moves, captures, and game events
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Game Navigation**: Rewind/forward through game history

### 🎨 UI/UX
- **Modern Design**: Built with Shadcn/ui components and Tailwind CSS
- **Dark/Light Theme**: Automatic theme support
- **Visual Feedback**: Highlighted valid moves and selected pieces
- **Piece Visibility**: Optimized contrast for all piece colors
- **Smooth Animations**: Polished user interactions

## 🚀 Live Demo

**[Play Now](https://vercel.com/pandeyvicky185-gmailcoms-projects/v0-chess-game-with-ai)**

## 🛠️ Tech Stack

- **Framework**: Next.js 16.0.0 with Turbopack
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn/ui
- **Icons**: Lucide React
- **Audio**: Web Audio API
- **State Management**: React Hooks
- **AI Algorithm**: Minimax with alpha-beta pruning

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/vickyhubhai/chess-game.git
   cd chess-game
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   pnpm install
   ```

3. **Run development server**
   ```bash
   npm run dev
   # or
   pnpm dev
   ```

4. **Open [http://localhost:3000](http://localhost:3000)**

## 🎲 How to Play

### Bot Mode
1. Select "Play vs Bot" from the main menu
2. Choose your difficulty level (Easy/Medium/Hard/Advanced)
3. Optionally set time controls
4. Click on pieces to select them, then click destination squares
5. Watch the AI make its moves automatically

### Friend Mode
1. Select "Play with Friend" from the main menu
2. Set time controls if desired
3. Take turns making moves
4. The game detects checkmate and stalemate automatically

### Controls
- **Left Click**: Select piece and make moves
- **Move History**: Click on any move to jump to that position
- **Navigation**: Use arrow buttons to browse game history
- **New Game**: Start a fresh game anytime

## 🎵 Sound Effects

The game includes audio feedback for:
- **Move**: Standard piece movement
- **Capture**: When pieces are captured
- **Check**: When a king is in check
- **Checkmate**: When the game ends

## 📱 Responsive Design

The game adapts to different screen sizes:
- **Desktop**: Full layout with sidebar information
- **Tablet**: Optimized spacing and touch targets
- **Mobile**: Compact design with horizontal move history

## 🧠 AI Algorithm

The AI uses a minimax algorithm with:
- **Material Evaluation**: Piece values (Pawn=100, Knight=320, Bishop=330, Rook=500, Queen=900, King=20000)
- **Positional Bonuses**: Center control and piece development
- **Mobility**: Bonus for piece activity
- **King Safety**: Protection evaluation
- **Depth Search**: Easy (random), Medium (heuristic), Hard (depth 3), Advanced (depth 5)

## 🏆 Game Rules

- **Standard Chess Rules**: All traditional chess rules are enforced
- **Check Detection**: Kings cannot move into check
- **Checkmate**: Game ends when king is in check with no legal moves
- **Stalemate**: Draw when player has no legal moves but king is not in check
- **Pawn Promotion**: Pawns promote to any piece when reaching the 8th rank

## 📁 Project Structure

```
chess-game/
├── app/                    # Next.js app directory
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main page
├── components/            # React components
│   ├── bot-game.tsx       # Bot game mode
│   ├── friend-game.tsx    # Local multiplayer
│   ├── chess-board.tsx    # Chess board component
│   ├── move-history.tsx   # Move history display
│   ├── timer.tsx          # Game timer
│   ├── promotion-dialog.tsx # Pawn promotion
│   └── ui/                # Shadcn/ui components
├── lib/                   # Utility libraries
│   ├── chess-ai.ts        # AI algorithm
│   ├── chess-logic.ts     # Game logic
│   ├── sound-effects.ts   # Audio system
│   └── utils.ts           # Helper functions
└── public/                # Static assets
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Built with [v0.app](https://v0.app) - AI-powered UI development
- UI components from [Shadcn/ui](https://ui.shadcn.com/)
- Icons from [Lucide React](https://lucide.dev/)
- Chess logic inspired by standard chess rules

---

**Enjoy playing chess! ♟️**