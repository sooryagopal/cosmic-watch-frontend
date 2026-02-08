// Explainable AI Risk Engine
// Transforms raw risk factors into human-readable, percentage-based explanations
// "We don't just show a number — we show exactly WHY."

import { calculateXRiskIndex, type RiskFactor } from './asteroid-utils';

export interface FactorContribution {
  name: string;
  emoji: string;
  percentage: number;       // 0-100, what % of total risk this factor contributes
  rawValue: number;         // The raw weighted value
  weight: number;           // Factor weight (0-1)
  severity: 'low' | 'moderate' | 'high' | 'critical';
  description: string;      // Human-readable description of the raw value
  reasoning: string;        // WHY this factor matters
  color: string;            // Tailwind color class
  barColor: string;         // Gradient for the progress bar
}

export interface ExplainableRisk {
  score: number;
  level: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  contributions: FactorContribution[];
  summary: string;          // One-line AI explanation
  reasoning: string[];      // Bullet-point reasoning chain
  confidence: number;       // Model confidence 0-100
  methodology: string;      // How the score was computed
}

const FACTOR_META: Record<string, { emoji: string; colors: Record<string, string>; barColors: Record<string, string> }> = {
  Size: {
    emoji: '📏',
    colors: { low: 'text-green-400', moderate: 'text-yellow-400', high: 'text-orange-400', critical: 'text-red-400' },
    barColors: { low: 'from-green-500 to-green-400', moderate: 'from-yellow-500 to-yellow-400', high: 'from-orange-500 to-orange-400', critical: 'from-red-500 to-red-400' },
  },
  Velocity: {
    emoji: '⚡',
    colors: { low: 'text-green-400', moderate: 'text-yellow-400', high: 'text-orange-400', critical: 'text-red-400' },
    barColors: { low: 'from-green-500 to-green-400', moderate: 'from-yellow-500 to-yellow-400', high: 'from-orange-500 to-orange-400', critical: 'from-red-500 to-red-400' },
  },
  Proximity: {
    emoji: '🎯',
    colors: { low: 'text-green-400', moderate: 'text-yellow-400', high: 'text-orange-400', critical: 'text-red-400' },
    barColors: { low: 'from-green-500 to-green-400', moderate: 'from-yellow-500 to-yellow-400', high: 'from-orange-500 to-orange-400', critical: 'from-red-500 to-red-400' },
  },
  Classification: {
    emoji: '🏷️',
    colors: { low: 'text-green-400', moderate: 'text-yellow-400', high: 'text-orange-400', critical: 'text-red-400' },
    barColors: { low: 'from-green-500 to-green-400', moderate: 'from-yellow-500 to-yellow-400', high: 'from-orange-500 to-orange-400', critical: 'from-red-500 to-red-400' },
  },
};

function getSeverity(factor: RiskFactor): 'low' | 'moderate' | 'high' | 'critical' {
  // Max possible raw values: Size=30, Velocity=25, Proximity=25, Classification=20
  const maxValues: Record<string, number> = { Size: 30, Velocity: 25, Proximity: 25, Classification: 20 };
  const max = maxValues[factor.name] || 25;
  const ratio = factor.value / max;
  if (ratio >= 0.75) return 'critical';
  if (ratio >= 0.5) return 'high';
  if (ratio >= 0.25) return 'moderate';
  return 'low';
}

function generateFactorReasoning(factor: RiskFactor, severity: string): string {
  const reasonings: Record<string, Record<string, string>> = {
    Size: {
      critical: 'Extremely large diameter — a collision could cause global devastation. Size is the dominant risk driver here.',
      high: 'Significant diameter — capable of regional to continental-scale damage upon impact.',
      moderate: 'Medium-sized object — notable but not among the largest tracked NEOs.',
      low: 'Relatively small object — limited damage potential even in a worst-case scenario.',
    },
    Velocity: {
      critical: 'Traveling at extreme velocity — kinetic energy scales with the square of speed, making this devastatingly powerful.',
      high: 'High approach velocity — significantly increases impact energy if trajectory intersects Earth.',
      moderate: 'Moderate velocity — standard range for near-Earth objects in this orbital family.',
      low: 'Low relative velocity — reduced kinetic energy lowers potential impact severity.',
    },
    Proximity: {
      critical: 'Extremely close approach — well within the danger threshold. Every kilometer matters at this range.',
      high: 'Close approach distance — passes within a concerning margin of Earth\'s gravitational influence.',
      moderate: 'Moderate distance — within monitoring range but not immediately alarming.',
      low: 'Passing at a safe distance — well beyond immediate concern thresholds.',
    },
    Classification: {
      critical: 'Flagged as Potentially Hazardous by NASA — meets size and orbital proximity criteria for elevated monitoring.',
      high: 'Classified as Potentially Hazardous — orbital characteristics warrant heightened attention.',
      moderate: 'Standard NEO classification — monitored as part of routine planetary defense.',
      low: 'Standard NEO — no special hazard classification assigned by monitoring agencies.',
    },
  };

  return reasonings[factor.name]?.[severity] || 'Factor under evaluation.';
}

export function explainRisk(asteroid: any): ExplainableRisk {
  const riskData = calculateXRiskIndex(asteroid);
  const { score, level, factors } = riskData;

  // Calculate actual weighted contributions
  const weightedValues = factors.map(f => f.value * f.weight);
  const totalWeighted = weightedValues.reduce((sum, v) => sum + v, 0);

  // Build contribution breakdown
  const contributions: FactorContribution[] = factors.map((factor, i) => {
    const weighted = weightedValues[i];
    const percentage = totalWeighted > 0 ? Math.round((weighted / totalWeighted) * 100) : 0;
    const severity = getSeverity(factor);
    const meta = FACTOR_META[factor.name] || FACTOR_META.Size;

    return {
      name: factor.name,
      emoji: meta.emoji,
      percentage,
      rawValue: weighted,
      weight: factor.weight,
      severity,
      description: factor.description,
      reasoning: generateFactorReasoning(factor, severity),
      color: meta.colors[severity],
      barColor: meta.barColors[severity],
    };
  });

  // Sort by percentage contribution (highest first)
  contributions.sort((a, b) => b.percentage - a.percentage);

  // Normalize percentages to sum to 100
  const percentSum = contributions.reduce((s, c) => s + c.percentage, 0);
  if (percentSum !== 100 && contributions.length > 0) {
    contributions[0].percentage += (100 - percentSum);
  }

  // Generate reasoning chain
  const reasoning = generateReasoningChain(contributions, level, score);

  // Generate one-line summary
  const summary = generateSummary(contributions, level, score);

  // Confidence based on data completeness
  const confidence = calculateConfidence(asteroid);

  return {
    score,
    level,
    contributions,
    summary,
    reasoning,
    confidence,
    methodology: 'X-Risk Index™ uses a weighted multi-factor model analyzing size, velocity, proximity, and hazard classification. Each factor is scored independently, then combined using scientifically-calibrated weights to produce a transparent, reproducible risk score.',
  };
}

function generateSummary(contributions: FactorContribution[], level: string, score: number): string {
  const top = contributions[0];
  const summaries: Record<string, string> = {
    CRITICAL: `Critical risk driven primarily by ${top.name.toLowerCase()} (${top.percentage}%). Immediate monitoring recommended.`,
    HIGH: `Elevated risk — ${top.name.toLowerCase()} is the leading factor at ${top.percentage}% contribution.`,
    MODERATE: `Moderate risk profile. ${top.name} contributes ${top.percentage}% of the overall assessment.`,
    LOW: `Low risk object. ${top.name} is the most significant factor at ${top.percentage}%, but all indicators are within safe bounds.`,
  };
  return summaries[level] || summaries.LOW;
}

function generateReasoningChain(contributions: FactorContribution[], level: string, score: number): string[] {
  const chain: string[] = [];

  chain.push(`Overall X-Risk Index™ score: ${score}/100 → ${level} threat level`);

  // Top contributor insight
  const top = contributions[0];
  chain.push(`Primary risk driver: ${top.emoji} ${top.name} at ${top.percentage}% — ${top.reasoning.split('.')[0]}.`);

  // Second contributor
  if (contributions.length > 1) {
    const second = contributions[1];
    chain.push(`Secondary factor: ${second.emoji} ${second.name} at ${second.percentage}% — ${second.reasoning.split('.')[0]}.`);
  }

  // Low contributors (good news)
  const lowFactors = contributions.filter(c => c.severity === 'low');
  if (lowFactors.length > 0) {
    chain.push(`Mitigating factor${lowFactors.length > 1 ? 's' : ''}: ${lowFactors.map(f => f.name).join(', ')} ${lowFactors.length > 1 ? 'are' : 'is'} within safe parameters.`);
  }

  // Final assessment
  if (level === 'CRITICAL' || level === 'HIGH') {
    chain.push('Recommendation: Continued observation and trajectory refinement advised.');
  } else {
    chain.push('Assessment: No immediate action required. Routine monitoring continues.');
  }

  return chain;
}

function calculateConfidence(asteroid: any): number {
  let confidence = 60; // Base confidence

  // More data = more confidence
  if (asteroid.estimated_diameter?.kilometers?.estimated_diameter_max) confidence += 10;
  if (asteroid.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second) confidence += 10;
  if (asteroid.close_approach_data?.[0]?.miss_distance?.kilometers) confidence += 10;
  if (asteroid.is_potentially_hazardous_asteroid !== undefined) confidence += 5;
  if (asteroid.close_approach_data?.[0]?.close_approach_date) confidence += 5;

  return Math.min(confidence, 100);
}
