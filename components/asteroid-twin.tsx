'use client';

import { useState } from 'react';
import { GitCompareArrows, ChevronDown, ChevronUp, History, Scale, Zap, Ruler, Target, Sparkles, ArrowRight } from 'lucide-react';
import { findAsteroidTwin, findTopTwins, type TwinMatch } from '@/lib/asteroid-twins';

/* ─── Similarity ring ─── */
function SimilarityRing({ value }: { value: number }) {
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const filled = (value / 100) * circumference;
  const color = value >= 75 ? 'text-green-400 stroke-green-400' :
    value >= 50 ? 'text-blue-400 stroke-blue-400' :
    value >= 30 ? 'text-yellow-400 stroke-yellow-400' : 'text-muted-foreground stroke-muted-foreground';

  return (
    <div className="relative flex-shrink-0">
      <svg width="52" height="52" className="-rotate-90">
        <circle cx="26" cy="26" r={radius} fill="none" strokeWidth="3.5"
          className="stroke-muted/40" />
        <circle cx="26" cy="26" r={radius} fill="none" strokeWidth="3.5"
          className={color}
          strokeDasharray={circumference}
          strokeDashoffset={circumference - filled}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.8s ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`text-xs font-bold tabular-nums ${color.split(' ')[0]}`}>{value}%</span>
      </div>
    </div>
  );
}

/* ─── Match dimension bar ─── */
function MatchBar({ label, value, icon: Icon }: { label: string; value: number; icon: any }) {
  const color = value >= 75 ? 'from-green-500 to-green-400' :
    value >= 50 ? 'from-blue-500 to-blue-400' :
    value >= 30 ? 'from-yellow-500 to-yellow-400' : 'from-muted-foreground to-muted';
  const textColor = value >= 75 ? 'text-green-400' :
    value >= 50 ? 'text-blue-400' :
    value >= 30 ? 'text-yellow-400' : 'text-muted-foreground';

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Icon className={`h-3 w-3 ${textColor}`} />
          <span className="text-[11px] text-muted-foreground">{label}</span>
        </div>
        <span className={`text-[11px] font-semibold tabular-nums ${textColor}`}>{value}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted/50">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${color} transition-all duration-700 ease-out`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

/* ─── Twin Card (compact) ─── */
function TwinCard({ match, rank }: { match: TwinMatch; rank: number }) {
  const { historical: h } = match;
  const outcomeColors: Record<string, string> = {
    'safe-pass': 'bg-green-500/15 text-green-400 border-green-500/20',
    'airburst': 'bg-orange-500/15 text-orange-400 border-orange-500/20',
    'impact': 'bg-red-500/15 text-red-400 border-red-500/20',
    'deflected': 'bg-blue-500/15 text-blue-400 border-blue-500/20',
  };
  const outcomeLabels: Record<string, string> = {
    'safe-pass': 'Safe Pass',
    'airburst': 'Airburst',
    'impact': 'Impact',
    'deflected': 'Deflected',
  };

  return (
    <div className="rounded-lg border border-border/40 bg-card/50 p-3 hover:border-primary/20 transition-colors">
      <div className="flex items-start gap-3">
        <SimilarityRing value={match.similarity} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-bold text-foreground">{h.emoji} {h.name}</span>
            <span className="text-[10px] text-muted-foreground">({h.year})</span>
            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full border ${outcomeColors[h.outcome]}`}>
              {outcomeLabels[h.outcome]}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed line-clamp-2">{h.summary}</p>
          
          {/* Match dimensions */}
          <div className="grid grid-cols-3 gap-2 mt-2.5">
            <MatchBar label="Size" value={match.sizeMatch} icon={Ruler} />
            <MatchBar label="Speed" value={match.speedMatch} icon={Zap} />
            <MatchBar label="Distance" value={match.distanceMatch} icon={Target} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Component ─── */
interface AsteroidTwinProps {
  asteroid: any;
}

export function AsteroidTwin({ asteroid }: AsteroidTwinProps) {
  const [showMore, setShowMore] = useState(false);
  const bestMatch = findAsteroidTwin(asteroid);
  const topThree = findTopTwins(asteroid, 3);
  const { historical: h } = bestMatch;

  const outcomeEmoji: Record<string, string> = {
    'safe-pass': '✅',
    'airburst': '⚠️',
    'impact': '🔴',
    'deflected': '🛡️',
  };

  return (
    <div className="rounded-xl border border-border/50 bg-card transition-colors">
      {/* Header */}
      <div className="p-5">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/10">
            <GitCompareArrows className="h-5 w-5 text-violet-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
              Asteroid Twin
              <span className="text-xs font-normal text-muted-foreground">· Historical Match</span>
            </h3>
            <p className="text-[11px] text-muted-foreground">Comparing against {topThree.length > 0 ? '16' : '0'} historical NEOs</p>
          </div>
        </div>

        {/* Best match headline */}
        <div className="rounded-lg bg-gradient-to-r from-violet-500/5 to-blue-500/5 border border-violet-500/15 p-4 mb-4">
          <div className="flex items-start gap-3">
            <div className="text-3xl flex-shrink-0">{h.emoji}</div>
            <div className="flex-1">
              <p className="text-sm text-foreground leading-relaxed">
                <span className="font-semibold">{bestMatch.comparison}</span>
              </p>
              <div className="flex items-center gap-2 mt-2">
                <SimilarityRing value={bestMatch.similarity} />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">{h.funFact}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Verdict */}
        <div className="flex gap-2 rounded-lg bg-card border border-border/50 p-3 mb-4">
          <span className="text-sm flex-shrink-0">{outcomeEmoji[h.outcome]}</span>
          <p className="text-xs text-foreground leading-relaxed">{bestMatch.verdict}</p>
        </div>

        {/* Key differences */}
        <div className="flex flex-wrap gap-2 mb-4">
          {bestMatch.differences.map((diff, i) => (
            <span key={i} className="inline-flex items-center gap-1 text-[11px] rounded-full bg-muted/50 border border-border/40 px-2.5 py-1 text-muted-foreground">
              <Scale className="h-3 w-3" />
              {diff}
            </span>
          ))}
        </div>

        {/* Match dimensions for best match */}
        <div className="grid grid-cols-3 gap-3">
          <MatchBar label="Size Match" value={bestMatch.sizeMatch} icon={Ruler} />
          <MatchBar label="Speed Match" value={bestMatch.speedMatch} icon={Zap} />
          <MatchBar label="Distance Match" value={bestMatch.distanceMatch} icon={Target} />
        </div>
      </div>

      {/* Expandable: More twins */}
      <div className="border-t border-border/30">
        <button
          onClick={() => setShowMore(!showMore)}
          className="flex w-full items-center justify-between px-5 py-3 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <span className="flex items-center gap-2">
            <History className="h-3.5 w-3.5" />
            {showMore ? 'Hide' : 'Show'} More Historical Twins
          </span>
          {showMore ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showMore && (
          <div className="px-5 pb-5 space-y-3">
            {topThree.map((match, i) => (
              <TwinCard key={match.historical.name} match={match} rank={i + 1} />
            ))}

            {/* Philosophy */}
            <div className="rounded-lg bg-muted/30 border border-border/30 p-3 mt-3">
              <p className="text-[11px] text-muted-foreground leading-relaxed flex items-start gap-2">
                <Sparkles className="h-3.5 w-3.5 text-violet-400 flex-shrink-0 mt-0.5" />
                <span>
                  <span className="font-semibold text-foreground">Why historical twins matter: </span>
                  Context makes risk understandable. By comparing against real asteroids with known outcomes, 
                  we transform abstract numbers into tangible stories. Every new asteroid has walked a path 
                  someone has walked before.
                </span>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
