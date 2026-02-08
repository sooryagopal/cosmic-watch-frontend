/**
 * Novelty Features API Client
 * Handles all API calls for gamification, summaries, crowd watch, and simulations
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

// ============================================
// GAMIFICATION API
// ============================================

export const gamificationAPI = {
  /**
   * Get labels for a specific asteroid
   */
  async getAsteroidLabels(asteroidId: string) {
    const encodedAsteroidId = encodeURIComponent(asteroidId);
    const url = `${API_BASE_URL}/gamification/asteroids/${encodedAsteroidId}/labels`;
    try {
      const response = await fetch(url);
      if (!response.ok) {
        const error = await response.text();
        console.error(`API Error (${url}): ${response.status} - ${error}`);
        throw new Error(`Failed to fetch labels: ${response.status}`);
      }
      return response.json();
    } catch (err) {
      console.error('Labels API error:', err);
      throw err;
    }
  },

  /**
   * Get all available labels in system
   */
  async getAllLabels() {
    const response = await fetch(`${API_BASE_URL}/gamification/labels`);
    if (!response.ok) throw new Error('Failed to fetch all labels');
    return response.json();
  },

  /**
   * Get asteroids with specific label
   */
  async getAsteroidsByLabel(label: string) {
    const response = await fetch(`${API_BASE_URL}/gamification/labels/${encodeURIComponent(label)}`);
    if (!response.ok) throw new Error('Failed to fetch asteroids by label');
    return response.json();
  },

  /**
   * Get label statistics
   */
  async getLabelStatistics() {
    const response = await fetch(`${API_BASE_URL}/gamification/statistics`);
    if (!response.ok) throw new Error('Failed to fetch label statistics');
    return response.json();
  },
};

// ============================================
// SUMMARIES API
// ============================================

export const summariesAPI = {
  /**
   * Get summary for an asteroid
   */
  async getAsteroidSummary(asteroidId: string, forceRefresh = false) {
    const encodedId = encodeURIComponent(asteroidId);
    const url = `${API_BASE_URL}/summaries/asteroids/${encodedId}${
      forceRefresh ? '?forceRefresh=true' : ''
    }`;
    try {
      const response = await fetch(url);
      if (!response.ok) {
        const error = await response.text();
        console.error(`API Error: ${response.status} - ${error}`);
        throw new Error(`Failed to fetch summary: ${response.status}`);
      }
      return response.json();
    } catch (err) {
      console.error('Summary API error:', err);
      throw err;
    }
  },

  /**
   * Get summaries for multiple asteroids
   */
  async getBatchSummaries(asteroidIds: string[]) {
    const response = await fetch(`${API_BASE_URL}/summaries/batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ asteroidIds }),
    });
    if (!response.ok) throw new Error('Failed to fetch batch summaries');
    return response.json();
  },

  /**
   * Get summary statistics
   */
  async getSummaryStatistics() {
    const response = await fetch(`${API_BASE_URL}/summaries/statistics`);
    if (!response.ok) throw new Error('Failed to fetch summary statistics');
    return response.json();
  },

  /**
   * Regenerate summary for an asteroid
   */
  async regenerateSummary(asteroidId: string) {
    const response = await fetch(
      `${API_BASE_URL}/summaries/asteroids/${asteroidId}/regenerate`,
      { method: 'POST' }
    );
    if (!response.ok) throw new Error('Failed to regenerate summary');
    return response.json();
  },
};

// ============================================
// CROWD WATCH API
// ============================================

export const crowdWatchAPI = {
  /**
   * Add or update user vote
   */
  async addVote(
    asteroidId: string,
    userId: string,
    voteType: 'UPVOTE' | 'DOWNVOTE' | 'NEUTRAL'
  ) {
    const response = await fetch(`${API_BASE_URL}/crowd-watch/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ asteroidId, userId, voteType }),
    });
    if (!response.ok) throw new Error('Failed to add vote');
    return response.json();
  },

  /**
   * Get vote counts for an asteroid
   */
  async getVoteCounts(asteroidId: string) {
    const response = await fetch(
      `${API_BASE_URL}/crowd-watch/asteroids/${asteroidId}/votes`
    );
    if (!response.ok) throw new Error('Failed to fetch vote counts');
    return response.json();
  },

  /**
   * Get trending asteroids
   */
  async getTrendingAsteroids(limit = 10, days = 7) {
    const response = await fetch(
      `${API_BASE_URL}/crowd-watch/trending?limit=${limit}&days=${days}`
    );
    if (!response.ok) throw new Error('Failed to fetch trending asteroids');
    return response.json();
  },

  /**
   * Get user's vote for an asteroid
   */
  async getUserVote(asteroidId: string, userId: string) {
    const response = await fetch(
      `${API_BASE_URL}/crowd-watch/asteroids/${asteroidId}/my-vote?userId=${userId}`
    );
    if (!response.ok) throw new Error('Failed to fetch user vote');
    return response.json();
  },

  /**
   * Get user's vote history
   */
  async getUserVotes(userId: string) {
    const response = await fetch(
      `${API_BASE_URL}/crowd-watch/user/votes?userId=${userId}`
    );
    if (!response.ok) throw new Error('Failed to fetch user votes');
    return response.json();
  },

  /**
   * Get asteroid vote statistics
   */
  async getAsteroidVoteStats(asteroidId: string) {
    const response = await fetch(
      `${API_BASE_URL}/crowd-watch/asteroids/${asteroidId}/statistics`
    );
    if (!response.ok) throw new Error('Failed to fetch vote statistics');
    return response.json();
  },

  /**
   * Get global crowd watch statistics
   */
  async getGlobalStatistics() {
    const response = await fetch(`${API_BASE_URL}/crowd-watch/statistics`);
    if (!response.ok) throw new Error('Failed to fetch global statistics');
    return response.json();
  },

  /**
   * Remove user's vote
   */
  async removeVote(asteroidId: string, userId: string) {
    const response = await fetch(
      `${API_BASE_URL}/crowd-watch/asteroids/${asteroidId}/vote?userId=${userId}`,
      { method: 'DELETE' }
    );
    if (!response.ok) throw new Error('Failed to remove vote');
    return response.json();
  },
};

// ============================================
// SIMULATION API
// ============================================

export const simulationAPI = {
  /**
   * Get full what-if impact scenario
   */
  async getImpactScenario(asteroidId: string) {
    const response = await fetch(`${API_BASE_URL}/simulations/what-if/${asteroidId}`);
    if (!response.ok) throw new Error('Failed to fetch impact scenario');
    return response.json();
  },

  /**
   * Calculate impact energy
   */
  async calculateEnergy(diameterKm: number, velocityKmS: number) {
    const response = await fetch(`${API_BASE_URL}/simulations/energy-calculation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ diameterKm, velocityKmS }),
    });
    if (!response.ok) throw new Error('Failed to calculate energy');
    return response.json();
  },

  /**
   * Calculate crater size
   */
  async calculateCraterSize(diameterKm: number) {
    const response = await fetch(`${API_BASE_URL}/simulations/crater-size`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ diameterKm }),
    });
    if (!response.ok) throw new Error('Failed to calculate crater size');
    return response.json();
  },

  /**
   * Calculate affected area
   */
  async calculateAffectedArea(diameterKm: number) {
    const response = await fetch(`${API_BASE_URL}/simulations/affected-area`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ diameterKm }),
    });
    if (!response.ok) throw new Error('Failed to calculate affected area');
    return response.json();
  },

  /**
   * Get impact probability
   */
  async getImpactProbability(asteroidId: string) {
    const response = await fetch(
      `${API_BASE_URL}/simulations/asteroids/${asteroidId}/impact-probability`
    );
    if (!response.ok) throw new Error('Failed to fetch impact probability');
    return response.json();
  },

  /**
   * Get regional effects
   */
  async getRegionalEffects(diameterKm: number) {
    const response = await fetch(`${API_BASE_URL}/simulations/regional-effects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ diameterKm }),
    });
    if (!response.ok) throw new Error('Failed to fetch regional effects');
    return response.json();
  },

  /**
   * Get global effects
   */
  async getGlobalEffects(diameterKm: number) {
    const response = await fetch(`${API_BASE_URL}/simulations/global-effects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ diameterKm }),
    });
    if (!response.ok) throw new Error('Failed to fetch global effects');
    return response.json();
  },

  /**
   * Get historical comparisons
   */
  async getHistoricalComparisons(asteroidId: string) {
    const response = await fetch(
      `${API_BASE_URL}/simulations/asteroids/${asteroidId}/historical-comparisons`
    );
    if (!response.ok) throw new Error('Failed to fetch historical comparisons');
    return response.json();
  },

  /**
   * Compare multiple scenarios
   */
  async compareScenarios(asteroidDiameters: number[]) {
    const response = await fetch(`${API_BASE_URL}/simulations/compare`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ asteroidDiameters }),
    });
    if (!response.ok) throw new Error('Failed to compare scenarios');
    return response.json();
  },
};

export default {
  gamification: gamificationAPI,
  summaries: summariesAPI,
  crowdWatch: crowdWatchAPI,
  simulation: simulationAPI,
};
