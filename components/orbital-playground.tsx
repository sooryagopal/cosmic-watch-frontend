'use client';

import React, { useState } from 'react';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Play, Pause } from 'lucide-react';

interface OrbitalPlaygroundProps {
  asteroid: any;
  simulationMode: boolean;
  onSimulationToggle: (mode: boolean) => void;
}

export function OrbitalPlayground({
  asteroid,
  simulationMode,
  onSimulationToggle,
}: OrbitalPlaygroundProps) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [timeScale, setTimeScale] = useState(1);
  const [animationAngle, setAnimationAngle] = useState(0);

  React.useEffect(() => {
    if (!isAnimating) return;

    const interval = setInterval(() => {
      setAnimationAngle((prev) => (prev + 2 * timeScale) % 360);
    }, 50);

    return () => clearInterval(interval);
  }, [isAnimating, timeScale]);

  const diameter = (asteroid.estimated_diameter?.kilometers?.estimated_diameter_max || 0.5) / 10;
  const velocity = asteroid.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || 0;
  const distanceKm = parseFloat(asteroid.close_approach_data?.[0]?.miss_distance?.kilometers || '1000000');
  const distance = distanceKm / 6371;

  const orbitRadius = 80;
  const svgSize = 300;
  const center = svgSize / 2;

  const asteroidX = center + Math.cos((animationAngle * Math.PI) / 180) * orbitRadius;
  const asteroidY = center + Math.sin((animationAngle * Math.PI) / 180) * orbitRadius;
  const asteroidSize = Math.max(3, Math.min(12, diameter * 3));

  return (
    <div className="space-y-4 rounded-xl border border-border/50 bg-card p-6">
      <div>
        <h3 className="font-bold text-foreground">Orbital Visualization</h3>
        <p className="mt-1 text-xs text-muted-foreground">Interactive asteroid trajectory display</p>
      </div>

      <div className="relative overflow-hidden rounded-xl bg-muted/30 flex items-center justify-center" style={{ height: '300px' }}>
        <svg width={svgSize} height={svgSize} viewBox={`0 0 ${svgSize} ${svgSize}`} className="w-full h-full">
          <defs>
            <pattern id="stars" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="5" cy="5" r="0.5" fill="#ffffff" opacity="0.6" />
              <circle cx="15" cy="20" r="0.3" fill="#ffffff" opacity="0.4" />
              <circle cx="25" cy="10" r="0.4" fill="#ffffff" opacity="0.5" />
              <circle cx="35" cy="35" r="0.5" fill="#ffffff" opacity="0.5" />
            </pattern>
            <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
              <polygon points="0 0, 10 3, 0 6" fill="#06b6d4" />
            </marker>
          </defs>
          <rect width={svgSize} height={svgSize} fill="url(#stars)" />

          <circle cx={center} cy={center} r={orbitRadius} fill="none" stroke="#06b6d4" strokeWidth="1" opacity="0.5" strokeDasharray="5,5" />

          <circle cx={center} cy={center} r="8" fill="#3b82f6" opacity="0.8" />
          <circle cx={center} cy={center} r="15" fill="#3b82f6" opacity="0.2" />

          <circle cx={center} cy={center} r={orbitRadius * 0.5} fill="none" stroke="#ef4444" strokeWidth="1" opacity="0.3" strokeDasharray="3,3" />

          <circle cx={asteroidX} cy={asteroidY} r={asteroidSize} fill="#a78bfa" opacity="0.9" />
          <circle cx={asteroidX} cy={asteroidY} r={asteroidSize * 1.5} fill="#a78bfa" opacity="0.3" />

          {isAnimating && (
            <line
              x1={asteroidX}
              y1={asteroidY}
              x2={asteroidX + Math.cos(((animationAngle + 90) * Math.PI) / 180) * 20}
              y2={asteroidY + Math.sin(((animationAngle + 90) * Math.PI) / 180) * 20}
              stroke="#06b6d4"
              strokeWidth="2"
              markerEnd="url(#arrowhead)"
            />
          )}
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs">
        <div className="rounded-xl bg-muted/50 p-2 text-center">
          <p className="text-muted-foreground">Diameter</p>
          <p className="font-semibold text-foreground">{diameter.toFixed(2)}km</p>
        </div>
        <div className="rounded-xl bg-muted/50 p-2 text-center">
          <p className="text-muted-foreground">Velocity</p>
          <p className="font-semibold text-foreground">{velocity.toFixed(1)}km/s</p>
        </div>
        <div className="rounded-xl bg-muted/50 p-2 text-center">
          <p className="text-muted-foreground">Distance</p>
          <p className="font-semibold text-foreground">{distance.toFixed(1)}ER</p>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-xs font-medium text-muted-foreground">Animation Speed</label>
            <span className="text-sm font-semibold text-foreground">{timeScale.toFixed(1)}x</span>
          </div>
          <Slider value={[timeScale]} onValueChange={(v) => setTimeScale(v[0])} min={0.1} max={5} step={0.1} />
        </div>

        <Button onClick={() => setIsAnimating(!isAnimating)} className="w-full" size="sm" variant={isAnimating ? 'default' : 'outline'}>
          {isAnimating ? (
            <>
              <Pause className="h-4 w-4" /> Pause Animation
            </>
          ) : (
            <>
              <Play className="h-4 w-4" /> Play Animation
            </>
          )}
        </Button>

        <Button
          onClick={() => onSimulationToggle(!simulationMode)}
          className="w-full"
          size="sm"
          variant={simulationMode ? 'default' : 'outline'}
        >
          {simulationMode ? 'Impact Simulation Active' : 'Enable What-If Mode'}
        </Button>

        {simulationMode && (
          <div className="rounded-xl bg-yellow-500/15 border border-yellow-500/30 p-3">
            <p className="text-xs font-semibold text-yellow-400">SIMULATION MODE</p>
            <p className="mt-2 text-xs text-yellow-400/90">This is an educational visualization. Not a real prediction.</p>
          </div>
        )}
      </div>
    </div>
  );
}
