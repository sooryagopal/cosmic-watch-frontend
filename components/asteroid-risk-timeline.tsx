'use client';

import { useState, useEffect } from 'react';
import { Calendar, TrendingUp, AlertTriangle, CheckCircle, Clock, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

interface TimelineEvent {
  id: string;
  label: string;
  date: Date;
  description: string;
  icon: any;
  color: string;
  bgColor: string;
  borderColor: string;
  isPast: boolean;
  isCurrent: boolean;
}

interface AsteroidRiskTimelineProps {
  asteroid: any;
}

export function AsteroidRiskTimeline({ asteroid }: AsteroidRiskTimelineProps) {
  const [mounted, setMounted] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setMounted(true);
    // Animate progress on mount
    setTimeout(() => setProgress(calculateProgress()), 100);
  }, [asteroid]);

  // Extract dates
  const closeApproachDate = new Date(asteroid.close_approach_data?.[0]?.close_approach_date_full || Date.now());
  const discoveryDate = new Date(closeApproachDate.getTime() - (365 * 24 * 60 * 60 * 1000)); // Simulate 1 year before
  const riskPeakDate = new Date(closeApproachDate.getTime() - (7 * 24 * 60 * 60 * 1000)); // 7 days before approach
  const safeExitDate = new Date(closeApproachDate.getTime() + (7 * 24 * 60 * 60 * 1000)); // 7 days after
  const now = new Date();

  // Calculate progress percentage
  function calculateProgress() {
    const totalDuration = safeExitDate.getTime() - discoveryDate.getTime();
    const elapsed = now.getTime() - discoveryDate.getTime();
    return Math.max(0, Math.min(100, (elapsed / totalDuration) * 100));
  }

  // Define timeline events
  const events: TimelineEvent[] = [
    {
      id: 'discovery',
      label: 'Discovery',
      date: discoveryDate,
      description: `${asteroid.name} first detected by NASA's tracking network`,
      icon: Calendar,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/30',
      isPast: now > discoveryDate,
      isCurrent: false,
    },
    {
      id: 'risk-peak',
      label: 'Risk Assessment Peak',
      date: riskPeakDate,
      description: 'Maximum uncertainty window - all monitoring systems active',
      icon: TrendingUp,
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10',
      borderColor: 'border-amber-500/30',
      isPast: now > riskPeakDate,
      isCurrent: now >= riskPeakDate && now < closeApproachDate,
    },
    {
      id: 'closest-approach',
      label: 'Closest Approach',
      date: closeApproachDate,
      description: `Nearest distance: ${(parseFloat(asteroid.close_approach_data?.[0]?.miss_distance?.kilometers || '0') / 384400).toFixed(2)} lunar distances`,
      icon: AlertTriangle,
      color: asteroid.is_potentially_hazardous_asteroid ? 'text-red-400' : 'text-orange-400',
      bgColor: asteroid.is_potentially_hazardous_asteroid ? 'bg-red-500/10' : 'bg-orange-500/10',
      borderColor: asteroid.is_potentially_hazardous_asteroid ? 'border-red-500/30' : 'border-orange-500/30',
      isPast: now > closeApproachDate,
      isCurrent: now >= closeApproachDate && now < safeExitDate,
    },
    {
      id: 'safe-exit',
      label: 'All Clear',
      date: safeExitDate,
      description: 'Threat window passed - asteroid continues on its journey',
      icon: CheckCircle,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/30',
      isPast: now > safeExitDate,
      isCurrent: false,
    },
  ];

  // Find current event
  const currentEventIndex = events.findIndex(e => !e.isPast);

  // Format date
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  // Format relative time
  const getRelativeTime = (date: Date) => {
    const diff = date.getTime() - now.getTime();
    const days = Math.floor(Math.abs(diff) / (1000 * 60 * 60 * 24));
    
    if (diff > 0) {
      if (days === 0) return 'Today';
      if (days === 1) return 'Tomorrow';
      return `In ${days} days`;
    } else {
      if (days === 0) return 'Today';
      if (days === 1) return 'Yesterday';
      return `${days} days ago`;
    }
  };

  return (
    <div className={`rounded-xl border border-border/50 bg-gradient-to-br from-card via-card to-primary/5 overflow-hidden transition-all duration-500 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              Risk Timeline
            </h3>
            <p className="text-xs text-muted-foreground mt-1">The story of {asteroid.name}</p>
          </div>
          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
            Chapter {currentEventIndex + 1}/4
          </Badge>
        </div>

        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Discovery</span>
            <span className="font-semibold text-primary">{progress.toFixed(0)}% Complete</span>
            <span>All Clear</span>
          </div>
          <Progress 
            value={progress} 
            className="h-2 bg-muted/40"
            indicatorClassName="bg-gradient-to-r from-blue-600 via-amber-600 to-emerald-600 transition-all duration-1000"
          />
        </div>

        {/* Timeline */}
        <div className="relative space-y-6">
          {/* Vertical line */}
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500 via-amber-500 via-orange-500 to-emerald-500 opacity-30" />

          {events.map((event, index) => {
            const Icon = event.icon;
            const isActive = index === currentEventIndex;
            
            return (
              <div 
                key={event.id}
                className={`relative flex gap-4 transition-all duration-500 ${
                  isActive ? 'scale-105' : event.isPast ? 'opacity-60' : 'opacity-90'
                }`}
              >
                {/* Icon marker */}
                <div className={`relative z-10 flex-shrink-0 flex items-center justify-center h-8 w-8 rounded-full border-2 ${event.borderColor} ${event.bgColor} ${event.isPast ? 'ring-2 ring-offset-2 ring-offset-background ring-green-500/20' : isActive ? 'ring-4 ring-primary/30 animate-pulse' : ''}`}>
                  <Icon className={`h-4 w-4 ${event.color}`} />
                </div>

                {/* Content card */}
                <div className={`flex-1 rounded-lg border ${event.borderColor} ${event.bgColor} p-4 ${isActive ? 'shadow-lg shadow-primary/10' : ''}`}>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className={`text-sm font-bold ${event.color}`}>{event.label}</h4>
                        {event.isPast && (
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-emerald-500/10 text-emerald-400 border-emerald-500/30">
                            ✓ Passed
                          </Badge>
                        )}
                        {isActive && (
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-primary/10 text-primary border-primary/30 animate-pulse">
                            • LIVE
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-foreground/80 leading-relaxed">{event.description}</p>
                    </div>
                  </div>

                  {/* Date info */}
                  <div className="flex items-center gap-4 text-[11px] text-muted-foreground mt-3 pt-3 border-t border-border/30">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3 w-3" />
                      <span>{formatDate(event.date)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3 w-3" />
                      <span className="font-medium">{getRelativeTime(event.date)}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Story footer */}
        <div className="rounded-lg bg-muted/30 border border-border/30 p-4">
          <p className="text-xs text-muted-foreground leading-relaxed">
            <span className="font-semibold text-foreground">📖 The Story So Far: </span>
            {currentEventIndex === 0 && "The journey begins. Scientists have detected this asteroid and are now tracking its orbit with precision."}
            {currentEventIndex === 1 && "Uncertainty peaks as the asteroid approaches. All eyes are on the sky as monitoring intensifies."}
            {currentEventIndex === 2 && "This is it - the closest approach. The asteroid passes Earth at its nearest distance."}
            {currentEventIndex === 3 && "The asteroid has safely passed. Scientists continue monitoring its trajectory for future encounters."}
            {currentEventIndex > 3 && "Mission complete. The threat has passed, and valuable data has been collected for future asteroid research."}
          </p>
        </div>

        {/* Mission status */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Mission Status</span>
          <div className="flex items-center gap-2">
            {currentEventIndex < 4 ? (
              <>
                <div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                <span className="font-semibold text-amber-400">In Progress</span>
              </>
            ) : (
              <>
                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="font-semibold text-emerald-400">Complete</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
