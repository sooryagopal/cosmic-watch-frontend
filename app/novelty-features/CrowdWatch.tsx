'use client';

import { useEffect, useState } from 'react';
import { crowdWatchAPI } from './api';

interface VoteData {
  upvotes: number;
  downvotes: number;
  communityScore: number;
  totalVotes: number;
}

interface CrowdWatchProps {
  asteroidId: string;
  userId?: string;
  asteroidName?: string;
}

export default function CrowdWatch({ asteroidId, userId = 'demo_user', asteroidName }: CrowdWatchProps) {
  const [votes, setVotes] = useState<VoteData | null>(null);
  const [userVote, setUserVote] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [voteData, userVoteData] = await Promise.all([
          crowdWatchAPI.getVoteCounts(asteroidId),
          crowdWatchAPI.getUserVote(asteroidId, userId),
        ]);
        setVotes(voteData);
        setUserVote(userVoteData.voteType);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load votes');
      } finally {
        setLoading(false);
      }
    };

    if (asteroidId) {
      fetchData();
    }
  }, [asteroidId, userId]);

  const handleVote = async (voteType: 'UPVOTE' | 'DOWNVOTE') => {
    try {
      setVoting(true);
      const newVoteType = userVote === voteType ? 'NEUTRAL' : voteType;
      await crowdWatchAPI.addVote(asteroidId, userId, newVoteType);
      setUserVote(newVoteType === 'NEUTRAL' ? null : newVoteType);

      // Refresh vote counts
      const updatedVotes = await crowdWatchAPI.getVoteCounts(asteroidId);
      setVotes(updatedVotes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to vote');
    } finally {
      setVoting(false);
    }
  };

  if (loading) {
    return <div className="animate-pulse">Loading community votes...</div>;
  }

  if (error) {
    return <div className="text-red-500 text-sm">Error: {error}</div>;
  }

  if (!votes) {
    return <div className="text-gray-500 text-sm">No vote data</div>;
  }

  return (
    <div className="space-y-3 bg-blue-50 p-4 rounded-lg border border-blue-200">
      <h3 className="text-sm font-semibold text-gray-700">👥 Community Interest</h3>

      <div className="flex items-center gap-4">
        {/* Upvote Button */}
        <button
          onClick={() => handleVote('UPVOTE')}
          disabled={voting}
          className={`flex items-center gap-2 px-3 py-2 rounded transition ${
            userVote === 'UPVOTE'
              ? 'bg-green-500 text-white'
              : 'bg-white text-green-600 border border-green-300 hover:bg-green-50'
          } disabled:opacity-50`}
        >
          👍
          <span className="font-bold text-sm">{votes.upvotes}</span>
        </button>

        {/* Downvote Button */}
        <button
          onClick={() => handleVote('DOWNVOTE')}
          disabled={voting}
          className={`flex items-center gap-2 px-3 py-2 rounded transition ${
            userVote === 'DOWNVOTE'
              ? 'bg-red-500 text-white'
              : 'bg-white text-red-600 border border-red-300 hover:bg-red-50'
          } disabled:opacity-50`}
        >
          👎
          <span className="font-bold text-sm">{votes.downvotes}</span>
        </button>

        {/* Score */}
        <div className="flex-1 text-right">
          <div className="text-xs text-gray-600">Community Score</div>
          <div className={`text-lg font-bold ${votes.communityScore > 0 ? 'text-green-600' : votes.communityScore < 0 ? 'text-red-600' : 'text-gray-600'}`}>
            {votes.communityScore > 0 ? '+' : ''}{votes.communityScore}
          </div>
        </div>
      </div>

      <div className="text-xs text-gray-600">
        {votes.totalVotes} total votes · Your vote: {userVote || 'None'}
      </div>
    </div>
  );
}
