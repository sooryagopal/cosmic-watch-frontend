'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sparkles, Shuffle, Heart, Star, Zap } from 'lucide-react';
import { getAsteroidPersonality, getRandomPersonalityQuip, getRarityBadgeStyle } from '@/lib/asteroid-personalities';

interface PersonalityCardProps {
  asteroid: any;
  className?: string;
  compact?: boolean;
}

export function PersonalityCard({ asteroid, className, compact = false }: PersonalityCardProps) {
  const [currentQuip, setCurrentQuip] = useState<string>('');
  const personality = getAsteroidPersonality(asteroid);

  const generateQuip = () => {
    const quip = getRandomPersonalityQuip(personality);
    setCurrentQuip(quip);
  };

  // Initialize with a quip on first render
  if (!currentQuip) {
    setTimeout(generateQuip, 100);
  }

  const closeApproach = asteroid.close_approach_data?.[0];
  const velocity = parseFloat(closeApproach?.relative_velocity?.kilometers_per_second || 0);
  const distance = parseFloat(closeApproach?.miss_distance?.kilometers || 0);
  const diameter = asteroid.estimated_diameter?.meters?.estimated_diameter_max || 0;

  const formatDistance = (km: number): string => {
    if (km >= 1e6) return `${(km / 1e6).toFixed(1)}M km`;
    if (km >= 1e3) return `${(km / 1e3).toFixed(0)}K km`;
    return `${km.toFixed(0)} km`;
  };

  if (compact) {
    return (
      <div className={`relative overflow-hidden rounded-lg bg-gradient-to-br ${personality.bgGradient} p-3 border border-white/20 ${className}`}>
        <div className="flex items-center gap-2">
          <div className="text-2xl">{personality.emoji}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1 mb-1">
              <h4 className={`text-sm font-bold ${personality.color}`}>
                {personality.title}
              </h4>
              <Badge className={`text-xs px-1.5 py-0 ${getRarityBadgeStyle(personality.rarity)}`}>
                {personality.rarity.toUpperCase()}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground line-clamp-1">
              {currentQuip || personality.description}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Card className={`relative overflow-hidden rounded-xl ${className}`}>
      <div className={`absolute inset-0 bg-gradient-to-br ${personality.bgGradient} opacity-50`}></div>
      <div className="relative">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-3">
              <div className="text-4xl">{personality.emoji}</div>
              <div>
                <div className={`text-xl font-bold ${personality.color}`}>
                  {personality.title}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <Badge className={`${getRarityBadgeStyle(personality.rarity)}`}>
                    {personality.rarity.toUpperCase()}
                  </Badge>
                  {personality.rarity === 'legendary' && <Star className="w-4 h-4 text-yellow-500 animate-pulse" />}
                </div>
              </div>
            </CardTitle>
            
            <Button
              size="sm"
              variant="ghost"
              onClick={generateQuip}
              className="shrink-0"
            >
              <Shuffle className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Personality Description */}
          <div className="space-y-2">
            <p className="text-sm text-foreground font-medium">
              {personality.description}
            </p>
            
            {currentQuip && (
              <div className="p-3 bg-muted/30 rounded-xl border border-border/50">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-yellow-500" />
                  <p className="text-sm italic text-foreground">
                    "{currentQuip}"
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Personality Traits */}
          <div className="space-y-2">
            <h5 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Personality Traits
            </h5>
            <div className="flex flex-wrap gap-1">
              {personality.traits.map((trait, index) => (
                <Badge 
                  key={index}
                  variant="outline" 
                  className="text-xs bg-muted/30 border-border/50"
                >
                  {trait}
                </Badge>
              ))}
            </div>
          </div>

          {/* Fun Stats */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/50">
            <div className="text-center">
              <div className="text-lg font-bold text-blue-400">
                {velocity.toFixed(1)}
              </div>
              <div className="text-xs text-muted-foreground">km/s</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-green-400">
                {formatDistance(distance)}
              </div>
              <div className="text-xs text-muted-foreground">distance</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-purple-400">
                {diameter.toFixed(0)}m
              </div>
              <div className="text-xs text-muted-foreground">diameter</div>
            </div>
          </div>

          {/* Rarity Explanation */}
          <div className="pt-2 border-t border-border/50">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              {personality.rarity === 'legendary' && (
                <>
                  <Star className="w-3 h-3 text-yellow-500" />
                  <span>Ultra-rare cosmic personality!</span>
                </>
              )}
              {personality.rarity === 'rare' && (
                <>
                  <Zap className="w-3 h-3 text-purple-500" />
                  <span>Rare space personality type</span>
                </>
              )}
              {personality.rarity === 'uncommon' && (
                <>
                  <Heart className="w-3 h-3 text-pink-500" />
                  <span>Interesting cosmic character</span>
                </>
              )}
              {personality.rarity === 'common' && (
                <span>Classic asteroid personality</span>
              )}
            </div>
          </div>
        </CardContent>
      </div>
    </Card>
  );
}