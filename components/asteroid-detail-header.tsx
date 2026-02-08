'use client';

import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Rocket, Gauge, Ruler, Calendar, AlertTriangle, Shield, Star,
  TrendingUp, Zap, Eye, EyeOff, Info, Clock, Target, Flame,
} from 'lucide-react';
import { calculateXRiskIndex } from '@/lib/asteroid-utils';

interface AsteroidDetailHeaderProps {
  asteroid: any;
  onClose?: () => void;
  isWatching?: boolean;
  onToggleWatch?: () => void;
}

export function AsteroidDetailHeader({ asteroid, onClose, isWatching, onToggleWatch }: AsteroidDetailHeaderProps) {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  const xRiskIndexData = calculateXRiskIndex(asteroid);
  const xRiskIndex = xRiskIndexData.score;
  const diameter = asteroid.estimated_diameter?.kilometers?.estimated_diameter_max || 0;
  const velocity = parseFloat(asteroid.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || 0);
  const missDistance = parseFloat(asteroid.close_approach_data?.[0]?.miss_distance?.kilometers || 0);
  const missDistanceAU = (missDistance / 149597870.7).toFixed(4);
  const isPHA = asteroid.is_potentially_hazardous_asteroid;
  const closeApproachDate = asteroid.close_approach_data?.[0]?.close_approach_date_full || 'Unknown';

  // Risk level from X-Risk Index
  const getRiskLevel = () => {
    if (xRiskIndex >= 70) return { label: 'CRITICAL', color: 'red', bg: 'bg-red-500', textColor: 'text-red-600 dark:text-red-400', glow: 'shadow-red-500/50' };
    if (xRiskIndex >= 50) return { label: 'HIGH', color: 'orange', bg: 'bg-orange-500', textColor: 'text-orange-600 dark:text-orange-400', glow: 'shadow-orange-500/50' };
    if (xRiskIndex >= 30) return { label: 'MODERATE', color: 'amber', bg: 'bg-amber-500', textColor: 'text-amber-600 dark:text-amber-400', glow: 'shadow-amber-500/50' };
    return { label: 'LOW', color: 'emerald', bg: 'bg-emerald-500', textColor: 'text-emerald-600 dark:text-emerald-400', glow: 'shadow-emerald-500/50' };
  };

  const riskLevel = getRiskLevel();

  // Size comparison
  const sizeComparison = diameter < 0.01 ? 'Car-sized' :
                        diameter < 0.05 ? 'House-sized' :
                        diameter < 0.15 ? 'Stadium-sized' :
                        diameter < 0.3 ? 'City block' :
                        'Mountain-sized';

  // Speed comparison  
  const speedComparison = velocity < 10 ? 'Subsonic aircraft' :
                         velocity < 20 ? 'Orbital velocity' :
                         velocity < 30 ? 'Escape velocity' :
                         'Hypersonic missile';

  return (
    <div className={`rounded-xl border border-border/50 bg-gradient-to-br from-card via-card to-accent/5 overflow-hidden transition-all duration-500 ${mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 animate-pulse pointer-events-none" />
      
      <div className="relative p-6 space-y-5">
        {/* Header row */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2">
              <div className={`h-3 w-3 rounded-full ${riskLevel.bg} ${riskLevel.glow} shadow-lg animate-pulse`} />
              <h3 className="text-2xl font-bold text-foreground truncate">{asteroid.name}</h3>
              {isPHA && (
                <Badge variant="destructive" className="animate-pulse flex items-center gap-1 px-2 py-0.5">
                  <AlertTriangle className="h-3 w-3" />
                  PHA
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground">NASA JPL Reference: {asteroid.id || asteroid.name}</p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {onToggleWatch && (
              <Button
                size="sm"
                variant={isWatching ? "default" : "outline"}
                onClick={onToggleWatch}
                className="gap-2"
              >
                {isWatching ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                {isWatching ? 'Watching' : 'Watch'}
              </Button>
            )}
          </div>
        </div>

        {/* X-Risk Score with visual bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className={`h-4 w-4 ${riskLevel.color === 'red' ? 'text-red-500' : riskLevel.color === 'orange' ? 'text-orange-500' : riskLevel.color === 'amber' ? 'text-amber-500' : 'text-emerald-500'}`} />
              <span className="text-sm font-semibold text-foreground">X-Risk Index™</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-2xl font-bold ${riskLevel.textColor}`}>
                {xRiskIndex}
              </span>
              <Badge variant="outline" className={`${riskLevel.color === 'red' ? 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30' : riskLevel.color === 'orange' ? 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/30' : riskLevel.color === 'amber' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'} font-bold`}>
                {riskLevel.label}
              </Badge>
            </div>
          </div>
          <Progress 
            value={xRiskIndex} 
            className="h-2.5 bg-muted/30"
            indicatorClassName={`${riskLevel.bg} transition-all duration-700 ease-out ${riskLevel.glow} shadow-lg`}
          />
        </div>

        {/* Key metrics grid */}
        <div className="grid grid-cols-2 gap-3">
          {/* Diameter */}
          <div className="rounded-lg border border-border/40 bg-gradient-to-br from-blue-500/5 to-transparent p-3 hover:border-primary/40 transition-colors group">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded-md bg-blue-500/10 group-hover:bg-blue-500/20 transition-colors">
                <Ruler className="h-3.5 w-3.5 text-blue-500" />
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Size</span>
            </div>
            <p className="text-xl font-bold text-foreground mb-0.5">{(diameter * 1000).toFixed(0)}m</p>
            <p className="text-[10px] text-muted-foreground">{sizeComparison}</p>
          </div>

          {/* Velocity */}
          <div className="rounded-lg border border-border/40 bg-gradient-to-br from-violet-500/5 to-transparent p-3 hover:border-primary/40 transition-colors group">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded-md bg-violet-500/10 group-hover:bg-violet-500/20 transition-colors">
                <Zap className="h-3.5 w-3.5 text-violet-500" />
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Speed</span>
            </div>
            <p className="text-xl font-bold text-foreground mb-0.5">{velocity.toFixed(1)} km/s</p>
            <p className="text-[10px] text-muted-foreground">{speedComparison}</p>
          </div>

          {/* Miss Distance */}
          <div className="rounded-lg border border-border/40 bg-gradient-to-br from-emerald-500/5 to-transparent p-3 hover:border-primary/40 transition-colors group">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded-md bg-emerald-500/10 group-hover:bg-emerald-500/20 transition-colors">
                <Target className="h-3.5 w-3.5 text-emerald-500" />
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Miss Distance</span>
            </div>
            <p className="text-xl font-bold text-foreground mb-0.5">{missDistanceAU} AU</p>
            <p className="text-[10px] text-muted-foreground">{(missDistance / 384400).toFixed(1)}x lunar distance</p>
          </div>

          {/* Close Approach */}
          <div className="rounded-lg border border-border/40 bg-gradient-to-br from-amber-500/5 to-transparent p-3 hover:border-primary/40 transition-colors group">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded-md bg-amber-500/10 group-hover:bg-amber-500/20 transition-colors">
                <Calendar className="h-3.5 w-3.5 text-amber-500" />
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Approach</span>
            </div>
            <p className="text-sm font-bold text-foreground mb-0.5">{new Date(closeApproachDate).toLocaleDateString()}</p>
            <p className="text-[10px] text-muted-foreground">{new Date(closeApproachDate).toLocaleTimeString()}</p>
          </div>
        </div>

        {/* Quick facts */}
        <div className="rounded-lg bg-muted/30 border border-border/30 p-3">
          <div className="flex items-start gap-2">
            <Info className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs text-foreground leading-relaxed">
                <span className="font-semibold">{asteroid.name}</span> is a {sizeComparison.toLowerCase()} asteroid 
                traveling at {speedComparison.toLowerCase()} speed. It will pass Earth at a safe distance 
                of {(missDistance / 384400).toFixed(1)} times the Moon's distance.
              </p>
              {isPHA && (
                <p className="text-xs text-amber-600 dark:text-amber-400 leading-relaxed">
                  ⚠️ Classified as Potentially Hazardous Asteroid due to size and close approach parameters.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
