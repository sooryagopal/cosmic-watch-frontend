'use client';

import { useEffect, useState } from 'react';
import { gamificationAPI } from './api';

interface Label {
  label: string;
  color: string;
  description: string;
}

interface GameLabelsProps {
  asteroidId: string;
  asteroidName?: string;
}

export default function GameLabels({ asteroidId, asteroidName }: GameLabelsProps) {
  const [labels, setLabels] = useState<Label[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLabels = async () => {
      try {
        setLoading(true);
        const data = await gamificationAPI.getAsteroidLabels(asteroidId);
        setLabels(data.labelDetails || []);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load labels');
        setLabels([]);
      } finally {
        setLoading(false);
      }
    };

    if (asteroidId) {
      fetchLabels();
    }
  }, [asteroidId]);

  if (loading) {
    return <div className="animate-pulse">Loading labels...</div>;
  }

  if (error) {
    return <div className="text-red-500 text-sm">Error: {error}</div>;
  }

  if (labels.length === 0) {
    return <div className="text-gray-500 text-sm">No labels assigned</div>;
  }

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-gray-700">Asteroid Characteristics</h3>
      <div className="flex flex-wrap gap-2">
        {labels.map(label => (
          <div
            key={label.label}
            className="px-3 py-1 rounded-full text-white text-xs font-medium hover:opacity-80 transition"
            style={{ backgroundColor: label.color }}
            title={label.description}
          >
            {label.label}
          </div>
        ))}
      </div>
    </div>
  );
}
