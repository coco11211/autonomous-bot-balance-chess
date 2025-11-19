# Autonomous Chess Bot Arena

A production-ready Windows 11 chess application featuring autonomous AI bots with ELO rating system and real-time performance analytics.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Platform](https://img.shields.io/badge/platform-Windows%2011-lightgrey.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## Features

### 🤖 Multiple AI Bot Strategies
- **Random Bot** (Level 1) - Random move selection
- **Aggressive Bot** (Level 2) - Prioritizes captures and checks
- **Defensive Bot** (Level 3) - Focuses on piece safety
- **Positional Bot** (Level 4) - Values position and center control
- **Tactical Bot** (Level 5) - Uses minimax search (depth 2)
- **Strategic Bot** (Level 6) - Advanced planning (depth 3)
- **Master Bot** (Level 8) - Expert level (depth 4)

### 📊 ELO Rating System
- Accurate ELO calculations using industry-standard formulas
- Real-time rating updates after each game
- Persistent rating storage across sessions
- Rating tiers: Novice → Grandmaster
- Win/Loss/Draw statistics tracking
- Win streak monitoring

### 🏆 Tournament Mode
- Quick Tournament (Top 4 bots)
- Full Round Robin (All bots compete)
- Real-time progress tracking
- Automatic rating updates
- Comprehensive results analysis

### 🎮 Game Features
- Interactive chess board with drag & drop
- Human vs Bot gameplay
- Bot vs Bot auto-play
- Move history tracking
- Undo move functionality
- Game status indicators (Check, Checkmate, Draw)
- Full chess rules implementation

### 📈 Analytics & Statistics
- Real-time leaderboard
- Performance metrics
- Win rate calculations
- Game history tracking
- Rating change visualization

## Installation

### Prerequisites
- Windows 11 (or Windows 10)
- Node.js 16.x or higher
- npm 7.x or higher

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/autonomous-bot-balance-chess.git
   cd autonomous-bot-balance-chess
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run in development mode**
   ```bash
   npm start
   ```

### Building for Production

#### Automated Build (Windows)
```bash
build-windows.bat
```

#### Manual Build
```bash
# Build React application
npm run build

# Create Windows installer
npm run build:win

# Create portable version
npm run build:win-portable
```

The built installers will be located in the `dist/` folder:
- `Autonomous Chess Bot Setup.exe` - Full installer with shortcuts
- `Autonomous Chess Bot.exe` - Portable version (no installation required)

## Usage

### Playing Against a Bot

1. Launch the application
2. Select "Human Player" for White
3. Select any bot for Black (e.g., "Tactical Bot")
4. Make moves by dragging and dropping pieces
5. The bot will automatically respond

### Bot vs Bot Battles

1. Select bots for both White and Black
2. Click "Start Auto-Play"
3. Watch the bots battle in real-time
4. Ratings update automatically after the game

### Running Tournaments

1. Navigate to the "Bot Tournament" panel
2. Choose "Quick Tournament" (top 4) or "Full Round Robin"
3. Watch the progress as bots compete
4. View updated leaderboard after completion

### Menu Commands

- **Ctrl+N** - New Game
- **Ctrl+Z** - Undo Move
- **Ctrl+R** - Reset Game
- **Ctrl+Q** - Exit Application
- **F11** - Toggle Fullscreen

## Project Structure

```
autonomous-bot-balance-chess/
├── src/
│   ├── main.js                      # Electron main process
│   ├── engine/
│   │   ├── ChessEngine.js          # Chess game logic
│   │   ├── BotStrategies.js        # AI bot implementations
│   │   └── RatingSystem.js         # ELO rating calculations
│   └── renderer/
│       ├── index.html              # HTML template
│       ├── index.js                # React entry point
│       ├── styles.css              # Global styles
│       └── components/
│           ├── App.jsx             # Main application component
│           ├── Leaderboard.jsx     # ELO leaderboard display
│           ├── GameControls.jsx    # Game control panel
│           ├── MoveHistory.jsx     # Move history display
│           └── Tournament.jsx      # Tournament system
├── resources/                       # Application resources (icons)
├── build/                          # Webpack build output
├── dist/                           # Distribution packages
├── package.json                    # Dependencies and scripts
├── webpack.config.js               # Webpack configuration
└── build-windows.bat               # Windows build script
```

## Technologies Used

- **Electron** - Cross-platform desktop framework
- **React** - UI framework
- **chess.js** - Chess game logic library
- **react-chessboard** - Interactive chess board component
- **electron-store** - Persistent data storage
- **Webpack** - Module bundler
- **electron-builder** - Application packager

## Development

### Available Scripts

- `npm start` - Start in development mode
- `npm run dev` - Development mode with hot reload
- `npm run build` - Build React application
- `npm run build:win` - Create Windows installer
- `npm run dist` - Build and create distribution
- `npm run clean` - Clean build directories

### Adding New Bots

1. Create a new bot class in `src/engine/BotStrategies.js`:
```javascript
class MyCustomBot extends BotStrategy {
  constructor() {
    super('My Custom Bot', 5, 'Description of strategy');
  }

  selectMove(game) {
    // Implement your strategy here
    const moves = game.moves({ verbose: true });
    return moves[0]; // Return a move
  }
}
```

2. Add to `ALL_BOTS` array:
```javascript
const ALL_BOTS = [
  // ... existing bots
  new MyCustomBot()
];
```

## ELO Rating System

The application uses the standard ELO rating formula:

- **Initial Rating**: 1500
- **K-Factor**: 32
- **Expected Score**: `1 / (1 + 10^((OpponentRating - PlayerRating) / 400))`
- **New Rating**: `OldRating + K * (ActualScore - ExpectedScore)`

### Rating Tiers

| Rating | Tier |
|--------|------|
| 2400+ | Grandmaster |
| 2200-2399 | International Master |
| 2000-2199 | Master |
| 1800-1999 | Expert |
| 1600-1799 | Advanced |
| 1400-1599 | Intermediate |
| 1200-1399 | Beginner |
| <1200 | Novice |

## Performance

- **Move Calculation**: Minimax with alpha-beta pruning
- **Search Depth**: 2-4 plies depending on bot level
- **Move Generation**: Optimized legal move validation
- **UI Rendering**: React with efficient state management
- **Data Persistence**: Automatic saving to local storage

## Troubleshooting

### Application won't start
- Ensure Node.js is installed: `node --version`
- Delete `node_modules` and run `npm install` again
- Check for port conflicts

### Build fails
- Update Node.js to version 16 or higher
- Clear build cache: `npm run clean`
- Check disk space for build output

### Ratings not saving
- Check application permissions
- Verify electron-store is installed
- Check console for error messages

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Credits

- Chess engine powered by [chess.js](https://github.com/jhlywa/chess.js)
- Chess board UI by [react-chessboard](https://github.com/Clariity/react-chessboard)
- Built with [Electron](https://www.electronjs.org/)

## Roadmap

- [ ] Online multiplayer support
- [ ] Opening book integration
- [ ] Endgame tablebase support
- [ ] Game analysis with best moves
- [ ] Export games to PGN
- [ ] Import games from PGN
- [ ] Time controls
- [ ] Custom bot creation UI
- [ ] Cloud rating synchronization
- [ ] Mobile version

## Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Check existing documentation
- Review closed issues for solutions

---

**Built with ♟️ for chess AI enthusiasts**
