'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Cloud, Sun, CloudRain, CloudLightning, Tornado,
  TrendingUp, TrendingDown, Minus, ChevronRight,
  Shield, AlertTriangle, Info, Sparkles,
} from 'lucide-react';
import {
  generateRiskForecast,
  CONDITIONS,
  type ForecastDay,
  type ForecastSummary,
  type WeatherCondition,
} from '@/lib/risk-forecast';

/* ─── Props ─────────────────────────────────────────────────────────────────── */
interface RiskWeatherForecastProps {
  asteroids: any[];
  className?: string;
}

/* ─── Weather Icon Component ────────────────────────────────────────────────── */
function WeatherIcon({ condition, size = 'md' }: { condition: WeatherCondition; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'text-2xl',
    md: 'text-4xl',
    lg: 'text-6xl',
  };

  return (
    <span className={`${sizeClasses[size]} leading-none select-none`} role="img" aria-label={CONDITIONS[condition].label}>
      {CONDITIONS[condition].emoji}
    </span>
  );
}

/* ─── Trend Icon ────────────────────────────────────────────────────────────── */
function TrendIcon({ direction }: { direction: ForecastSummary['trendDirection'] }) {
  switch (direction) {
    case 'improving':
      return (
        <div className="flex items-center gap-1.5 text-emerald-400">
          <TrendingDown className="h-4 w-4" />
          <span className="text-xs font-medium">Improving</span>
        </div>
      );
    case 'worsening':
      return (
        <div className="flex items-center gap-1.5 text-red-400">
          <TrendingUp className="h-4 w-4" />
          <span className="text-xs font-medium">Worsening</span>
        </div>
      );
    default:
      return (
        <div className="flex items-center gap-1.5 text-blue-400">
          <Minus className="h-4 w-4" />
          <span className="text-xs font-medium">Stable</span>
        </div>
      );
  }
}

/* ─── Score Bar (mini thermometer) ──────────────────────────────────────────── */
function ScoreBar({ score }: { score: number }) {
  const color =
    score >= 75 ? 'bg-red-500' :
    score >= 55 ? 'bg-orange-500' :
    score >= 35 ? 'bg-amber-500' :
    score >= 15 ? 'bg-blue-500' :
    'bg-emerald-500';

  return (
    <div className="h-1.5 w-full rounded-full bg-muted/40 overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-700 ${color}`}
        style={{ width: `${Math.max(score, 3)}%` }}
      />
    </div>
  );
}

/* ─── Day Card ──────────────────────────────────────────────────────────────── */
function DayCard({
  day,
  isToday,
  isSelected,
  onClick,
}: {
  day: ForecastDay;
  isToday: boolean;
  isSelected: boolean;
  onClick: () => void;
}) {
  const cond = CONDITIONS[day.condition];

  return (
    <button
      onClick={onClick}
      className={`
        relative flex flex-col items-center gap-2 rounded-xl p-3 transition-all duration-200
        border min-w-[76px]
        ${isSelected
          ? `${cond.bgClass} ${cond.borderClass} shadow-lg`
          : 'border-border/40 hover:border-border/70 bg-card/60 hover:bg-card'
        }
        ${isToday ? 'ring-2 ring-primary/30 ring-offset-1 ring-offset-background' : ''}
      `}
    >
      {/* Day label */}
      <span className={`text-xs font-semibold uppercase tracking-wide ${isToday ? 'text-primary' : 'text-muted-foreground'}`}>
        {isToday ? 'Today' : day.label}
      </span>

      {/* Weather emoji */}
      <WeatherIcon condition={day.condition} size="md" />

      {/* Risk score */}
      <span className={`text-sm font-bold ${cond.textClass}`}>
        {day.riskScore}
      </span>

      {/* Mini bar */}
      <div className="w-full px-1">
        <ScoreBar score={day.riskScore} />
      </div>

      {/* Date */}
      <span className="text-[10px] text-muted-foreground/70">{day.fullDate}</span>

      {/* Approach count pill */}
      {day.approachCount > 0 && (
        <div className="absolute -top-1.5 -right-1.5">
          <div className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground shadow-sm">
            {day.approachCount}
          </div>
        </div>
      )}
    </button>
  );
}

/* ─── Main Component ────────────────────────────────────────────────────────── */
export function RiskWeatherForecast({ asteroids, className }: RiskWeatherForecastProps) {
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);

  const forecast = useMemo(() => generateRiskForecast(asteroids), [asteroids]);
  const selectedDay = forecast.days[selectedDayIdx];
  const overallCond = CONDITIONS[forecast.overallCondition];
  const selectedCond = CONDITIONS[selectedDay.condition];

  return (
    <Card className={`rounded-xl border-border/50 overflow-hidden ${className}`}>
      {/* ── Header: Current "Weather" ── */}
      <CardHeader className="pb-0">
        <div className="flex items-start justify-between">
          <CardTitle className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${overallCond.iconBg}`}>
              <Shield className={`h-5 w-5 ${overallCond.textClass}`} />
            </div>
            <div>
              <div className="text-lg font-bold tracking-tight">Risk Weather Forecast</div>
              <div className="text-sm text-muted-foreground font-normal">
                7-day cosmic threat outlook
              </div>
            </div>
          </CardTitle>

          <div className="flex items-center gap-2">
            <TrendIcon direction={forecast.trendDirection} />
            <Badge variant="outline" className={`${overallCond.bgClass} ${overallCond.textClass} ${overallCond.borderClass}`}>
              {overallCond.emoji} {overallCond.label}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-5 space-y-5">
        {/* ── Philosophy Quote ── */}
        <div className={`p-3.5 rounded-xl ${overallCond.bgClass} border ${overallCond.borderClass}`}>
          <div className="flex items-start gap-3">
            <Sparkles className={`h-4 w-4 mt-0.5 shrink-0 ${overallCond.textClass}`} />
            <p className="text-sm text-foreground leading-relaxed">
              <span className="font-medium">"We treat asteroid threats like weather</span> — predictable, visual, and understandable."
            </p>
          </div>
        </div>

        {/* ── 7 Day Strip ── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              7-Day Forecast
            </h4>
            <span className="text-xs text-muted-foreground">
              Avg risk: <span className="font-bold text-foreground">{forecast.overallScore}/100</span>
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none">
            {forecast.days.map((day, i) => (
              <DayCard
                key={i}
                day={day}
                isToday={i === 0}
                isSelected={i === selectedDayIdx}
                onClick={() => setSelectedDayIdx(i)}
              />
            ))}
          </div>
        </div>

        {/* ── Selected Day Detail ── */}
        <div className={`rounded-xl border ${selectedCond.borderClass} ${selectedCond.bgClass} p-4 space-y-4 transition-all duration-300`}>
          {/* Header row */}
          <div className="flex items-center gap-4">
            <WeatherIcon condition={selectedDay.condition} size="lg" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className={`text-lg font-bold ${selectedCond.textClass}`}>
                  {selectedCond.label}
                </h3>
                <Badge variant="outline" className={`text-xs ${selectedCond.textClass} ${selectedCond.borderClass}`}>
                  Score: {selectedDay.riskScore}/100
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">
                {selectedDayIdx === 0 ? 'Today' : selectedDay.label}, {selectedDay.fullDate}
              </p>
            </div>
          </div>

          {/* Headline */}
          <p className="text-sm text-foreground leading-relaxed">
            {selectedDay.headline}
          </p>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-card/60 p-3 text-center">
              <div className={`text-xl font-bold ${selectedCond.textClass}`}>
                {selectedDay.approachCount}
              </div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">
                Objects
              </div>
            </div>
            <div className="rounded-xl bg-card/60 p-3 text-center">
              <div className={`text-xl font-bold ${selectedCond.textClass}`}>
                {selectedDay.riskScore}
              </div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">
                Risk Score
              </div>
            </div>
            <div className="rounded-xl bg-card/60 p-3 text-center">
              <div className="text-xl font-bold text-foreground truncate">
                {selectedDay.peakThreat === 'None' ? '—' : selectedDay.peakThreat.split(' ').pop()}
              </div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">
                Peak Threat
              </div>
            </div>
          </div>

          {/* Advisory */}
          <div className="flex items-start gap-2 pt-1">
            <Info className="h-3.5 w-3.5 mt-0.5 shrink-0 text-muted-foreground" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              <span className="font-medium text-foreground">Advisory:</span> {selectedDay.advisory}
            </p>
          </div>
        </div>

        {/* ── Week Summary ── */}
        <div className="rounded-xl bg-muted/30 border border-border/50 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" />
            <div className="space-y-1">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Week Outlook
              </h4>
              <p className="text-sm text-foreground leading-relaxed">
                {forecast.weekSummary}
              </p>
            </div>
          </div>
        </div>

        {/* ── Legend ── */}
        <div className="grid grid-cols-5 gap-1.5 pt-1">
          {(Object.keys(CONDITIONS) as WeatherCondition[]).map((key) => {
            const c = CONDITIONS[key];
            return (
              <div
                key={key}
                className={`flex flex-col items-center gap-1 p-2 rounded-lg ${c.bgClass} border ${c.borderClass}`}
              >
                <span className="text-lg leading-none">{c.emoji}</span>
                <span className={`text-[10px] font-semibold ${c.textClass}`}>{c.label}</span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
