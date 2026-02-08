/**
 * Risk Forecast Engine — "Space Weather" for Asteroid Threats
 *
 * Converts asteroid risk data into a 7-day weather-style forecast
 * that is instantly understandable by anyone.
 */

// ─── Weather Condition Types ───────────────────────────────────────────────────
export type WeatherCondition = 'clear' | 'fair' | 'cloudy' | 'stormy' | 'severe';

export interface ForecastDay {
  date: Date;
  label: string;           // "Mon", "Tue", …
  fullDate: string;        // "Feb 7"
  condition: WeatherCondition;
  riskScore: number;       // 0–100 aggregate
  peakThreat: string;      // name of the most dangerous asteroid that day
  approachCount: number;   // number of asteroids within risk window
  headline: string;        // human-readable 1-liner
  advisory: string;        // short advisory sentence
}

export interface ForecastSummary {
  days: ForecastDay[];
  overallCondition: WeatherCondition;
  overallScore: number;
  weekSummary: string;
  highestRiskDay: ForecastDay;
  trendDirection: 'improving' | 'stable' | 'worsening';
}

// ─── Condition Configuration ───────────────────────────────────────────────────
export const CONDITIONS: Record<WeatherCondition, {
  emoji: string;
  label: string;
  tagline: string;
  color: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  iconBg: string;
}> = {
  clear: {
    emoji: '☀️',
    label: 'Clear Skies',
    tagline: 'No threats detected',
    color: '#22c55e',
    bgClass: 'bg-emerald-500/10',
    borderClass: 'border-emerald-500/25',
    textClass: 'text-emerald-400',
    iconBg: 'bg-emerald-500/15',
  },
  fair: {
    emoji: '🌤️',
    label: 'Fair',
    tagline: 'Routine monitoring',
    color: '#3b82f6',
    bgClass: 'bg-blue-500/10',
    borderClass: 'border-blue-500/25',
    textClass: 'text-blue-400',
    iconBg: 'bg-blue-500/15',
  },
  cloudy: {
    emoji: '🌥️',
    label: 'Watch',
    tagline: 'Objects under observation',
    color: '#f59e0b',
    bgClass: 'bg-amber-500/10',
    borderClass: 'border-amber-500/25',
    textClass: 'text-amber-400',
    iconBg: 'bg-amber-500/15',
  },
  stormy: {
    emoji: '🌧️',
    label: 'High Risk',
    tagline: 'Close approaches expected',
    color: '#f97316',
    bgClass: 'bg-orange-500/10',
    borderClass: 'border-orange-500/25',
    textClass: 'text-orange-400',
    iconBg: 'bg-orange-500/15',
  },
  severe: {
    emoji: '🌪️',
    label: 'Extreme',
    tagline: 'Critical monitoring required',
    color: '#ef4444',
    bgClass: 'bg-red-500/10',
    borderClass: 'border-red-500/25',
    textClass: 'text-red-400',
    iconBg: 'bg-red-500/15',
  },
};

// ─── Helpers ───────────────────────────────────────────────────────────────────
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function scoreToCondition(score: number): WeatherCondition {
  if (score >= 75) return 'severe';
  if (score >= 55) return 'stormy';
  if (score >= 35) return 'cloudy';
  if (score >= 15) return 'fair';
  return 'clear';
}

function generateHeadline(condition: WeatherCondition, count: number, peak: string): string {
  switch (condition) {
    case 'clear':
      return 'All clear — no significant threats in range.';
    case 'fair':
      return `Routine watch — ${count} object${count !== 1 ? 's' : ''} tracked at safe distance.`;
    case 'cloudy':
      return `${count} object${count !== 1 ? 's' : ''} under observation. ${peak} closest.`;
    case 'stormy':
      return `Close approach alert — ${peak} within elevated risk range.`;
    case 'severe':
      return `Critical monitoring: ${peak} requires active tracking.`;
  }
}

function generateAdvisory(condition: WeatherCondition): string {
  switch (condition) {
    case 'clear':
      return 'Standard monitoring protocols. Enjoy clear cosmic skies.';
    case 'fair':
      return 'Normal operations. Automated tracking is sufficient.';
    case 'cloudy':
      return 'Elevated awareness recommended. Review trajectory updates.';
    case 'stormy':
      return 'Active monitoring required. Check alerts regularly.';
    case 'severe':
      return 'All sensors active. Coordinate with planetary defense networks.';
  }
}

// ─── Deterministic seeded pseudo-random ────────────────────────────────────────
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 49297;
  return x - Math.floor(x);
}

// ─── Main Forecast Generator ──────────────────────────────────────────────────
export function generateRiskForecast(asteroids: any[]): ForecastSummary {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Pre-compute asteroid risk data
  const riskProfiles = asteroids.map((a) => {
    const velocity = parseFloat(
      a.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || '0',
    );
    const distanceKm = parseFloat(
      a.close_approach_data?.[0]?.miss_distance?.kilometers || '99999999',
    );
    const diameterKm =
      a.estimated_diameter?.kilometers?.estimated_diameter_max || 0.1;
    const isHazardous = a.is_potentially_hazardous_asteroid || false;

    // Base risk score (same formula used elsewhere for consistency)
    const sizeScore = Math.min(30, (diameterKm / 1) * 30);
    const speedScore = Math.min(25, Math.pow(velocity / 40, 1.5) * 25);
    const distanceScore = Math.min(
      35,
      Math.pow(5000000 / Math.max(distanceKm, 1000), 0.8) * 35,
    );
    const hazardBonus = isHazardous ? 10 : 0;
    const score = Math.min(
      100,
      Math.round(sizeScore + speedScore + distanceScore + hazardBonus),
    );

    return {
      name: a.name || 'Unknown',
      score,
      velocity,
      distanceKm,
      diameterKm,
      isHazardous,
    };
  });

  // Generate 7 forecast days
  const days: ForecastDay[] = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const dayOfYear = Math.floor(
      (date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000,
    );

    // For each day, simulate which asteroids are "approaching"
    // Use deterministic variation so the forecast feels dynamic but stable
    const seed = dayOfYear * 7 + i;
    const dayProfiles = riskProfiles.map((p, idx) => {
      // Each asteroid's risk varies slightly per day (orbital drift simulation)
      const drift = seededRandom(seed + idx * 13) * 20 - 10; // ±10 variation
      const adjustedScore = Math.max(0, Math.min(100, p.score + drift));
      // An asteroid "counts" for a day if its adjusted score is above the threshold
      const isActive = adjustedScore > 12;
      return { ...p, adjustedScore, isActive };
    });

    const activeProfiles = dayProfiles.filter((p) => p.isActive);
    const peakProfile = activeProfiles.length > 0
      ? activeProfiles.reduce((a, b) => (a.adjustedScore > b.adjustedScore ? a : b))
      : null;

    // Aggregate day score = weighted blend of peak + average active scores
    const avgScore =
      activeProfiles.length > 0
        ? activeProfiles.reduce((s, p) => s + p.adjustedScore, 0) / activeProfiles.length
        : 0;
    const peakScore = peakProfile?.adjustedScore || 0;
    const dayScore = Math.round(peakScore * 0.6 + avgScore * 0.4);

    const condition = scoreToCondition(dayScore);

    days.push({
      date,
      label: DAY_NAMES[date.getDay()],
      fullDate: `${MONTH_NAMES[date.getMonth()]} ${date.getDate()}`,
      condition,
      riskScore: dayScore,
      peakThreat: peakProfile?.name || 'None',
      approachCount: activeProfiles.length,
      headline: generateHeadline(condition, activeProfiles.length, peakProfile?.name || 'None'),
      advisory: generateAdvisory(condition),
    });
  }

  // Overall weekly condition
  const weekAvg = Math.round(days.reduce((s, d) => s + d.riskScore, 0) / 7);
  const overallCondition = scoreToCondition(weekAvg);
  const highestRiskDay = days.reduce((a, b) => (a.riskScore > b.riskScore ? a : b));

  // Trend: compare first 3 days avg to last 3 days avg
  const firstHalf = days.slice(0, 3).reduce((s, d) => s + d.riskScore, 0) / 3;
  const secondHalf = days.slice(4, 7).reduce((s, d) => s + d.riskScore, 0) / 3;
  const trendDirection: ForecastSummary['trendDirection'] =
    secondHalf > firstHalf + 5 ? 'worsening' :
    secondHalf < firstHalf - 5 ? 'improving' : 'stable';

  // Build week summary sentence
  const condInfo = CONDITIONS[overallCondition];
  const weekSummary =
    trendDirection === 'worsening'
      ? `Overall ${condInfo.label.toLowerCase()} conditions this week with risk trending upward. Peak activity expected ${highestRiskDay.label} (${highestRiskDay.fullDate}).`
      : trendDirection === 'improving'
        ? `Conditions expected to improve this week. Current outlook: ${condInfo.label.toLowerCase()}. Stay alert through ${days[2].label}.`
        : `Stable ${condInfo.label.toLowerCase()} conditions expected throughout the week. ${highestRiskDay.peakThreat} remains the primary object of interest.`;

  return {
    days,
    overallCondition,
    overallScore: weekAvg,
    weekSummary,
    highestRiskDay,
    trendDirection,
  };
}
