'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Info, AlertTriangle, Gauge, Target, Zap, MapPin } from 'lucide-react';
import { calculateRiskScore, getRiskColors, type AsteroidRiskFactors } from '@/lib/risk-calculator';

interface RiskScoreCardProps {
  asteroid: {
    name: string;
    diameter: number;
    velocity: number;
    missDistance: number;
    riskLevel?: 'High' | 'Medium' | 'Low';
  };
  showDetails?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function RiskScoreCard({ asteroid, showDetails = true, size = 'md' }: RiskScoreCardProps) {
  const riskData = calculateRiskScore({
    diameter: asteroid.diameter,
    velocity: asteroid.velocity,
    missDistance: asteroid.missDistance,
    isHazardous: asteroid.riskLevel === 'High'
  });

  const colors = getRiskColors(riskData.riskLevel);
  
  const isCompact = size === 'sm';
  const isLarge = size === 'lg';

  if (isCompact) {
    return (
      <div className={`p-3 rounded-xl border ${colors.border} ${colors.bg}`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-muted-foreground">Risk Score</span>
          <Badge variant="outline" className={`${colors.bg} ${colors.text} ${colors.border} text-xs px-2 py-0.5`}>
            {riskData.riskLevel}
          </Badge>
        </div>
        <div className="flex items-center gap-3">
          <div className={`text-2xl font-bold ${colors.text}`}>
            {riskData.totalScore}
            <span className="text-sm font-normal opacity-70">/100</span>
          </div>
          <div className="flex-1">
            <Progress value={riskData.totalScore} className="h-2" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <Card className={`rounded-xl ${showDetails ? '' : 'border-l-4'} ${showDetails ? '' : colors.border.replace('border-', 'border-l-')}`}>
      <CardHeader className={`pb-3 ${isLarge ? 'pb-4' : ''}`}>
        <CardTitle className={`flex items-center gap-2 ${isLarge ? 'text-xl' : 'text-lg'}`}>
          <Gauge className={`h-5 w-5 ${colors.text}`} />
          Risk Analysis: {asteroid.name}
          <Badge variant="outline" className={`${colors.bg} ${colors.text} ${colors.border} ml-auto`}>
            {riskData.riskLevel} Risk
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overall Score */}
        <div className="text-center space-y-2">
          <div className={`text-4xl font-bold ${colors.text} ${isLarge ? 'text-5xl' : ''}`}>
            {riskData.totalScore}
            <span className="text-lg font-normal opacity-70">/100</span>
          </div>
          <Progress 
            value={riskData.totalScore} 
            className={`h-3 ${isLarge ? 'h-4' : ''}`}
            style={{ 
              background: `linear-gradient(to right, ${colors.progress} 0%, ${colors.progress} ${riskData.totalScore}%, hsl(var(--muted)) ${riskData.totalScore}%)` 
            }}
          />
          <p className="text-sm text-muted-foreground">{riskData.explanation}</p>
        </div>

        {showDetails && (
          <>
            {/* Factor Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              {/* Size Factor */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-blue-500" />
                    <span className="font-medium">Size Impact</span>
                  </div>
                  <span className="font-mono">{riskData.sizeScore}/30</span>
                </div>
                <Progress value={(riskData.sizeScore / 30) * 100} className="h-2" />
                <p className="text-xs text-muted-foreground">{riskData.factors.size.reason}</p>
              </div>

              {/* Speed Factor */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-yellow-500" />
                    <span className="font-medium">Velocity Risk</span>
                  </div>
                  <span className="font-mono">{riskData.speedScore}/25</span>
                </div>
                <Progress value={(riskData.speedScore / 25) * 100} className="h-2" />
                <p className="text-xs text-muted-foreground">{riskData.factors.speed.reason}</p>
              </div>

              {/* Distance Factor */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-purple-500" />
                    <span className="font-medium">Proximity Risk</span>
                  </div>
                  <span className="font-mono">{riskData.distanceScore}/35</span>
                </div>
                <Progress value={(riskData.distanceScore / 35) * 100} className="h-2" />
                <p className="text-xs text-muted-foreground">{riskData.factors.distance.reason}</p>
              </div>

              {/* Hazardous Bonus */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    <span className="font-medium">PHA Status</span>
                  </div>
                  <span className="font-mono">{riskData.hazardBonus}/10</span>
                </div>
                <Progress value={riskData.hazardBonus * 10} className="h-2" />
                <p className="text-xs text-muted-foreground">{riskData.factors.hazardous.reason}</p>
              </div>
            </div>

            {/* Technical Details */}
            <div className={`p-3 rounded-xl bg-muted/30 border border-border/50`}>
              <div className="flex items-center gap-2 mb-2">
                <Info className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Technical Parameters</span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-muted-foreground">Diameter:</span>
                  <span className="ml-1 font-mono">{asteroid.diameter}m</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Velocity:</span>
                  <span className="ml-1 font-mono">{asteroid.velocity} km/s</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Miss Distance:</span>
                  <span className="ml-1 font-mono">{asteroid.missDistance} AU</span>
                </div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}