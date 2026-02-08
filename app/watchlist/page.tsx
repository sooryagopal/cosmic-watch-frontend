'use client';

import { useState } from 'react';
import { PageShell } from '@/components/page-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RiskScoreCard } from '@/components/risk-score-card';
import { AISummary } from '@/components/ai-summary';
import { Eye, Trash2, Clock, AlertTriangle } from 'lucide-react';

interface WatchlistItem {
  id: string;
  name: string;
  diameter: number;
  velocity: number;
  missDistance: number;
  riskLevel: 'High' | 'Medium' | 'Low';
  closeApproach: string;
  daysUntil: number;
}

const watchlistItems: WatchlistItem[] = [
  { 
    id: '1', 
    name: '2024 NX7', 
    diameter: 280, 
    velocity: 18.5, 
    missDistance: 0.042, 
    riskLevel: 'High', 
    closeApproach: '2026-02-15',
    daysUntil: 8
  },
  { 
    id: '2', 
    name: 'Apophis', 
    diameter: 370, 
    velocity: 30.7, 
    missDistance: 0.031, 
    riskLevel: 'High', 
    closeApproach: '2026-02-20',
    daysUntil: 13
  },
];

export default function WatchlistPage() {
  const [watchlist, setWatchlist] = useState(watchlistItems);

  const remove = (id: string) => setWatchlist((prev) => prev.filter((w) => w.id !== id));

  return (
    <PageShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-primary/20 to-blue-600/20 border border-primary/20">
            <Eye className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Your Watchlist</h1>
            <p className="text-muted-foreground mt-1">Monitor high-priority near-Earth objects</p>
          </div>
        </div>

        {/* Watchlist Items */}
        <div className="space-y-6">
          {watchlist.map((item) => (
            <Card key={item.id} className="rounded-xl bg-card border-border/50 hover:border-primary/20 transition-all">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  {/* Main Content */}
                  <div className="flex-1 space-y-4">
                    {/* Title and Badge */}
                    <div className="flex items-center gap-3">
                      <h2 className="text-xl font-bold text-foreground">{item.name}</h2>
                      <Badge className="bg-orange-500/15 text-orange-400 border-orange-500/30 px-3 py-1">
                        {item.riskLevel} Risk
                      </Badge>
                    </div>

                    {/* AI Summary */}
                    <div className="pt-1 pb-2">
                      <AISummary
                        asteroid={{
                          name: item.name,
                          diameter: item.diameter,
                          velocity: item.velocity,
                          missDistance: item.missDistance,
                          closeApproach: item.closeApproach,
                          riskLevel: item.riskLevel
                        }}
                        variant="inline"
                      />
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-4 gap-8 text-sm">
                      <div>
                        <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Velocity</p>
                        <p className="text-foreground font-medium">{item.velocity} km/s</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Miss Distance</p>
                        <p className="text-foreground font-medium">{item.missDistance} AU</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Diameter</p>
                        <p className="text-foreground font-medium">{item.diameter} m</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Close Approach</p>
                        <p className="text-foreground font-medium">{item.closeApproach}</p>
                      </div>
                    </div>

                    {/* Risk Score Section */}
                    <div className="pt-2">
                      <RiskScoreCard 
                        asteroid={{
                          name: item.name,
                          diameter: item.diameter,
                          velocity: item.velocity,
                          missDistance: item.missDistance,
                          riskLevel: item.riskLevel
                        }}
                        showDetails={false}
                        size="sm"
                      />
                    </div>

                    {/* Warning Banner */}
                    <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-3 flex items-center gap-3">
                      <AlertTriangle className="h-5 w-5 text-orange-400 shrink-0" />
                      <p className="text-orange-400 text-sm">
                        <span className="font-semibold">Upcoming Close Approach:</span> This object will make its closest approach in {item.daysUntil} days. Continue monitoring.
                      </p>
                    </div>
                  </div>

                  {/* Right Side - Countdown and Delete */}
                  <div className="flex items-start gap-4 ml-8">
                    {/* Countdown Box */}
                    <div className="bg-orange-500/20 border border-orange-500/30 rounded-xl p-4 text-center min-w-[100px]">
                      <Clock className="h-6 w-6 text-orange-400 mx-auto mb-2" />
                      <div className="text-3xl font-bold text-orange-400">{item.daysUntil}</div>
                      <div className="text-orange-400 text-sm font-medium">days until</div>
                    </div>

                    {/* Delete Button */}
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => remove(item.id)}
                      className="bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20 hover:border-red-500/50 h-12 w-12 p-0"
                    >
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          
          {watchlist.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              No asteroids on your watchlist yet.
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}