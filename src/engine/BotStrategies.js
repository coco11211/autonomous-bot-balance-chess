const { Chess } = require('chess.js');

class BotStrategy {
  constructor(name, difficulty, description) {
    this.name = name;
    this.difficulty = difficulty;
    this.description = description;
  }

  // Override this method in subclasses
  selectMove(game) {
    throw new Error('selectMove must be implemented');
  }

  // Helper: Get random move
  getRandomMove(moves) {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  // Helper: Evaluate position
  evaluatePosition(game) {
    const pieceValues = {
      'p': 100,
      'n': 320,
      'b': 330,
      'r': 500,
      'q': 900,
      'k': 20000
    };

    const board = game.board();
    let score = 0;

    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        const piece = board[i][j];
        if (piece) {
          const value = pieceValues[piece.type];
          score += piece.color === 'w' ? value : -value;
        }
      }
    }

    return score;
  }

  // Helper: Minimax with alpha-beta pruning
  minimax(game, depth, alpha, beta, maximizingPlayer) {
    if (depth === 0 || game.isGameOver()) {
      return this.evaluatePosition(game);
    }

    const moves = game.moves({ verbose: true });

    if (maximizingPlayer) {
      let maxEval = -Infinity;
      for (let move of moves) {
        game.move(move);
        const evaluation = this.minimax(game, depth - 1, alpha, beta, false);
        game.undo();
        maxEval = Math.max(maxEval, evaluation);
        alpha = Math.max(alpha, evaluation);
        if (beta <= alpha) break;
      }
      return maxEval;
    } else {
      let minEval = Infinity;
      for (let move of moves) {
        game.move(move);
        const evaluation = this.minimax(game, depth - 1, alpha, beta, true);
        game.undo();
        minEval = Math.min(minEval, evaluation);
        beta = Math.min(beta, evaluation);
        if (beta <= alpha) break;
      }
      return minEval;
    }
  }
}

// Random Bot - Makes random legal moves
class RandomBot extends BotStrategy {
  constructor() {
    super('Random Bot', 1, 'Makes completely random moves');
  }

  selectMove(game) {
    const moves = game.moves({ verbose: true });
    return this.getRandomMove(moves);
  }
}

// Aggressive Bot - Prioritizes captures and checks
class AggressiveBot extends BotStrategy {
  constructor() {
    super('Aggressive Bot', 2, 'Prefers captures and aggressive moves');
  }

  selectMove(game) {
    const moves = game.moves({ verbose: true });

    // Prioritize captures
    const captures = moves.filter(m => m.captured);
    if (captures.length > 0) {
      return this.getRandomMove(captures);
    }

    // Then checks
    const checks = moves.filter(m => {
      game.move(m);
      const isCheck = game.inCheck();
      game.undo();
      return isCheck;
    });
    if (checks.length > 0) {
      return this.getRandomMove(checks);
    }

    return this.getRandomMove(moves);
  }
}

// Defensive Bot - Prioritizes piece safety
class DefensiveBot extends BotStrategy {
  constructor() {
    super('Defensive Bot', 3, 'Focuses on protecting pieces');
  }

  selectMove(game) {
    const moves = game.moves({ verbose: true });

    // Evaluate safety of each move
    const safetyScores = moves.map(move => {
      game.move(move);
      const score = this.evaluatePosition(game);
      const isCheck = game.inCheck();
      game.undo();

      return {
        move,
        score: score + (isCheck ? 50 : 0)
      };
    });

    // Sort by safety (higher is better for current player)
    safetyScores.sort((a, b) => {
      const multiplier = game.turn() === 'w' ? 1 : -1;
      return (b.score - a.score) * multiplier;
    });

    // Pick from top 3 moves
    const topMoves = safetyScores.slice(0, 3);
    return this.getRandomMove(topMoves.map(m => m.move));
  }
}

// Positional Bot - Values piece position and control
class PositionalBot extends BotStrategy {
  constructor() {
    super('Positional Bot', 4, 'Values good piece positioning');
  }

  selectMove(game) {
    const moves = game.moves({ verbose: true });

    const positionScores = moves.map(move => {
      game.move(move);
      let score = this.evaluatePosition(game);

      // Bonus for center control
      const centerSquares = ['d4', 'd5', 'e4', 'e5'];
      if (centerSquares.includes(move.to)) {
        score += 30;
      }

      // Bonus for piece development
      if (move.piece === 'n' || move.piece === 'b') {
        score += 20;
      }

      game.undo();
      return { move, score };
    });

    positionScores.sort((a, b) => {
      const multiplier = game.turn() === 'w' ? 1 : -1;
      return (b.score - a.score) * multiplier;
    });

    const topMoves = positionScores.slice(0, 3);
    return this.getRandomMove(topMoves.map(m => m.move));
  }
}

// Tactical Bot - Uses minimax algorithm (depth 2)
class TacticalBot extends BotStrategy {
  constructor() {
    super('Tactical Bot', 5, 'Uses basic minimax search');
  }

  selectMove(game) {
    const moves = game.moves({ verbose: true });
    const isWhite = game.turn() === 'w';

    let bestMove = null;
    let bestValue = isWhite ? -Infinity : Infinity;

    for (let move of moves) {
      game.move(move);
      const value = this.minimax(game, 2, -Infinity, Infinity, !isWhite);
      game.undo();

      if ((isWhite && value > bestValue) || (!isWhite && value < bestValue)) {
        bestValue = value;
        bestMove = move;
      }
    }

    return bestMove || this.getRandomMove(moves);
  }
}

// Strategic Bot - Advanced minimax (depth 3)
class StrategicBot extends BotStrategy {
  constructor() {
    super('Strategic Bot', 6, 'Advanced planning with deeper search');
  }

  selectMove(game) {
    const moves = game.moves({ verbose: true });
    const isWhite = game.turn() === 'w';

    let bestMove = null;
    let bestValue = isWhite ? -Infinity : Infinity;

    for (let move of moves) {
      game.move(move);
      const value = this.minimax(game, 3, -Infinity, Infinity, !isWhite);
      game.undo();

      if ((isWhite && value > bestValue) || (!isWhite && value < bestValue)) {
        bestValue = value;
        bestMove = move;
      }
    }

    return bestMove || this.getRandomMove(moves);
  }
}

// Master Bot - Very advanced (depth 4)
class MasterBot extends BotStrategy {
  constructor() {
    super('Master Bot', 8, 'Expert level play with deep calculation');
  }

  selectMove(game) {
    const moves = game.moves({ verbose: true });
    const isWhite = game.turn() === 'w';

    // Prioritize promising moves to search deeper
    const sortedMoves = moves.sort((a, b) => {
      let scoreA = a.captured ? 100 : 0;
      let scoreB = b.captured ? 100 : 0;
      return scoreB - scoreA;
    });

    let bestMove = null;
    let bestValue = isWhite ? -Infinity : Infinity;

    for (let move of sortedMoves.slice(0, 15)) {
      game.move(move);
      const value = this.minimax(game, 4, -Infinity, Infinity, !isWhite);
      game.undo();

      if ((isWhite && value > bestValue) || (!isWhite && value < bestValue)) {
        bestValue = value;
        bestMove = move;
      }
    }

    return bestMove || this.getRandomMove(moves);
  }
}

// Export all bots
const ALL_BOTS = [
  new RandomBot(),
  new AggressiveBot(),
  new DefensiveBot(),
  new PositionalBot(),
  new TacticalBot(),
  new StrategicBot(),
  new MasterBot()
];

module.exports = {
  BotStrategy,
  RandomBot,
  AggressiveBot,
  DefensiveBot,
  PositionalBot,
  TacticalBot,
  StrategicBot,
  MasterBot,
  ALL_BOTS
};
