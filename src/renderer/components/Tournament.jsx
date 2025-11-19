import React, { useState, useCallback } from 'react';
import ChessEngine from '../../engine/ChessEngine';

const Tournament = ({ allBots, ratingSystem, onComplete, onSave }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentMatch, setCurrentMatch] = useState('');
  const [results, setResults] = useState(null);

  const runTournament = useCallback(async () => {
    setIsRunning(true);
    setProgress(0);
    setResults(null);

    const totalGames = (allBots.length * (allBots.length - 1)) / 2;
    let completedGames = 0;
    const tournamentResults = [];

    for (let i = 0; i < allBots.length; i++) {
      for (let j = i + 1; j < allBots.length; j++) {
        const bot1 = allBots[i];
        const bot2 = allBots[j];

        setCurrentMatch(`${bot1.name} vs ${bot2.name}`);

        // Play game
        const engine = new ChessEngine();
        let moveCount = 0;
        const maxMoves = 200;

        while (!engine.isGameOver() && moveCount < maxMoves) {
          const turn = engine.getTurn();
          const currentBot = turn === 'w' ? bot1 : bot2;

          try {
            const move = currentBot.selectMove(engine.getGame());
            if (move) {
              engine.makeMove(move);
              moveCount++;
            } else {
              break;
            }
          } catch (error) {
            console.error('Tournament game error:', error);
            break;
          }

          // Small delay to prevent UI freezing
          if (moveCount % 10 === 0) {
            await new Promise(resolve => setTimeout(resolve, 10));
          }
        }

        // Determine result
        const status = engine.getGameStatus();
        let result;
        if (status.status === 'checkmate') {
          result = status.winner === 'white' ? 'playerA_win' : 'playerB_win';
        } else {
          result = 'draw';
        }

        // Update ratings
        const ratingChange = ratingSystem.updateRatings(bot1.name, bot2.name, result);

        tournamentResults.push({
          white: bot1.name,
          black: bot2.name,
          result: status.status,
          winner: status.winner,
          moves: moveCount,
          ratingChange
        });

        completedGames++;
        setProgress((completedGames / totalGames) * 100);
      }
    }

    setResults(tournamentResults);
    setIsRunning(false);
    setCurrentMatch('');
    onComplete();
    onSave();
  }, [allBots, ratingSystem, onComplete, onSave]);

  const runQuickTournament = useCallback(async () => {
    setIsRunning(true);
    setProgress(0);
    setResults(null);

    // Select top 4 bots by rating
    const topBots = allBots.slice(0, 4);
    const totalGames = (topBots.length * (topBots.length - 1)) / 2;
    let completedGames = 0;
    const tournamentResults = [];

    for (let i = 0; i < topBots.length; i++) {
      for (let j = i + 1; j < topBots.length; j++) {
        const bot1 = topBots[i];
        const bot2 = topBots[j];

        setCurrentMatch(`${bot1.name} vs ${bot2.name}`);

        const engine = new ChessEngine();
        let moveCount = 0;
        const maxMoves = 150;

        while (!engine.isGameOver() && moveCount < maxMoves) {
          const turn = engine.getTurn();
          const currentBot = turn === 'w' ? bot1 : bot2;

          try {
            const move = currentBot.selectMove(engine.getGame());
            if (move) {
              engine.makeMove(move);
              moveCount++;
            } else {
              break;
            }
          } catch (error) {
            console.error('Tournament game error:', error);
            break;
          }

          if (moveCount % 10 === 0) {
            await new Promise(resolve => setTimeout(resolve, 10));
          }
        }

        const status = engine.getGameStatus();
        let result;
        if (status.status === 'checkmate') {
          result = status.winner === 'white' ? 'playerA_win' : 'playerB_win';
        } else {
          result = 'draw';
        }

        const ratingChange = ratingSystem.updateRatings(bot1.name, bot2.name, result);

        tournamentResults.push({
          white: bot1.name,
          black: bot2.name,
          result: status.status,
          winner: status.winner,
          moves: moveCount,
          ratingChange
        });

        completedGames++;
        setProgress((completedGames / totalGames) * 100);
      }
    }

    setResults(tournamentResults);
    setIsRunning(false);
    setCurrentMatch('');
    onComplete();
    onSave();
  }, [allBots, ratingSystem, onComplete, onSave]);

  return (
    <div className="panel">
      <h2>Bot Tournament</h2>
      <div className="tournament-controls">
        <button
          className="btn"
          onClick={runQuickTournament}
          disabled={isRunning}
        >
          Quick Tournament (Top 4)
        </button>
        <button
          className="btn btn-secondary"
          onClick={runTournament}
          disabled={isRunning}
        >
          Full Round Robin
        </button>

        {isRunning && (
          <div className="tournament-progress">
            <div>Running: {currentMatch}</div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <div style={{ textAlign: 'center', marginTop: '8px', fontSize: '0.9em' }}>
              {Math.round(progress)}%
            </div>
          </div>
        )}

        {results && (
          <div style={{ marginTop: '15px' }}>
            <h3 style={{ fontSize: '1.1em', marginBottom: '10px' }}>
              Tournament Results
            </h3>
            <div className="statistics-grid">
              <div className="stat-card">
                <div className="stat-value">{results.length}</div>
                <div className="stat-label">Games Played</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">
                  {results.filter(r => r.result === 'checkmate').length}
                </div>
                <div className="stat-label">Decisive Games</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tournament;
