'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Play, Pause, RotateCcw } from 'lucide-react';

interface AsteroidOrbitData {
  name: string;
  color: string;
  semiMajorAxis: number;
  eccentricity: number;
  inclination: number;
  period: number;
  currentAngle: number;
  riskLevel?: 'High' | 'Medium' | 'Low';
  velocity: number;
  diameter: number;
  missDistance: number;
  closeApproachDate: string;
}

const asteroidData: AsteroidOrbitData[] = [
  {
    name: 'Apophis',
    color: '#ff4444',
    semiMajorAxis: 0.92,
    eccentricity: 0.19,
    inclination: 3.3,
    period: 0.89,
    currentAngle: 0,
    riskLevel: 'High',
    velocity: 30.7,
    diameter: 370,
    missDistance: 0.031,
    closeApproachDate: '2026-02-20'
  },
  {
    name: '2024 NX7',
    color: '#ff8844',
    semiMajorAxis: 1.1,
    eccentricity: 0.15,
    inclination: 2.1,
    period: 1.15,
    currentAngle: 45,
    riskLevel: 'High',
    velocity: 18.5,
    diameter: 285,
    missDistance: 0.089,
    closeApproachDate: '2026-02-18'
  },
  {
    name: '2023 DW',
    color: '#ffaa44',
    semiMajorAxis: 0.98,
    eccentricity: 0.12,
    inclination: 5.2,
    period: 0.98,
    currentAngle: 90,
    riskLevel: 'Medium',
    velocity: 22.3,
    diameter: 160,
    missDistance: 0.064,
    closeApproachDate: '2026-02-25'
  },
  {
    name: '2024 BC2',
    color: '#44ff88',
    semiMajorAxis: 1.5,
    eccentricity: 0.08,
    inclination: 0.9,
    period: 1.84,
    currentAngle: 135,
    riskLevel: 'Low',
    velocity: 15.2,
    diameter: 95,
    missDistance: 0.156,
    closeApproachDate: '2026-02-22'
  },
];

interface Orbital3DViewProps {
  className?: string;
}

export function Orbital3DView({ className }: Orbital3DViewProps) {
  const [time, setTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeSpeed, setTimeSpeed] = useState(1);

  // Animation loop
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setTime((prev) => prev + timeSpeed * 0.01);
    }, 50);

    return () => clearInterval(interval);
  }, [isPlaying, timeSpeed]);

  const resetAnimation = () => {
    setTime(0);
    setIsPlaying(false);
  };

  return (
    <div className={`relative ${className || 'w-full h-screen'}`}>
      {/* Background */}
      <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-950 to-black rounded-lg overflow-hidden flex items-center justify-center">
        {/* Animated background grid */}
        <div className="absolute inset-0 opacity-10">
          <svg width="100%" height="100%" className="animate-pulse">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        {/* Solar System SVG Visualization */}
        <div className="relative w-full h-full flex items-center justify-center">
          <svg
            width="100%"
            height="100%"
            viewBox="-600 -600 1200 1200"
            className="drop-shadow-2xl"
          >
            {/* Background stars (radial gradient) */}
            <defs>
              <radialGradient id="sunGradient">
                <stop offset="0%" stopColor="#ffff99" />
                <stop offset="100%" stopColor="#ffdd44" />
              </radialGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Orbital paths */}
            {asteroidData.map((asteroid) => {
              const a = asteroid.semiMajorAxis * 80; // Scaled for visibility
              const b = a * (1 - asteroid.eccentricity);
              return (
                <ellipse
                  key={`orbit-${asteroid.name}`}
                  cx="0"
                  cy="0"
                  rx={a}
                  ry={b}
                  fill="none"
                  stroke={asteroid.color}
                  strokeWidth="1"
                  opacity="0.3"
                  strokeDasharray="5,5"
                />
              );
            })}

            {/* Sun */}
            <circle
              cx="0"
              cy="0"
              r="15"
              fill="url(#sunGradient)"
              filter="url(#glow)"
              className="drop-shadow-lg"
            />
            <text
              x="0"
              y="35"
              textAnchor="middle"
              fill="#ffdd44"
              fontSize="12"
              fontWeight="bold"
            >
              Sun
            </text>

            {/* Earth orbit reference */}
            <circle
              cx="0"
              cy="0"
              r={280}
              fill="none"
              stroke="#4da6ff"
              strokeWidth="1"
              opacity="0.2"
              strokeDasharray="10,10"
            />

            {/* Asteroids */}
            {asteroidData.map((asteroid) => {
              const angle =
                (time / asteroid.period + asteroid.currentAngle / 360) *
                2 *
                Math.PI;
              const a = asteroid.semiMajorAxis * 80;
              const b = a * (1 - asteroid.eccentricity);
              const x = a * Math.cos(angle);
              const y = b * Math.sin(angle);

              const asteroidSize = Math.sqrt(asteroid.diameter) * 0.3;
              const riskColor =
                asteroid.riskLevel === 'High'
                  ? '#ff4444'
                  : asteroid.riskLevel === 'Medium'
                    ? '#ffaa44'
                    : '#44ff88';

              return (
                <g key={`asteroid-${asteroid.name}`}>
                  {/* Glow effect */}
                  <circle
                    cx={x}
                    cy={y}
                    r={asteroidSize * 1.5}
                    fill={riskColor}
                    opacity="0.2"
                    className="transition-opacity"
                  />

                  {/* Asteroid */}
                  <circle
                    cx={x}
                    cy={y}
                    r={asteroidSize}
                    fill={asteroid.color}
                    stroke={riskColor}
                    strokeWidth="1"
                    opacity="0.9"
                    className="transition-all hover:opacity-100"
                  />

                  {/* Label */}
                  <text
                    x={x}
                    y={y - asteroidSize - 10}
                    textAnchor="middle"
                    fill={asteroid.color}
                    fontSize="11"
                    fontWeight="600"
                    pointerEvents="none"
                    className="transition-all"
                  >
                    {asteroid.name}
                  </text>

                  {/* Distance indicator */}
                  <text
                    x={x}
                    y={y + asteroidSize + 15}
                    textAnchor="middle"
                    fill={riskColor}
                    fontSize="9"
                    opacity="0.7"
                    pointerEvents="none"
                  >
                    {asteroid.missDistance.toFixed(3)} AU
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Control Panel */}
        <div className="absolute bottom-4 left-4 right-4 bg-black/80 backdrop-blur-sm rounded-lg p-4 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant={isPlaying ? 'default' : 'outline'}
                onClick={() => setIsPlaying(!isPlaying)}
                className="gap-2"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-4 w-4" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    Play
                  </>
                )}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={resetAnimation}
                className="gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </Button>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <label className="text-sm">Speed:</label>
                <input
                  type="range"
                  min="0.5"
                  max="5"
                  step="0.5"
                  value={timeSpeed}
                  onChange={(e) => setTimeSpeed(parseFloat(e.target.value))}
                  className="w-24"
                />
                <span className="text-sm font-mono">{timeSpeed.toFixed(1)}x</span>
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            {asteroidData.map((asteroid) => (
              <div key={asteroid.name} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: asteroid.color }}
                />
                <div>
                  <div className="font-semibold">{asteroid.name}</div>
                  <div className="text-gray-400">
                    Risk:{' '}
                    <span
                      style={{
                        color:
                          asteroid.riskLevel === 'High'
                            ? '#ff4444'
                            : asteroid.riskLevel === 'Medium'
                              ? '#ffaa44'
                              : '#44ff88',
                      }}
                    >
                      {asteroid.riskLevel}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Time display */}
        <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-sm rounded-lg px-4 py-2 text-white text-sm font-mono">
          Time: {(time * 365).toFixed(1)} days
        </div>
      </div>
    </div>
  );
}
