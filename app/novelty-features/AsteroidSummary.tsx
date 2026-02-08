'use client';

import { useEffect, useState } from 'react';
import { summariesAPI } from './api';
import ReactMarkdown from 'react-markdown';

interface SummaryProps {
  asteroidId: string;
  asteroidName?: string;
}

export default function AsteroidSummary({ asteroidId, asteroidName }: SummaryProps) {
  const [summary, setSummary] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        setLoading(true);
        const data = await summariesAPI.getAsteroidSummary(asteroidId);
        setSummary(data.summary || '');
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load summary');
        setSummary('');
      } finally {
        setLoading(false);
      }
    };

    if (asteroidId) {
      fetchSummary();
    }
  }, [asteroidId]);

  if (loading) {
    return <div className="animate-pulse">Loading summary...</div>;
  }

  if (error) {
    return <div className="text-red-500 text-sm">Error: {error}</div>;
  }

  if (!summary) {
    return <div className="text-gray-500 text-sm">No summary available</div>;
  }

  return (
    <div className="space-y-3 bg-gray-50 p-4 rounded-lg border border-gray-200">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-semibold text-gray-700">📝 Asteroid Summary</h3>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600 transition"
        >
          {isExpanded ? 'Collapse' : 'Expand'}
        </button>
      </div>

      {isExpanded ? (
        <div className="prose prose-sm max-w-none">
          <ReactMarkdown className="text-sm text-gray-700 whitespace-pre-wrap">
            {summary}
          </ReactMarkdown>
        </div>
      ) : (
        <div className="text-sm text-gray-600 line-clamp-3">
          <ReactMarkdown className="prose prose-sm max-w-none">
            {summary.split('\n').slice(0, 3).join('\n')}
          </ReactMarkdown>
        </div>
      )}
    </div>
  );
}
