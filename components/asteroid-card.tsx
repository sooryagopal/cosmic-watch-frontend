'use client';

import { Heart, AlertTriangle, Zap, Sparkles, TrendingUp, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { calculateXRiskIndex } from '@/lib/asteroid-utils';
import { getAsteroidPersonality, getRandomPersonalityQuip } from '@/lib/asteroid-personalities';
import { PersonalityCard } from '@/components/personality-card';

function getRiskColor(score: number) {
  if (score >= 70) return 'bg-red-500/20 border-red-500/50 text-red-400';
  if (score >= 40) return 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400';
  return 'bg-green-500/20 border-green-500/50 text-green-400';
}

function getRiskGradient(score: number) {
  if (score >= 70) return 'from-red-500/10 via-red-500/5';
  if (score >= 40) return 'from-amber-500/10 via-amber-500/5';
  return 'from-emerald-500/10 via-emerald-500/5';
}

function getRiskIcon(score: number) {
  if (score >= 70) return AlertTriangle;
  if (score >= 40) return Zap;
  return Sparkles;
}

interface AsteroidCardProps {
  asteroid: any;
  isSelected: boolean;
  isWatching: boolean;
  onAddToWatchlist: () => void;
}

export function AsteroidCard({
  asteroid,
  isSelected,
  isWatching,
  onAddToWatchlist,
}: AsteroidCardProps) {
  const riskData = calculateXRiskIndex(asteroid);
  const personality = getAsteroidPersonality(asteroid);
  const Icon = getRiskIcon(riskData.score);
  const diameter = (asteroid.estimated_diameter?.kilometers?.estimated_diameter_max || 0.5) / 10;
  const velocity = asteroid.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || 0;
  const distanceKm = parseFloat(asteroid.close_approach_data?.[0]?.miss_distance?.kilometers || '1000000');
  const distance = distanceKm / 6371; // Convert to Earth radii

  return (
    <div
      className={`group relative rounded-xl border transition-all duration-300 overflow-hidden ${
        isSelected 
          ? 'border-primary/50 bg-card shadow-xl shadow-primary/10 scale-[1.02]' 
          : 'border-border/50 bg-card/80 backdrop-blur-sm hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5'
      }`}
    >
      {/* Animated gradient background */}
      <div className={`absolute inset-0 bg-gradient-to-br ${getRiskGradient(riskData.score)} to-transparent opacity-50 group-hover:opacity-70 transition-opacity pointer-events-none`} />
      
      {/* Glow effect for high risk */}
      {riskData.score >= 70 && (
        <div className="absolute -inset-1 bg-gradient-to-r from-red-600/20 via-orange-600/20 to-red-600/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      )}

      <div className="relative p-5">
        {/* Header with Name and Fun Personality */}
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="font-bold text-foreground text-lg truncate">{asteroid.name}</h3>
              {isSelected && (
                <div className="flex-shrink-0 flex h-2 w-2 rounded-full bg-primary animate-pulse">
                  <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-primary opacity-75"></span>
                </div>
              )}
            </div>
            <div className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r ${personality.bgGradient} px-3 py-1.5 text-xs font-semibold border border-white/20 shadow-sm`}>
              <span className="text-base">{personality.emoji}</span>
              <span className={personality.color}>{personality.title}</span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground italic leading-relaxed">
              "{getRandomPersonalityQuip(personality)}"
            </p>
          </div>

          {/* Enhanced X-Risk Index™ Score */}
          <div className={`ml-3 flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-2xl border-2 ${getRiskColor(riskData.score)} shadow-lg backdrop-blur-sm relative overflow-hidden`}>
            {/* Pulse animation for high risk */}
            {riskData.score >= 60 && (
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent animate-pulse" />
            )}
            <div className="text-center relative z-10">
              <div className="flex items-center justify-center gap-1 mb-0.5">
                <Icon className="h-3.5 w-3.5" />
              </div>
              <div className="text-2xl font-bold leading-none">{riskData.score}</div>
              <div className="text-[9px] uppercase tracking-wider mt-0.5 opacity-80 font-semibold">X-Risk™</div>
            </div>
          </div>
        </div>

        {/* Risk progress bar */}
        <div className="mb-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground font-medium">Threat Level</span>
            <span className={`font-bold ${getRiskColor(riskData.score).split(' ')[2]}`}>
              {riskData.level === 'CRITICAL' ? 'CRITICAL' :
               riskData.level === 'HIGH' ? 'HIGH' :
               riskData.level === 'MODERATE' ? 'MODERATE' : 'LOW'}
            </span>
          </div>
          <Progress 
            value={riskData.score} 
            className="h-2 bg-muted/40"
            indicatorClassName={`${
              riskData.score >= 70 ? 'bg-gradient-to-r from-red-600 to-orange-600' :
              riskData.score >= 40 ? 'bg-gradient-to-r from-amber-600 to-yellow-600' :
              'bg-gradient-to-r from-emerald-600 to-green-600'
            } transition-all duration-500`}
          />
        </div>

        {/* Enhanced Details Grid */}
        <div className="mb-4 grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-gradient-to-br from-blue-500/10 to-transparent border border-border/40 p-3 hover:border-primary/30 transition-colors group/card">
            <div className="flex items-center gap-1.5 mb-1.5">
              <Activity className="h-3 w-3 text-blue-500 group-hover/card:scale-110 transition-transform" />
              <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Size</p>
            </div>
            <p className="text-base font-bold">{diameter.toFixed(2)} km</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">
              ~{(diameter * 1000).toFixed(0)}m diameter
            </p>
          </div>
          <div className="rounded-lg bg-gradient-to-br from-violet-500/10 to-transparent border border-border/40 p-3 hover:border-primary/30 transition-colors group/card">
            <div className="flex items-center gap-1.5 mb-1.5">
              <Zap className="h-3 w-3 text-violet-500 group-hover/card:scale-110 transition-transform" />
              <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Speed</p>
            </div>
            <p className="text-base font-bold">{velocity.toFixed(1)} km/s</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">
              {(velocity * 3600).toFixed(0)} km/h
            </p>
          </div>
          <div className="rounded-lg bg-gradient-to-br from-emerald-500/10 to-transparent border border-border/40 p-3 hover:border-primary/30 transition-colors group/card">
            <div className="flex items-center gap-1.5 mb-1.5">
              <TrendingUp className="h-3 w-3 text-emerald-500 group-hover/card:scale-110 transition-transform" />
              <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Distance</p>
            </div>
            <p className="text-base font-bold">{distance.toFixed(1)} ER</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">
              {(distanceKm / 384400).toFixed(2)} lunar dist
            </p>
          </div>
          <div className="rounded-lg bg-gradient-to-br from-amber-500/10 to-transparent border border-border/40 p-3 hover:border-primary/30 transition-colors group/card">
            <div className="flex items-center gap-1.5 mb-1.5">
              <Sparkles className="h-3 w-3 text-amber-500 group-hover/card:scale-110 transition-transform" />
              <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Approach</p>
            </div>
            <p className="text-base font-bold">
              {new Date(asteroid.close_approach_data?.[0]?.close_approach_date || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </p>
            <p className="text-[10px] text-muted-foreground mt-0.5">
              {new Date(asteroid.close_approach_data?.[0]?.close_approach_date || Date.now()).getFullYear()}
            </p>
          </div>
        </div>

        {/* Risk Status Banner */}
        {asteroid.is_potentially_hazardous_asteroid && (
          <div className="mb-4 rounded-lg bg-red-500/10 border border-red-500/30 p-3 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-red-400 flex-shrink-0 animate-pulse" />
            <div>
              <p className="text-xs font-semibold text-red-400">Potentially Hazardous Asteroid</p>
              <p className="text-[10px] text-red-400/70 mt-0.5">NASA JPL classification due to orbit parameters</p>
            </div>
          </div>
        )}

        {/* Action Button */}
        <Button
          onClick={onAddToWatchlist}
          variant={isWatching ? 'default' : 'outline'}
          className="w-full gap-2 font-semibold transition-all hover:scale-[1.02]"
          size="sm"
        >
          <Heart className={`h-4 w-4 transition-all ${isWatching ? 'fill-current scale-110' : 'group-hover:scale-110'}`} />
          {isWatching ? 'Watching' : 'Add to Watchlist'}
        </Button>
      </div>
    </div>
  );
}
