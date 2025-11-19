import React, { useState, useEffect, useCallback } from 'react';
import { Chessboard } from 'react-chessboard';
import ChessEngine from '../../engine/ChessEngine';
import { ALL_BOTS } from '../../engine/BotStrategies';
import RatingSystem from '../../engine/RatingSystem';
import Leaderboard from './Leaderboard';
import GameControls from './GameControls';
import MoveHistory from './MoveHistory';
import Tournament from './Tournament';

const { ipcRenderer } = window.require('electron');

const App = () => {
  const [engine] = useState(() => new ChessEngine());
  const [ratingSystem] = useState(() => new RatingSystem());
  const [position, setPosition] = useState(engine.getFEN());
  const [gameStatus, setGameStatus] = useState({ status: 'ongoing' });
  const [whiteBot, setWhiteBot] = useState(null);
  const [blackBot, setBlackBot] = useState(ALL_BOTS[4]); // Tactical Bot
  const [isPlaying, setIsPlaying] = useState(false);
  const [moveHistory, setMoveHistory] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [currentTurn, setCurrentTurn] = useState('white');

  // Load ratings from storage
  useEffect(() => {
    const loadRatings = async () => {
      try {
        const savedData = await ipcRenderer.invoke('store-get', 'ratings');
        if (savedData) {
          ratingSystem.importData(savedData);
          updateRatings();
        } else {
          // Initialize all bots with ratings
          ALL_BOTS.forEach(bot => {
            ratingSystem.initializePlayer(bot.name);
          });
          updateRatings();
        }
      } catch (error) {
        console.error('Error loading ratings:', error);
      }
    };
    loadRatings();
  }, []);

  // Save ratings to storage
  const saveRatings = useCallback(async () => {
    try {
      const data = ratingSystem.exportData();
      await ipcRenderer.invoke('store-set', 'ratings', data);
    } catch (error) {
      console.error('Error saving ratings:', error);
    }
  }, [ratingSystem]);

  // Update ratings display
  const updateRatings = useCallback(() => {
    setRatings(ratingSystem.getAllRatings());
  }, [ratingSystem]);

  // Handle piece drop (human move)
  const onDrop = useCallback((sourceSquare, targetSquare) => {
    if (whiteBot && currentTurn === 'white') return false;
    if (blackBot && currentTurn === 'black') return false;

    const move = engine.makeMove({
      from: sourceSquare,
      to: targetSquare,
      promotion: 'q'
    });

    if (move.success) {
      setPosition(engine.getFEN());
      setMoveHistory(engine.getMoveHistory());
      setCurrentTurn(engine.getTurn() === 'w' ? 'white' : 'black');
      checkGameStatus();
      return true;
    }

    return false;
  }, [engine, whiteBot, blackBot, currentTurn]);

  // Check game status
  const checkGameStatus = useCallback(() => {
    const status = engine.getGameStatus();
    setGameStatus(status);

    if (status.status !== 'ongoing') {
      handleGameEnd(status);
    }
  }, [engine]);

  // Handle game end
  const handleGameEnd = useCallback((status) => {
    if (!whiteBot || !blackBot) return;

    let result;
    if (status.status === 'checkmate') {
      result = status.winner === 'white' ? 'playerA_win' : 'playerB_win';
    } else {
      result = 'draw';
    }

    const ratingChange = ratingSystem.updateRatings(whiteBot.name, blackBot.name, result);
    updateRatings();
    saveRatings();

    console.log('Game ended:', status);
    console.log('Rating changes:', ratingChange);
  }, [whiteBot, blackBot, ratingSystem, updateRatings, saveRatings]);

  // Bot move
  const makeBotMove = useCallback(() => {
    const turn = engine.getTurn();
    const bot = turn === 'w' ? whiteBot : blackBot;

    if (!bot || engine.isGameOver()) {
      setIsPlaying(false);
      return;
    }

    setTimeout(() => {
      try {
        const move = bot.selectMove(engine.getGame());
        if (move) {
          engine.makeMove(move);
          setPosition(engine.getFEN());
          setMoveHistory(engine.getMoveHistory());
          setCurrentTurn(engine.getTurn() === 'w' ? 'white' : 'black');
          checkGameStatus();
        }
      } catch (error) {
        console.error('Bot move error:', error);
        setIsPlaying(false);
      }
    }, 300);
  }, [engine, whiteBot, blackBot, checkGameStatus]);

  // Auto-play effect
  useEffect(() => {
    if (isPlaying && !engine.isGameOver()) {
      const turn = engine.getTurn();
      const shouldBotMove = (turn === 'w' && whiteBot) || (turn === 'b' && blackBot);

      if (shouldBotMove) {
        makeBotMove();
      }
    }
  }, [isPlaying, position, whiteBot, blackBot, makeBotMove, engine]);

  // New game
  const handleNewGame = useCallback(() => {
    engine.reset();
    setPosition(engine.getFEN());
    setMoveHistory([]);
    setGameStatus({ status: 'ongoing' });
    setCurrentTurn('white');
    setIsPlaying(false);
  }, [engine]);

  // Start auto-play
  const handleStartGame = useCallback(() => {
    if (whiteBot && blackBot) {
      setIsPlaying(true);
    }
  }, [whiteBot, blackBot]);

  // Stop auto-play
  const handleStopGame = useCallback(() => {
    setIsPlaying(false);
  }, []);

  // Undo move
  const handleUndo = useCallback(() => {
    engine.undoMove();
    setPosition(engine.getFEN());
    setMoveHistory(engine.getMoveHistory());
    setGameStatus({ status: 'ongoing' });
    setCurrentTurn(engine.getTurn() === 'w' ? 'white' : 'black');
  }, [engine]);

  // Listen for menu commands
  useEffect(() => {
    const handleNewGameCommand = () => handleNewGame();
    const handleUndoCommand = () => handleUndo();
    const handleResetCommand = () => handleNewGame();

    ipcRenderer.on('new-game', handleNewGameCommand);
    ipcRenderer.on('undo-move', handleUndoCommand);
    ipcRenderer.on('reset-game', handleResetCommand);

    return () => {
      ipcRenderer.removeListener('new-game', handleNewGameCommand);
      ipcRenderer.removeListener('undo-move', handleUndoCommand);
      ipcRenderer.removeListener('reset-game', handleResetCommand);
    };
  }, [handleNewGame, handleUndo]);

  return (
    <div className="app-container">
      <div className="main-content">
        <div className="header">
          <h1>Autonomous Chess Bot Arena</h1>
          <p>AI Battle System with ELO Rating & Performance Analytics</p>
        </div>

        <div className="game-area">
          <div className="chess-board-container">
            <div className="board-wrapper">
              <Chessboard
                position={position}
                onPieceDrop={onDrop}
                boardWidth={560}
                customBoardStyle={{
                  borderRadius: '8px',
                  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)'
                }}
              />
            </div>

            <div className="game-info">
              <div className={`game-status ${gameStatus.status}`}>
                {gameStatus.status === 'ongoing' && `Turn: ${currentTurn === 'white' ? 'White' : 'Black'}`}
                {gameStatus.status === 'check' && 'CHECK!'}
                {gameStatus.status === 'checkmate' && `CHECKMATE! ${gameStatus.winner.toUpperCase()} WINS!`}
                {gameStatus.status === 'draw' && 'DRAW'}
                {gameStatus.status === 'stalemate' && 'STALEMATE'}
              </div>

              <GameControls
                whiteBot={whiteBot}
                blackBot={blackBot}
                onWhiteBotChange={setWhiteBot}
                onBlackBotChange={setBlackBot}
                allBots={ALL_BOTS}
                isPlaying={isPlaying}
                onStart={handleStartGame}
                onStop={handleStopGame}
                onNewGame={handleNewGame}
                onUndo={handleUndo}
                gameOver={engine.isGameOver()}
              />
            </div>
          </div>

          <div className="sidebar">
            <Leaderboard ratings={ratings} ratingSystem={ratingSystem} />
            <MoveHistory history={moveHistory} />
            <Tournament
              allBots={ALL_BOTS}
              ratingSystem={ratingSystem}
              onComplete={updateRatings}
              onSave={saveRatings}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
