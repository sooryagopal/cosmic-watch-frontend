'use client';

import { useState } from 'react';
import {
  ShieldCheck, ChevronDown, ChevronUp, HeartPulse, Info,
  Telescope, Globe, Sparkles,
} from 'lucide-react';
import { assessSafety, assessFleetSafety, type SafetyAssessment, type FleetSafety } from '@/lib/safety-confidence';

/* ─── Animated safety arc (SVG) ─── */
function SafetyArc({ score, ringColor, pulse }: { score: number; ringColor: string; pulse: boolean }) {
  const radius = 44;
  const circumference = Math.PI * radius; // half-circle
  const filled = (score / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center">
      {/* Pulse glow */}
      {pulse && (
        <div
          className="absolute rounded-full animate-ping opacity-10"
          style={{
            width: 110,
            height: 110,
            backgroundColor: ringColor,
            animationDuration: '3s',
          }}
        />
      )}
      <svg width="120" height="70" viewBox="0 0 120 70" className="overflow-visible">
        {/* Background arc */}
        <path
          d="M 10 60 A 44 44 0 0 1 110 60"
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          className="stroke-muted/30"
        />
        {/* Filled arc */}
        <path
          d="M 10 60 A 44 44 0 0 1 110 60"
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          stroke={ringColor}
          strokeDasharray={circumference}
          strokeDashoffset={circumference - filled}
          style={{ transition: 'stroke-dashoffset 1.2s ease-out' }}
        />
      </svg>
      {/* Center text */}
      <div className="absolute top-2 flex flex-col items-center">
        <span className="text-2xl font-bold tabular-nums" style={{ color: ringColor }}>
          {score}%
        </span>
        <span className="text-[9px] uppercase tracking-widest text-muted-foreground mt-0.5">safe</span>
      </div>
    </div>
  );
}

/* ─── Safety factor row ─── */
function FactorRow({ factor }: { factor: { label: string; emoji: string; value: string; positive: boolean; detail: string } }) {
  const [showDetail, setShowDetail] = useState(false);

  return (
    <div className="group">
      <button
        onClick={() => setShowDetail(!showDetail)}
        className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-muted/30 transition-colors text-left"
      >
        <span className="text-base flex-shrink-0">{factor.emoji}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-foreground">{factor.label}</span>
            <span className={`text-[11px] font-semibold tabular-nums ${factor.positive ? 'text-emerald-400' : 'text-amber-400'}`}>
              {factor.value}
            </span>
          </div>
        </div>
        <Info className="h-3 w-3 text-muted-foreground/50 flex-shrink-0" />
      </button>
      {showDetail && (
        <div className="mx-3 mb-2 rounded-md bg-muted/20 border border-border/30 px-3 py-2">
          <p className="text-[11px] text-muted-foreground leading-relaxed">{factor.detail}</p>
        </div>
      )}
    </div>
  );
}

/* ─── Reassurance pill ─── */
function Reassurance({ text }: { text: string }) {
  return (
    <div className="flex gap-2 items-start">
      <ShieldCheck className="h-3.5 w-3.5 text-emerald-400/70 mt-0.5 flex-shrink-0" />
      <p className="text-[11px] text-muted-foreground leading-relaxed">{text}</p>
    </div>
  );
}

/* ═══════════════════════════════════════
   Per-Asteroid Confidence Meter
   ═══════════════════════════════════════ */
interface ConfidenceMeterProps {
  asteroid: any;
}

export function ConfidenceMeter({ asteroid }: ConfidenceMeterProps) {
  const [showReassurances, setShowReassurances] = useState(false);
  const safety = assessSafety(asteroid);

  return (
    <div className={`rounded-xl border transition-colors ${safety.borderColor} ${safety.bgColor}`}>
      <div className="p-5">
        {/* Header */}
        <div className="flex items-center gap-2.5 mb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10">
            <HeartPulse className="h-5 w-5 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
              Safety Confidence
              <span className="text-xs font-normal text-muted-foreground">· Panic Prevention</span>
            </h3>
            <p className="text-[11px] text-muted-foreground">We inform, not alarm</p>
          </div>
        </div>

        {/* Safety Arc */}
        <div className="flex justify-center mb-2">
          <SafetyArc score={safety.safetyScore} ringColor={safety.ringColor} pulse={safety.pulse} />
        </div>

        {/* Headline */}
        <div className="text-center mb-4">
          <h4 className={`text-base font-bold ${safety.color}`}>{safety.headline}</h4>
          <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto leading-relaxed">{safety.subtext}</p>
        </div>

        {/* Safety Factors */}
        <div className="space-y-0.5 mb-3">
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-1.5">Safety Analysis</p>
          {safety.safetyFactors.map((factor) => (
            <FactorRow key={factor.label} factor={factor} />
          ))}
        </div>

        {/* Confidence badge */}
        <div className="flex justify-center">
          <div className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold border ${safety.borderColor} ${safety.bgColor} ${safety.color}`}>
            <span>{safety.emoji}</span>
            Confidence: {safety.confidence.replace('_', ' ')}
          </div>
        </div>
      </div>

      {/* Expandable reassurances */}
      <div className="border-t border-border/30">
        <button
          onClick={() => setShowReassurances(!showReassurances)}
          className="flex w-full items-center justify-between px-5 py-3 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <span className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5" />
            {showReassurances ? 'Hide' : 'Why you shouldn\'t worry'}
          </span>
          {showReassurances ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showReassurances && (
          <div className="px-5 pb-5 space-y-2.5">
            {safety.reassurances.map((text, i) => (
              <Reassurance key={i} text={text} />
            ))}

            {/* Philosophy */}
            <div className="rounded-lg bg-muted/30 border border-border/30 p-3 mt-3">
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                <span className="font-semibold text-foreground">Our philosophy: </span>
                Fear doesn't protect anyone — information does. We present asteroid data 
                with scientific accuracy AND emotional responsibility. Every number here 
                is designed to inform, not alarm.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════
   Fleet-wide Safety Banner
   Shows across all tracked asteroids
   ═══════════════════════════════════════ */
interface SafetyBannerProps {
  asteroids: any[];
}

export function SafetyBanner({ asteroids }: SafetyBannerProps) {
  const fleet = assessFleetSafety(asteroids);

  const bannerColor = fleet.overallScore >= 85 ? 'border-emerald-500/30 bg-gradient-to-r from-emerald-950/40 via-emerald-900/20 to-transparent' :
    fleet.overallScore >= 70 ? 'border-blue-500/30 bg-gradient-to-r from-blue-950/40 via-blue-900/20 to-transparent' :
    fleet.overallScore >= 55 ? 'border-sky-500/30 bg-gradient-to-r from-sky-950/40 via-sky-900/20 to-transparent' :
    'border-amber-500/30 bg-gradient-to-r from-amber-950/40 via-amber-900/20 to-transparent';

  const accentColor = fleet.overallScore >= 85 ? 'text-emerald-400' :
    fleet.overallScore >= 70 ? 'text-blue-400' :
    fleet.overallScore >= 55 ? 'text-sky-400' :
    'text-amber-400';

  const ringColor = fleet.overallScore >= 85 ? '#34d399' :
    fleet.overallScore >= 70 ? '#60a5fa' :
    fleet.overallScore >= 55 ? '#38bdf8' :
    '#fbbf24';

  const iconBg = fleet.overallScore >= 85 ? 'bg-emerald-500/10' :
    fleet.overallScore >= 70 ? 'bg-blue-500/10' :
    fleet.overallScore >= 55 ? 'bg-sky-500/10' :
    'bg-amber-500/10';

  return (
    <div className={`rounded-2xl border-2 backdrop-blur-sm ${bannerColor} shadow-lg overflow-hidden`}>
      {/* Animated background pulse */}
      {fleet.overallScore >= 80 && (
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent animate-pulse" />
      )}
      
      <div className="relative p-6">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Safety Arc with enhanced styling */}
          <div className="flex-shrink-0 relative">
            <div className={`absolute inset-0 ${iconBg} rounded-full blur-xl opacity-50`} />
            <SafetyArc score={fleet.overallScore} ringColor={ringColor} pulse={fleet.overallScore >= 80} />
          </div>

          {/* Main Content */}
          <div className="flex-1 text-center sm:text-left space-y-3">
            {/* Header with icon */}
            <div className="flex items-center gap-3 justify-center sm:justify-start">
              <div className={`p-2 rounded-lg ${iconBg} backdrop-blur-sm`}>
                <ShieldCheck className={`h-5 w-5 ${accentColor}`} />
              </div>
              <h3 className={`text-lg font-bold ${accentColor} tracking-tight`}>
                {fleet.headline}
              </h3>
            </div>
            
            {/* Subtext with better spacing */}
            <p className="text-sm text-muted-foreground leading-relaxed max-w-md">
              {fleet.subtext}
            </p>

            {/* Stats row with enhanced design */}
            <div className="flex items-center gap-6 mt-4 justify-center sm:justify-start flex-wrap">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/30 backdrop-blur-sm">
                <Telescope className="h-4 w-4 text-blue-400" />
                <span className="text-sm">
                  <span className="font-bold text-white">{fleet.totalTracked}</span>
                  <span className="text-muted-foreground ml-1">tracked</span>
                </span>
              </div>
              
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-900/20 border border-emerald-500/30 backdrop-blur-sm">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span className="text-sm">
                  <span className="font-bold text-emerald-400">{fleet.safeCount}</span>
                  <span className="text-muted-foreground ml-1">safe</span>
                </span>
              </div>
              
              {fleet.watchCount > 0 && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-900/20 border border-amber-500/30 backdrop-blur-sm">
                  <Globe className="h-4 w-4 text-amber-400" />
                  <span className="text-sm">
                    <span className="font-bold text-amber-400">{fleet.watchCount}</span>
                    <span className="text-muted-foreground ml-1">watching</span>
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
