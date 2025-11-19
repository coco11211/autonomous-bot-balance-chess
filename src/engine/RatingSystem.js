class RatingSystem {
  constructor() {
    // K-factor determines how much ratings change per game
    this.K_FACTOR = 32;
    this.INITIAL_RATING = 1500;

    // Store ratings and statistics
    this.ratings = new Map();
    this.statistics = new Map();
  }

  // Initialize a player's rating
  initializePlayer(playerName) {
    if (!this.ratings.has(playerName)) {
      this.ratings.set(playerName, this.INITIAL_RATING);
      this.statistics.set(playerName, {
        games: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        winStreak: 0,
        maxWinStreak: 0,
        history: []
      });
    }
  }

  // Get a player's rating
  getRating(playerName) {
    this.initializePlayer(playerName);
    return this.ratings.get(playerName);
  }

  // Get all ratings
  getAllRatings() {
    const ratings = [];
    for (let [name, rating] of this.ratings) {
      const stats = this.statistics.get(name);
      ratings.push({
        name,
        rating: Math.round(rating),
        ...stats,
        winRate: stats.games > 0 ? ((stats.wins / stats.games) * 100).toFixed(1) : 0
      });
    }
    return ratings.sort((a, b) => b.rating - a.rating);
  }

  // Calculate expected score
  calculateExpectedScore(ratingA, ratingB) {
    return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
  }

  // Update ratings after a game
  updateRatings(playerA, playerB, result) {
    this.initializePlayer(playerA);
    this.initializePlayer(playerB);

    const ratingA = this.ratings.get(playerA);
    const ratingB = this.ratings.get(playerB);

    const expectedA = this.calculateExpectedScore(ratingA, ratingB);
    const expectedB = this.calculateExpectedScore(ratingB, ratingA);

    // Determine actual scores
    let scoreA, scoreB;
    switch (result) {
      case 'playerA_win':
        scoreA = 1;
        scoreB = 0;
        break;
      case 'playerB_win':
        scoreA = 0;
        scoreB = 1;
        break;
      case 'draw':
        scoreA = 0.5;
        scoreB = 0.5;
        break;
      default:
        throw new Error('Invalid result');
    }

    // Calculate new ratings
    const newRatingA = ratingA + this.K_FACTOR * (scoreA - expectedA);
    const newRatingB = ratingB + this.K_FACTOR * (scoreB - expectedB);

    const oldRatingA = ratingA;
    const oldRatingB = ratingB;

    // Update ratings
    this.ratings.set(playerA, newRatingA);
    this.ratings.set(playerB, newRatingB);

    // Update statistics
    this.updateStatistics(playerA, result === 'playerA_win', result === 'playerB_win', result === 'draw', oldRatingA, newRatingA);
    this.updateStatistics(playerB, result === 'playerB_win', result === 'playerA_win', result === 'draw', oldRatingB, newRatingB);

    return {
      playerA: {
        name: playerA,
        oldRating: Math.round(oldRatingA),
        newRating: Math.round(newRatingA),
        change: Math.round(newRatingA - oldRatingA)
      },
      playerB: {
        name: playerB,
        oldRating: Math.round(oldRatingB),
        newRating: Math.round(newRatingB),
        change: Math.round(newRatingB - oldRatingB)
      }
    };
  }

  // Update player statistics
  updateStatistics(playerName, won, lost, drew, oldRating, newRating) {
    const stats = this.statistics.get(playerName);
    stats.games++;

    if (won) {
      stats.wins++;
      stats.winStreak++;
      stats.maxWinStreak = Math.max(stats.maxWinStreak, stats.winStreak);
    } else {
      stats.winStreak = 0;
      if (lost) {
        stats.losses++;
      } else if (drew) {
        stats.draws++;
      }
    }

    stats.history.push({
      timestamp: Date.now(),
      oldRating: Math.round(oldRating),
      newRating: Math.round(newRating),
      result: won ? 'win' : (lost ? 'loss' : 'draw')
    });

    // Keep only last 50 games in history
    if (stats.history.length > 50) {
      stats.history.shift();
    }
  }

  // Get player statistics
  getStatistics(playerName) {
    this.initializePlayer(playerName);
    return this.statistics.get(playerName);
  }

  // Get leaderboard
  getLeaderboard(limit = 10) {
    return this.getAllRatings().slice(0, limit);
  }

  // Reset all ratings
  resetAllRatings() {
    this.ratings.clear();
    this.statistics.clear();
  }

  // Reset specific player
  resetPlayer(playerName) {
    this.ratings.delete(playerName);
    this.statistics.delete(playerName);
  }

  // Export data
  exportData() {
    return {
      ratings: Array.from(this.ratings.entries()),
      statistics: Array.from(this.statistics.entries())
    };
  }

  // Import data
  importData(data) {
    if (data.ratings) {
      this.ratings = new Map(data.ratings);
    }
    if (data.statistics) {
      this.statistics = new Map(data.statistics);
    }
  }

  // Get rating tier
  getRatingTier(rating) {
    if (rating >= 2400) return { name: 'Grandmaster', color: '#FFD700' };
    if (rating >= 2200) return { name: 'International Master', color: '#C0C0C0' };
    if (rating >= 2000) return { name: 'Master', color: '#CD7F32' };
    if (rating >= 1800) return { name: 'Expert', color: '#9370DB' };
    if (rating >= 1600) return { name: 'Advanced', color: '#4169E1' };
    if (rating >= 1400) return { name: 'Intermediate', color: '#32CD32' };
    if (rating >= 1200) return { name: 'Beginner', color: '#FFA500' };
    return { name: 'Novice', color: '#808080' };
  }

  // Get performance summary
  getPerformanceSummary(playerName) {
    const rating = this.getRating(playerName);
    const stats = this.getStatistics(playerName);
    const tier = this.getRatingTier(rating);

    return {
      name: playerName,
      rating: Math.round(rating),
      tier,
      stats,
      winRate: stats.games > 0 ? ((stats.wins / stats.games) * 100).toFixed(1) : 0,
      recentForm: this.getRecentForm(playerName)
    };
  }

  // Get recent form (last 10 games)
  getRecentForm(playerName) {
    const stats = this.getStatistics(playerName);
    const recentGames = stats.history.slice(-10);

    return recentGames.map(game => game.result.charAt(0).toUpperCase());
  }
}

module.exports = RatingSystem;
