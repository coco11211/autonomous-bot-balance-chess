import React from 'react';

const Leaderboard = ({ ratings, ratingSystem }) => {
  return (
    <div className="panel">
      <h2>ELO Leaderboard</h2>
      <div className="leaderboard">
        {ratings.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#aaa', padding: '20px' }}>
            No ratings yet. Play some games to see the leaderboard!
          </div>
        ) : (
          ratings.map((player, index) => {
            const tier = ratingSystem.getRatingTier(player.rating);
            return (
              <div key={player.name} className="leaderboard-item">
                <div className="leaderboard-rank">#{index + 1}</div>
                <div className="leaderboard-name">
                  {player.name}
                  <span
                    className="tier-badge"
                    style={{ backgroundColor: tier.color }}
                  >
                    {tier.name}
                  </span>
                </div>
                <div className="leaderboard-rating">{player.rating}</div>
                <div className="leaderboard-stats">
                  {player.games}G | {player.wins}W-{player.losses}L-{player.draws}D
                  <br />
                  Win Rate: {player.winRate}%
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
