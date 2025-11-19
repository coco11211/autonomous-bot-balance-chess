import React from 'react';

const GameControls = ({
  whiteBot,
  blackBot,
  onWhiteBotChange,
  onBlackBotChange,
  allBots,
  isPlaying,
  onStart,
  onStop,
  onNewGame,
  onUndo,
  gameOver
}) => {
  return (
    <div>
      <div className="bot-selector">
        <div>
          <label>White Player:</label>
          <select
            value={whiteBot?.name || 'human'}
            onChange={(e) => {
              const bot = allBots.find(b => b.name === e.target.value);
              onWhiteBotChange(bot || null);
            }}
            disabled={isPlaying}
          >
            <option value="human">Human Player</option>
            {allBots.map(bot => (
              <option key={bot.name} value={bot.name}>
                {bot.name} (Level {bot.difficulty})
              </option>
            ))}
          </select>
          {whiteBot && (
            <div className="bot-info">{whiteBot.description}</div>
          )}
        </div>

        <div>
          <label>Black Player:</label>
          <select
            value={blackBot?.name || 'human'}
            onChange={(e) => {
              const bot = allBots.find(b => b.name === e.target.value);
              onBlackBotChange(bot || null);
            }}
            disabled={isPlaying}
          >
            <option value="human">Human Player</option>
            {allBots.map(bot => (
              <option key={bot.name} value={bot.name}>
                {bot.name} (Level {bot.difficulty})
              </option>
            ))}
          </select>
          {blackBot && (
            <div className="bot-info">{blackBot.description}</div>
          )}
        </div>
      </div>

      <div className="controls">
        {!isPlaying ? (
          <button
            className="btn btn-success"
            onClick={onStart}
            disabled={!whiteBot || !blackBot || gameOver}
          >
            Start Auto-Play
          </button>
        ) : (
          <button className="btn btn-secondary" onClick={onStop}>
            Stop
          </button>
        )}

        <button
          className="btn"
          onClick={onNewGame}
          disabled={isPlaying}
        >
          New Game
        </button>

        <button
          className="btn"
          onClick={onUndo}
          disabled={isPlaying || gameOver}
        >
          Undo Move
        </button>
      </div>
    </div>
  );
};

export default GameControls;
