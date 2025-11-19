const { Chess } = require('chess.js');

class ChessEngine {
  constructor() {
    this.game = new Chess();
    this.moveHistory = [];
    this.gameHistory = [];
  }

  // Get current game state
  getGame() {
    return this.game;
  }

  // Get current FEN
  getFEN() {
    return this.game.fen();
  }

  // Get current turn
  getTurn() {
    return this.game.turn();
  }

  // Check if game is over
  isGameOver() {
    return this.game.isGameOver();
  }

  // Get game status
  getGameStatus() {
    if (this.game.isCheckmate()) {
      return {
        status: 'checkmate',
        winner: this.game.turn() === 'w' ? 'black' : 'white'
      };
    }
    if (this.game.isDraw()) {
      return { status: 'draw', reason: this.getDrawReason() };
    }
    if (this.game.isStalemate()) {
      return { status: 'stalemate' };
    }
    if (this.game.isThreefoldRepetition()) {
      return { status: 'draw', reason: 'threefold_repetition' };
    }
    if (this.game.isInsufficientMaterial()) {
      return { status: 'draw', reason: 'insufficient_material' };
    }
    if (this.game.isCheck()) {
      return { status: 'check' };
    }
    return { status: 'ongoing' };
  }

  // Get draw reason
  getDrawReason() {
    if (this.game.isStalemate()) return 'stalemate';
    if (this.game.isThreefoldRepetition()) return 'threefold_repetition';
    if (this.game.isInsufficientMaterial()) return 'insufficient_material';
    return 'fifty_move_rule';
  }

  // Make a move
  makeMove(move) {
    try {
      const result = this.game.move(move);
      if (result) {
        this.moveHistory.push({
          move: result,
          fen: this.game.fen(),
          timestamp: Date.now()
        });
        return { success: true, move: result };
      }
      return { success: false, error: 'Invalid move' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Get all legal moves
  getLegalMoves(square = null) {
    if (square) {
      return this.game.moves({ square, verbose: true });
    }
    return this.game.moves({ verbose: true });
  }

  // Undo last move
  undoMove() {
    const move = this.game.undo();
    if (move) {
      this.moveHistory.pop();
      return { success: true, move };
    }
    return { success: false };
  }

  // Reset game
  reset() {
    this.game.reset();
    this.moveHistory = [];
    return true;
  }

  // Load position from FEN
  loadFEN(fen) {
    try {
      this.game.load(fen);
      this.moveHistory = [];
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Get board position
  getBoard() {
    return this.game.board();
  }

  // Get move history
  getMoveHistory() {
    return this.moveHistory;
  }

  // Get PGN
  getPGN() {
    return this.game.pgn();
  }

  // Load PGN
  loadPGN(pgn) {
    try {
      this.game.loadPgn(pgn);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Evaluate position (simple material count)
  evaluatePosition() {
    const board = this.game.board();
    const pieceValues = {
      'p': 1,
      'n': 3,
      'b': 3,
      'r': 5,
      'q': 9,
      'k': 0
    };

    let whiteScore = 0;
    let blackScore = 0;

    for (let row of board) {
      for (let square of row) {
        if (square) {
          const value = pieceValues[square.type];
          if (square.color === 'w') {
            whiteScore += value;
          } else {
            blackScore += value;
          }
        }
      }
    }

    return whiteScore - blackScore;
  }

  // Get piece count
  getPieceCount() {
    const board = this.game.board();
    const count = { white: {}, black: {} };

    for (let row of board) {
      for (let square of row) {
        if (square) {
          const color = square.color === 'w' ? 'white' : 'black';
          const type = square.type;
          count[color][type] = (count[color][type] || 0) + 1;
        }
      }
    }

    return count;
  }

  // Clone engine
  clone() {
    const cloned = new ChessEngine();
    cloned.game.load(this.game.fen());
    cloned.moveHistory = [...this.moveHistory];
    return cloned;
  }

  // Save game to history
  saveGame(whitePlayer, blackPlayer, result) {
    this.gameHistory.push({
      white: whitePlayer,
      black: blackPlayer,
      result,
      moves: this.moveHistory.length,
      pgn: this.getPGN(),
      timestamp: Date.now()
    });
  }

  // Get game history
  getGameHistory() {
    return this.gameHistory;
  }
}

module.exports = ChessEngine;
