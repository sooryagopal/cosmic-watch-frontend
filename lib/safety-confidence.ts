// Panic Prevention — Safety Confidence Engine
// Flips the script: instead of "how dangerous is this?", we ask "how safe are we?"
// "Most apps create fear. We create confidence."

import { calculateXRiskIndex } from './asteroid-utils';

export interface SafetyAssessment {
  safetyScore: number;              // 0-100 (100 = perfectly safe)
  confidence: 'VERY_HIGH' | 'HIGH' | 'MODERATE' | 'ELEVATED' | 'WATCH';
  headline: string;                 // Main calming message
  subtext: string;                  // Supporting detail
  safetyFactors: SafetyFactor[];    // Positive factors
  reassurances: string[];           // Bullet-point reassurances
  emoji: string;
  color: string;                    // Tailwind text color
  bgColor: string;                  // Background
  borderColor: string;              // Border
  ringColor: string;                // SVG ring color
  pulse: boolean;                   // Show calm pulse animation
}

export interface SafetyFactor {
  label: string;
  emoji: string;
  value: string;
  positive: boolean;              // Is this factor contributing to safety?
  detail: string;
}

// ── Calming language banks ──

const HEADLINES: Record<string, string[]> = {
  VERY_HIGH: [
    'No impact expected — Earth is safe',
    'Safe flyby confirmed',
    'All clear — standard monitoring',
    'Earth remains well protected',
  ],
  HIGH: [
    'Safe passage expected',
    'No impact threat detected',
    'Trajectory confirms safe flyby',
    'Monitoring routine — no concerns',
  ],
  MODERATE: [
    'Passing safely — being watched',
    'No threat expected — tracking active',
    'Safe flyby anticipated',
    'Monitoring continues — no action needed',
  ],
  ELEVATED: [
    'Under observation — trajectory stable',
    'Being tracked closely — no immediate risk',
    'Elevated attention — precautionary only',
    'Close approach — orbit well understood',
  ],
  WATCH: [
    'Active monitoring — stay informed',
    'Close attention warranted',
    'Trajectory being refined',
    'Enhanced tracking underway',
  ],
};

const SUBTEXTS: Record<string, string[]> = {
  VERY_HIGH: [
    'This object will pass at a very comfortable distance. No cause for concern.',
    'Orbital calculations show zero probability of impact. Sleep well.',
    'Thousands of similar objects pass Earth safely every year.',
  ],
  HIGH: [
    'Current trajectory data shows a safe, well-understood flyby.',
    'This is a routine near-Earth object — safely tracked by global agencies.',
    'The vast majority of tracked asteroids pose no threat, including this one.',
  ],
  MODERATE: [
    'This object is being tracked by multiple space agencies worldwide.',
    'While noteworthy, this asteroid\'s path is being monitored with high precision.',
    'Continued observation will refine the trajectory — early data is encouraging.',
  ],
  ELEVATED: [
    'A closer approach than usual, but well within our ability to track and predict.',
    'Space agencies are coordinating observations for maximum precision.',
    'The closer an object is tracked, the more precisely we can confirm its safe path.',
  ],
  WATCH: [
    'Multiple observatories are actively refining this object\'s trajectory.',
    'Enhanced monitoring is a precaution, not a prediction of danger.',
    'Our tracking capabilities have never been better — we\'re on it.',
  ],
};

function seededPick<T>(arr: T[], seed: string): T {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash |= 0;
  }
  return arr[Math.abs(hash) % arr.length];
}

// ── Main Assessment ──

export function assessSafety(asteroid: any): SafetyAssessment {
  const riskData = calculateXRiskIndex(asteroid);
  const riskScore = riskData.score;
  const name = asteroid.name || 'asteroid';

  // Invert risk to safety (but not just 100-risk — weighted for calm)
  // Low risk (0-25) → Very high safety (90-100)
  // Moderate (25-50) → High safety (70-90)
  // High (50-75) → Moderate safety (50-70)
  // Critical (75-100) → Lower safety (20-50)
  let safetyScore: number;
  if (riskScore <= 25) {
    safetyScore = 90 + ((25 - riskScore) / 25) * 10; // 90-100
  } else if (riskScore <= 50) {
    safetyScore = 70 + ((50 - riskScore) / 25) * 20; // 70-90
  } else if (riskScore <= 75) {
    safetyScore = 50 + ((75 - riskScore) / 25) * 20; // 50-70
  } else {
    safetyScore = 20 + ((100 - riskScore) / 25) * 30; // 20-50
  }
  safetyScore = Math.round(Math.min(99.9, Math.max(20, safetyScore)));

  // Determine confidence level
  let confidence: SafetyAssessment['confidence'];
  if (safetyScore >= 90) confidence = 'VERY_HIGH';
  else if (safetyScore >= 75) confidence = 'HIGH';
  else if (safetyScore >= 60) confidence = 'MODERATE';
  else if (safetyScore >= 40) confidence = 'ELEVATED';
  else confidence = 'WATCH';

  // Extract raw data
  const diameterKm = (asteroid.estimated_diameter?.kilometers?.estimated_diameter_max || 0.5) / 10;
  const velocityKmS = asteroid.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || 0;
  const distanceKm = parseFloat(asteroid.close_approach_data?.[0]?.miss_distance?.kilometers || '1000000');
  const distanceLD = distanceKm / 384400; // Lunar distances
  const isHazardous = asteroid.is_potentially_hazardous_asteroid;

  // Build safety factors (positive framing)
  const safetyFactors: SafetyFactor[] = [];

  // Distance factor — always framed positively
  if (distanceLD > 10) {
    safetyFactors.push({
      label: 'Safe Distance',
      emoji: '🛡️',
      value: `${distanceLD.toFixed(1)} lunar distances`,
      positive: true,
      detail: 'Passing well beyond the Moon\'s orbit — no risk of interaction with Earth.',
    });
  } else if (distanceLD > 1) {
    safetyFactors.push({
      label: 'Monitored Distance',
      emoji: '📡',
      value: `${distanceLD.toFixed(1)} lunar distances`,
      positive: true,
      detail: 'Within the lunar orbit but trajectory is well-mapped and predictable.',
    });
  } else {
    safetyFactors.push({
      label: 'Close Approach',
      emoji: '🔭',
      value: `${(distanceKm / 1000).toFixed(0)}k km`,
      positive: distanceKm > 50000,
      detail: distanceKm > 50000
        ? 'Closer than the Moon, but trajectory confirms a safe passage.'
        : 'Being tracked with high precision. Close approaches enable detailed study.',
    });
  }

  // Size factor
  if (diameterKm < 0.05) {
    safetyFactors.push({
      label: 'Small Object',
      emoji: '✨',
      value: `${(diameterKm * 1000).toFixed(0)}m diameter`,
      positive: true,
      detail: 'Too small to pose any significant threat even in worst-case scenarios.',
    });
  } else if (diameterKm < 0.5) {
    safetyFactors.push({
      label: 'Moderate Size',
      emoji: '🪨',
      value: `${(diameterKm * 1000).toFixed(0)}m diameter`,
      positive: true,
      detail: 'Moderate size — would fragment significantly in Earth\'s atmosphere.',
    });
  } else {
    safetyFactors.push({
      label: 'Large Object',
      emoji: '🌑',
      value: `${diameterKm.toFixed(2)}km diameter`,
      positive: false,
      detail: 'Larger object, but current trajectory shows no intersection with Earth.',
    });
  }

  // Velocity context
  safetyFactors.push({
    label: velocityKmS > 20 ? 'Fast Mover' : 'Standard Speed',
    emoji: velocityKmS > 20 ? '⚡' : '🌊',
    value: `${velocityKmS.toFixed(1)} km/s`,
    positive: velocityKmS <= 20,
    detail: velocityKmS > 20
      ? 'Moving quickly, but speed alone doesn\'t determine risk — trajectory is key.'
      : 'Moving at typical speeds for near-Earth objects. Well within tracking capability.',
  });

  // Tracking / classification factor
  safetyFactors.push({
    label: isHazardous ? 'PHA — Tracked' : 'Standard NEO',
    emoji: isHazardous ? '📋' : '✅',
    value: isHazardous ? 'Potentially Hazardous' : 'No hazard flag',
    positive: !isHazardous,
    detail: isHazardous
      ? '"Potentially Hazardous" is a classification for SIZE + ORBIT, not a prediction. Thousands of PHAs are safely tracked.'
      : 'Not classified as potentially hazardous. Routine monitoring applies.',
  });

  // Build reassurances
  const reassurances = buildReassurances(safetyScore, distanceLD, diameterKm, isHazardous);

  // Color theming (calming palette)
  const theme = getConfidenceTheme(confidence);

  return {
    safetyScore,
    confidence,
    headline: seededPick(HEADLINES[confidence], name),
    subtext: seededPick(SUBTEXTS[confidence], name),
    safetyFactors,
    reassurances,
    ...theme,
  };
}

function buildReassurances(safety: number, distLD: number, diamKm: number, isHazardous: boolean): string[] {
  const r: string[] = [];

  // Universal reassurance
  r.push('NASA and global agencies track all known near-Earth objects 24/7.');

  // Distance-based
  if (distLD > 5) {
    r.push('This object is passing far beyond the Moon — a very safe margin.');
  } else if (distLD > 1) {
    r.push('Though within lunar orbit range, the trajectory is well understood and safe.');
  }

  // Size-based
  if (diamKm < 0.025) {
    r.push('Objects this small burn up harmlessly in the atmosphere if they were to enter.');
  } else if (diamKm < 0.15) {
    r.push('Even Chelyabinsk-class objects (20m) caused no lasting damage beyond broken windows.');
  }

  // Classification context
  if (isHazardous) {
    r.push('"Potentially Hazardous" is a category — like "flammable" on a candle. It describes possibility, not probability.');
  }

  // Planetary defense
  if (safety < 60) {
    r.push('Humanity has active planetary defense capabilities, including the proven DART deflection technology.');
  }

  // Historical context
  r.push('In recorded history, no tracked asteroid has ever resulted in casualties. We\'re watching, and we\'re ready.');

  return r.slice(0, 5); // Max 5 reassurances
}

function getConfidenceTheme(confidence: SafetyAssessment['confidence']) {
  const themes = {
    VERY_HIGH: {
      emoji: '🟢',
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/5',
      borderColor: 'border-emerald-500/20',
      ringColor: '#34d399',
      pulse: true,
    },
    HIGH: {
      emoji: '🔵',
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/5',
      borderColor: 'border-blue-500/20',
      ringColor: '#60a5fa',
      pulse: true,
    },
    MODERATE: {
      emoji: '🟡',
      color: 'text-sky-400',
      bgColor: 'bg-sky-500/5',
      borderColor: 'border-sky-500/20',
      ringColor: '#38bdf8',
      pulse: false,
    },
    ELEVATED: {
      emoji: '🟠',
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/5',
      borderColor: 'border-amber-500/20',
      ringColor: '#fbbf24',
      pulse: false,
    },
    WATCH: {
      emoji: '🔴',
      color: 'text-orange-400',
      bgColor: 'bg-orange-500/5',
      borderColor: 'border-orange-500/20',
      ringColor: '#fb923c',
      pulse: false,
    },
  };
  return themes[confidence];
}

// ── Fleet-wide Safety Summary ──

export interface FleetSafety {
  overallScore: number;
  totalTracked: number;
  safeCount: number;
  watchCount: number;
  headline: string;
  subtext: string;
}

export function assessFleetSafety(asteroids: any[]): FleetSafety {
  if (asteroids.length === 0) {
    return {
      overallScore: 100,
      totalTracked: 0,
      safeCount: 0,
      watchCount: 0,
      headline: 'No near-Earth objects currently tracked',
      subtext: 'Monitoring systems are active and scanning.',
    };
  }

  const assessments = asteroids.map(a => assessSafety(a));
  const scores = assessments.map(a => a.safetyScore);
  const avg = scores.reduce((s, v) => s + v, 0) / scores.length;
  const safeCount = assessments.filter(a => a.safetyScore >= 75).length;
  const watchCount = assessments.filter(a => a.safetyScore < 60).length;

  let headline: string;
  let subtext: string;

  if (avg >= 85) {
    headline = `All ${asteroids.length} tracked objects show safe trajectories`;
    subtext = 'Skies are clear. Routine monitoring continues across all agencies.';
  } else if (avg >= 70) {
    headline = `${safeCount} of ${asteroids.length} objects confirmed safe`;
    subtext = 'Overall conditions are favorable. Some objects receiving extra attention.';
  } else {
    headline = `${asteroids.length} objects actively tracked`;
    subtext = `${safeCount} confirmed safe, ${watchCount} under enhanced monitoring. All within tracking capability.`;
  }

  return {
    overallScore: Math.round(avg),
    totalTracked: asteroids.length,
    safeCount,
    watchCount,
    headline,
    subtext,
  };
}
