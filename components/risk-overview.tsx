'use client';

import { AlertTriangle, Zap, Target } from 'lucide-react';
import { calculateXRiskIndex } from '@/lib/asteroid-utils';

interface RiskOverviewProps {
  asteroids: any[];
  isLoading: boolean;
}

export function RiskOverview({ asteroids, isLoading }: RiskOverviewProps) {
  // Calculate risk scores for all asteroids
  const riskScores = asteroids.map((a) => calculateXRiskIndex(a).score);
  const highRiskCount = riskScores.filter((score) => score >= 75).length;
  const mediumRiskCount = riskScores.filter((score) => score >= 50 && score < 75).length;
  const lowRiskCount = riskScores.filter((score) => score < 50).length;
  const averageRisk =
    riskScores.length > 0 ? (riskScores.reduce((sum, score) => sum + score, 0) / riskScores.length).toFixed(1) : 0;

  const stats = [
    {
      label: 'Critical Risk',
      value: highRiskCount,
      icon: AlertTriangle,
      color: 'text-red-500',
      bg: 'bg-red-500/10',
    },
    {
      label: 'Moderate Risk',
      value: mediumRiskCount,
      icon: Zap,
      color: 'text-yellow-500',
      bg: 'bg-yellow-500/10',
    },
    {
      label: 'Low Risk',
      value: lowRiskCount,
      icon: Target,
      color: 'text-accent',
      bg: 'bg-accent/10',
    },
    {
      label: 'Avg X-Risk™',
      value: averageRisk,
      icon: null,
      color: 'text-accent',
      bg: 'bg-accent/10',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div key={stat.label} className="rounded-xl border border-border/50 bg-card p-5 transition-colors hover:border-primary/20">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              </div>
              {Icon && <Icon className={`h-7 w-7 ${stat.color} opacity-40`} />}
            </div>
          </div>
        );
      })}
    </div>
  );
}
