'use client';

import { useEffect, useState } from 'react';
import { crowdWatchAPI } from './api';

interface TrendingAsteroid {
  asteroidId: string;
  asteroidName: string;
  communityScore: number;
  upvotes: number;
  downvotes: number;
  totalVotes: number;
  trend: string;
}

interface TrendingProps {
  limit?: number;
  days?: number;
  showTrend?: boolean;
}

export default function TrendingAsteroids({ limit = 5, days = 7, showTrend = true }: TrendingProps) {
  const [asteroids, setAsteroids] = useState<TrendingAsteroid[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        setLoading(true);
        const data = await crowdWatchAPI.getTrendingAsteroids(limit, days);
        setAsteroids(data.trending || []);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load trending');
        setAsteroids([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTrending();
  }, [limit, days]);

  if (loading) {
    return <div className="animate-pulse text-sm text-gray-500">Loading trending asteroids...</div>;
  }

  if (error) {
    return <div className="text-red-500 text-sm">Error: {error}</div>;
  }

  if (asteroids.length === 0) {
    return <div className="text-gray-500 text-sm">No trending asteroids yet</div>;
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
        <span className="text-sm font-semibold text-gray-700">🔥 Trending Asteroids</span>
        <span className="text-xs text-gray-500">Last {days} days</span>
      </div>

      <div className="space-y-2">
        {asteroids.map((asteroid, index) => {
          const trendIcon = asteroid.communityScore > 0 ? '📈' : '📉';
          const scoreColor = asteroid.communityScore > 0 ? 'text-green-600' : 'text-red-600';

          return (
            <div
              key={asteroid.asteroidId}
              className="bg-white p-3 rounded border border-gray-200 hover:shadow-sm transition"
            >
              <div className="flex justify-between items-start gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-500">#{index + 1}</span>
                    <span className="text-sm font-semibold text-gray-800 truncate">
                      {asteroid.asteroidName}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">ID: {asteroid.asteroidId}</div>
                </div>

                {showTrend && (
                  <div className={`text-lg ${scoreColor}`}>{trendIcon}</div>
                )}
              </div>

              <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                <div className="bg-green-50 p-2 rounded border border-green-200">
                  <div className="text-gray-600">👍 Upvotes</div>
                  <div className="font-bold text-green-700">{asteroid.upvotes}</div>
                </div>

                <div className="bg-red-50 p-2 rounded border border-red-200">
                  <div className="text-gray-600">👎 Downvotes</div>
                  <div className="font-bold text-red-700">{asteroid.downvotes}</div>
                </div>

                <div className={`bg-blue-50 p-2 rounded border border-blue-200 ${scoreColor}`}>
                  <div className="text-gray-600">Score</div>
                  <div className={`font-bold ${scoreColor}`}>
                    {asteroid.communityScore > 0 ? '+' : ''}{asteroid.communityScore.toFixed(1)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
