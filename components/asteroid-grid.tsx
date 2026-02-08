'use client';

import { Sparkles } from 'lucide-react';
import { AsteroidCard } from './asteroid-card';

interface AsteroidGridProps {
  asteroids: any[];
  selectedAsteroid: any;
  onSelectAsteroid: (asteroid: any) => void;
  onAddToWatchlist: (asteroid: any) => void;
  isWatching: (asteroid: any) => boolean;
  isLoading: boolean;
}

export function AsteroidGrid({
  asteroids,
  selectedAsteroid,
  onSelectAsteroid,
  onAddToWatchlist,
  isWatching,
  isLoading,
}: AsteroidGridProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-border/50 bg-card/40 p-8 text-center backdrop-blur-sm">
          <p className="text-muted-foreground">Loading asteroid data from NASA...</p>
        </div>
      </div>
    );
  }

  if (!asteroids || asteroids.length === 0) {
    return (
      <div className="rounded-lg border border-border/50 bg-card/40 p-8 text-center backdrop-blur-sm">
        <Sparkles className="mx-auto h-12 w-12 text-muted-foreground/50" />
        <p className="mt-4 text-muted-foreground">No asteroids detected in this region of space</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight">Near-Earth Objects</h2>
          <p className="text-sm text-muted-foreground">
            Monitoring {asteroids.length} asteroids with real-time X-Risk™ assessment
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {asteroids.map((asteroid) => (
          <div
            key={asteroid.id}
            className={`cursor-pointer transition-all ${selectedAsteroid?.id === asteroid.id ? 'ring-2 ring-accent' : ''}`}
            onClick={() => onSelectAsteroid(asteroid)}
          >
            <AsteroidCard
              asteroid={asteroid}
              isSelected={selectedAsteroid?.id === asteroid.id}
              isWatching={isWatching(asteroid)}
              onAddToWatchlist={() => onAddToWatchlist(asteroid)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
