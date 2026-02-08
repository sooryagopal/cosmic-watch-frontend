'use client';

import { useState } from 'react';
import { Brain, ChevronDown, ChevronUp, Eye, Lightbulb, Shield, Search, TrendingUp } from 'lucide-react';
import { explainRisk, type ExplainableRisk, type FactorContribution } from '@/lib/explainable-risk';

/* ─── Animated percentage bar ─── */
function ContributionBar({ contribution, animDelay }: { contribution: FactorContribution; animDelay: number }) {
  return (
    <div className="group space-y-2">
      {/* Label row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-base">{contribution.emoji}</span>
          <span className="text-sm font-semibold text-foreground">{contribution.name}</span>
          <span className={`text-xs font-medium px-1.5 py-0.5 rounded-md ${
            contribution.severity === 'critical' ? 'bg-red-500/15 text-red-400' :
            contribution.severity === 'high' ? 'bg-orange-500/15 text-orange-400' :
            contribution.severity === 'moderate' ? 'bg-yellow-500/15 text-yellow-400' :
            'bg-green-500/15 text-green-400'
          }`}>
            {contribution.severity.toUpperCase()}
          </span>
        </div>
        <span className={`text-lg font-bold tabular-nums ${contribution.color}`}>
          {contribution.percentage}%
        </span>
      </div>

      {/* Bar */}
      <div className="relative h-3 w-full overflow-hidden rounded-full bg-muted/50">
        <div
          className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r ${contribution.barColor} transition-all duration-1000 ease-out`}
          style={{
            width: `${contribution.percentage}%`,
            transitionDelay: `${animDelay}ms`,
          }}
        />
        {/* Glow effect */}
        <div
          className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r ${contribution.barColor} opacity-30 blur-sm transition-all duration-1000 ease-out`}
          style={{
            width: `${contribution.percentage}%`,
            transitionDelay: `${animDelay}ms`,
          }}
        />
      </div>

      {/* Description */}
      <p className="text-xs text-muted-foreground leading-relaxed">{contribution.description}</p>

      {/* Hover reasoning */}
      <div className="max-h-0 overflow-hidden opacity-0 group-hover:max-h-20 group-hover:opacity-100 transition-all duration-300">
        <div className="flex gap-2 rounded-lg bg-primary/5 border border-primary/10 p-2.5 mt-1">
          <Search className="h-3.5 w-3.5 text-primary mt-0.5 flex-shrink-0" />
          <p className="text-xs text-muted-foreground leading-relaxed">{contribution.reasoning}</p>
        </div>
      </div>
    </div>
  );
}

/* ─── Confidence meter ─── */
function ConfidenceMeter({ confidence }: { confidence: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-muted-foreground">Model Confidence</span>
      <div className="flex-1 h-1.5 rounded-full bg-muted/50 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-700"
          style={{ width: `${confidence}%` }}
        />
      </div>
      <span className="text-xs font-semibold text-foreground tabular-nums">{confidence}%</span>
    </div>
  );
}

/* ─── Reasoning chain ─── */
function ReasoningChain({ reasoning }: { reasoning: string[] }) {
  return (
    <div className="space-y-2.5">
      {reasoning.map((step, i) => (
        <div key={i} className="flex gap-3">
          <div className="flex-shrink-0 mt-1">
            <div className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
              i === 0 ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
            }`}>
              {i + 1}
            </div>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed pt-0.5">{step}</p>
        </div>
      ))}
    </div>
  );
}

/* ─── Main Explainable AI Panel ─── */
interface ExplainableAIPanelProps {
  asteroid: any;
}

export function ExplainableAIPanel({ asteroid }: ExplainableAIPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const explained = explainRisk(asteroid);

  const levelColors: Record<string, string> = {
    CRITICAL: 'border-red-500/30 bg-red-500/5',
    HIGH: 'border-orange-500/30 bg-orange-500/5',
    MODERATE: 'border-yellow-500/30 bg-yellow-500/5',
    LOW: 'border-green-500/30 bg-green-500/5',
  };

  const levelTextColors: Record<string, string> = {
    CRITICAL: 'text-red-400',
    HIGH: 'text-orange-400',
    MODERATE: 'text-yellow-400',
    LOW: 'text-green-400',
  };

  const levelBgColors: Record<string, string> = {
    CRITICAL: 'bg-red-500/15',
    HIGH: 'bg-orange-500/15',
    MODERATE: 'bg-yellow-500/15',
    LOW: 'bg-green-500/15',
  };

  return (
    <div className={`rounded-xl border transition-colors ${levelColors[explained.level]}`}>
      {/* Header */}
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <Brain className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                Explainable AI Analysis
                <span className="text-xs font-normal text-muted-foreground">· X-Risk Index™</span>
              </h3>
              <p className="text-[11px] text-muted-foreground mt-0.5">Transparent risk scoring — not a black box</p>
            </div>
          </div>
          <div className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${levelBgColors[explained.level]} ${levelTextColors[explained.level]}`}>
            <Shield className="h-3.5 w-3.5" />
            {explained.score}/100
          </div>
        </div>

        {/* AI Summary Line */}
        <div className="flex gap-2 rounded-lg bg-card border border-border/50 p-3 mb-5">
          <Lightbulb className="h-4 w-4 text-yellow-400 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-foreground leading-relaxed">{explained.summary}</p>
        </div>

        {/* ── Contribution Breakdown ── */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-4">
            <Eye className="h-4 w-4 text-primary" />
            <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">Risk Factor Breakdown</h4>
          </div>

          <div className="space-y-4">
            {explained.contributions.map((contribution, i) => (
              <ContributionBar
                key={contribution.name}
                contribution={contribution}
                animDelay={i * 150}
              />
            ))}
          </div>
        </div>

        {/* Confidence */}
        <div className="pt-3 border-t border-border/30">
          <ConfidenceMeter confidence={explained.confidence} />
        </div>
      </div>

      {/* Expandable Reasoning Section */}
      <div className="border-t border-border/30">
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex w-full items-center justify-between px-5 py-3 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <span className="flex items-center gap-2">
            <TrendingUp className="h-3.5 w-3.5" />
            {expanded ? 'Hide' : 'Show'} AI Reasoning Chain
          </span>
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {expanded && (
          <div className="px-5 pb-5 space-y-4">
            <ReasoningChain reasoning={explained.reasoning} />

            {/* Methodology disclosure */}
            <div className="rounded-lg bg-muted/30 border border-border/30 p-3">
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                <span className="font-semibold text-foreground">Methodology: </span>
                {explained.methodology}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
