'use client';

import { useState, useEffect } from 'react';
import { Heart, Users, TrendingUp, Flag, Eye, AlertTriangle, Trophy, Target, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { calculateXRiskIndex } from '@/lib/asteroid-utils';

interface CommunityData {
  watchCount: number;
  flagCount: number;
  lastUpdated: number;
}

interface ExtendedAsteroid {
  id: string;
  name: string;
  riskScore: number;
  community: CommunityData;
  [key: string]: any;
}

interface CommunityWatchlistProps {
  asteroids: any[];
  selectedAsteroid?: any;
  onAsteroidSelect?: (asteroid: any) => void;
}

// Simulated community data storage
const getCommunityData = (asteroidId: string): CommunityData => {
  const stored = localStorage.getItem(`community_${asteroidId}`);
  if (stored) {
    return JSON.parse(stored);
  }
  
  // Generate realistic community interest data
  const baseInterest = Math.floor(Math.random() * 500) + 1;
  const flagRatio = Math.random() * 0.3; // 0-30% flag rate
  return {
    watchCount: baseInterest,
    flagCount: Math.floor(baseInterest * flagRatio),
    lastUpdated: Date.now() - Math.floor(Math.random() * 86400000) // Random time in last 24 hours
  };
};

const updateCommunityData = (asteroidId: string, data: CommunityData) => {
  localStorage.setItem(`community_${asteroidId}`, JSON.stringify(data));
};

const getUserWatchStatus = (asteroidId: string) => {
  const watched = localStorage.getItem('user_watched') || '[]';
  const flagged = localStorage.getItem('user_flagged') || '[]';
  return {
    isWatched: JSON.parse(watched).includes(asteroidId),
    isFlagged: JSON.parse(flagged).includes(asteroidId)
  };
};

const updateUserWatchStatus = (asteroidId: string, action: 'watch' | 'flag', enabled: boolean) => {
  const key = action === 'watch' ? 'user_watched' : 'user_flagged';
  const current = JSON.parse(localStorage.getItem(key) || '[]');
  
  if (enabled) {
    if (!current.includes(asteroidId)) {
      current.push(asteroidId);
    }
  } else {
    const index = current.indexOf(asteroidId);
    if (index > -1) {
      current.splice(index, 1);
    }
  }
  
  localStorage.setItem(key, JSON.stringify(current));
};

export function CommunityWatchlist({ asteroids, selectedAsteroid, onAsteroidSelect }: CommunityWatchlistProps) {
  const [activeTab, setActiveTab] = useState('risk');
  const [extendedAsteroids, setExtendedAsteroids] = useState<ExtendedAsteroid[]>([]);

  useEffect(() => {
    const enhanced = asteroids.map((asteroid) => {
      const riskData = calculateXRiskIndex(asteroid);
      const community = getCommunityData(asteroid.id);
      
      return {
        ...asteroid,
        riskScore: riskData.score,
        community
      };
    });

    setExtendedAsteroids(enhanced);
  }, [asteroids]);

  const handleWatch = (asteroidId: string) => {
    const community = getCommunityData(asteroidId);
    const userStatus = getUserWatchStatus(asteroidId);
    
    if (!userStatus.isWatched) {
      community.watchCount += 1;
      updateUserWatchStatus(asteroidId, 'watch', true);
    } else {
      community.watchCount = Math.max(0, community.watchCount - 1);
      updateUserWatchStatus(asteroidId, 'watch', false);
    }
    
    community.lastUpdated = Date.now();
    updateCommunityData(asteroidId, community);

    // Refresh data
    setExtendedAsteroids(prev => prev.map(a => 
      a.id === asteroidId ? { ...a, community } : a
    ));
  };

  const handleFlag = (asteroidId: string) => {
    const community = getCommunityData(asteroidId);
    const userStatus = getUserWatchStatus(asteroidId);
    
    if (!userStatus.isFlagged) {
      community.flagCount += 1;
      updateUserWatchStatus(asteroidId, 'flag', true);
    } else {
      community.flagCount = Math.max(0, community.flagCount - 1);
      updateUserWatchStatus(asteroidId, 'flag', false);
    }
    
    community.lastUpdated = Date.now();
    updateCommunityData(asteroidId, community);

    // Refresh data
    setExtendedAsteroids(prev => prev.map(a => 
      a.id === asteroidId ? { ...a, community } : a
    ));
  };

  // Sorting functions
  const sortByRisk = (asteroids: ExtendedAsteroid[]) => 
    [...asteroids].sort((a, b) => b.riskScore - a.riskScore);

  const sortByInterest = (asteroids: ExtendedAsteroid[]) => 
    [...asteroids].sort((a, b) => (b.community.watchCount + b.community.flagCount * 2) - (a.community.watchCount + a.community.flagCount * 2));

  const sortByFlags = (asteroids: ExtendedAsteroid[]) => 
    [...asteroids].sort((a, b) => b.community.flagCount - a.community.flagCount);

  const formatTimeAgo = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'just now';
  };

  const renderAsteroidCard = (asteroid: ExtendedAsteroid, index: number, showRank: boolean = true) => {
    const userStatus = getUserWatchStatus(asteroid.id);
    const totalInterest = asteroid.community.watchCount + asteroid.community.flagCount * 2;

    return (
      <Card 
        key={asteroid.id} 
        className={`cursor-pointer rounded-xl border-border/50 transition-all hover:border-primary/20 ${
          selectedAsteroid?.id === asteroid.id ? 'ring-2 ring-primary/30' : ''
        }`}
        onClick={() => onAsteroidSelect?.(asteroid)}
      >
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            {/* Rank & Basic Info */}
            <div className="flex items-start gap-3 flex-1 min-w-0">
              {showRank && (
                <div className="flex items-center gap-1">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-purple-500/20 text-xs font-bold text-primary">
                    #{index + 1}
                  </div>
                  {index < 3 && <Trophy className="h-3 w-3 text-yellow-500" />}
                </div>
              )}
              
              <div className="flex-1 min-w-0">
                <h4 className="truncate text-sm font-semibold text-foreground">{asteroid.name}</h4>
                <div className="flex items-center gap-2 mt-1">
                  <Badge 
                    variant={asteroid.riskScore >= 75 ? 'destructive' : asteroid.riskScore >= 50 ? 'default' : 'secondary'}
                    className="text-xs"
                  >
                    Risk: {asteroid.riskScore}/100
                  </Badge>
                  {asteroid.community.flagCount > 0 && (
                    <Badge variant="outline" className="text-xs text-red-500 border-red-500/50">
                      <AlertTriangle className="w-3 h-3 mr-1" />
                      {asteroid.community.flagCount} flags
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Community Metrics */}
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Users className="w-3 h-3" />
                {asteroid.community.watchCount}
                {asteroid.community.flagCount > 0 && (
                  <>
                    <Flag className="w-3 h-3 ml-1 text-red-500" />
                    {asteroid.community.flagCount}
                  </>
                )}
              </div>
              <div className="text-xs text-muted-foreground">
                {formatTimeAgo(asteroid.community.lastUpdated)}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant={userStatus.isWatched ? "default" : "outline"}
                onClick={(e) => {
                  e.stopPropagation();
                  handleWatch(asteroid.id);
                }}
                className="h-7 text-xs"
              >
                <Eye className="w-3 h-3 mr-1" />
                {userStatus.isWatched ? 'Watching' : 'Watch'}
              </Button>
              
              <Button
                size="sm"
                variant={userStatus.isFlagged ? "destructive" : "outline"}
                onClick={(e) => {
                  e.stopPropagation();
                  handleFlag(asteroid.id);
                }}
                className="h-7 text-xs"
              >
                <Flag className="w-3 h-3 mr-1" />
                {userStatus.isFlagged ? 'Flagged' : 'Flag'}
              </Button>
            </div>

            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingUp className="w-3 h-3" />
              {totalInterest} interest
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const riskSorted = sortByRisk(extendedAsteroids);
  const interestSorted = sortByInterest(extendedAsteroids);
  const flagSorted = sortByFlags(extendedAsteroids);

  return (
    <Card className="rounded-xl border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-gradient-to-br from-purple-500/20 to-primary/20">
            <Users className="h-5 w-5 text-primary" />
          </div>
          <div>
            <div className="text-lg font-bold">Crowd Risk Watch</div>
            <div className="text-sm text-muted-foreground font-normal">
              Community Intelligence • {extendedAsteroids.length} tracked
            </div>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="risk" className="flex items-center gap-1">
              <Target className="w-3 h-3" />
              Risk Score
            </TabsTrigger>
            <TabsTrigger value="interest" className="flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              Interest
            </TabsTrigger>
            <TabsTrigger value="flags" className="flex items-center gap-1">
              <Flag className="w-3 h-3" />
              Flags
            </TabsTrigger>
          </TabsList>

          <TabsContent value="risk" className="mt-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-medium text-foreground">Ranked by Risk Score</h4>
                <Badge variant="outline" className="text-xs">
                  Scientific Assessment
                </Badge>
              </div>
              {riskSorted.length === 0 ? (
                <div className="text-center p-8 text-muted-foreground">
                  <Target className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No asteroids tracked yet</p>
                </div>
              ) : (
                riskSorted.slice(0, 10).map((asteroid, index) => 
                  renderAsteroidCard(asteroid, index)
                )
              )}
            </div>
          </TabsContent>

          <TabsContent value="interest" className="mt-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-medium text-foreground">Ranked by Community Interest</h4>
                <Badge variant="outline" className="text-xs">
                  Crowd Intelligence
                </Badge>
              </div>
              {interestSorted.length === 0 ? (
                <div className="text-center p-8 text-muted-foreground">
                  <TrendingUp className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No community data yet</p>
                </div>
              ) : (
                interestSorted.slice(0, 10).map((asteroid, index) => 
                  renderAsteroidCard(asteroid, index)
                )
              )}
            </div>
          </TabsContent>

          <TabsContent value="flags" className="mt-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-medium text-foreground">Community Flagged Concerns</h4>
                <Badge variant="destructive" className="text-xs">
                  High Priority
                </Badge>
              </div>
              {flagSorted.filter(a => a.community.flagCount > 0).length === 0 ? (
                <div className="text-center p-8 text-muted-foreground">
                  <Flag className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No flagged asteroids</p>
                  <p className="text-xs mt-1">Community hasn't flagged any concerns yet</p>
                </div>
              ) : (
                flagSorted.filter(a => a.community.flagCount > 0).map((asteroid, index) => 
                  renderAsteroidCard(asteroid, index)
                )
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Community Stats */}
        <div className="mt-6 pt-4 border-t border-border/50">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-lg font-bold text-blue-500">
                {extendedAsteroids.reduce((sum, a) => sum + a.community.watchCount, 0)}
              </div>
              <div className="text-xs text-muted-foreground">Total Watchers</div>
            </div>
            <div>
              <div className="text-lg font-bold text-red-500">
                {extendedAsteroids.reduce((sum, a) => sum + a.community.flagCount, 0)}
              </div>
              <div className="text-xs text-muted-foreground">Total Flags</div>
            </div>
            <div>
              <div className="text-lg font-bold text-purple-500">
                {extendedAsteroids.length}
              </div>
              <div className="text-xs text-muted-foreground">Tracked Objects</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
