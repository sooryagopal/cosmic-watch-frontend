export interface AsteroidRiskFactors {
  diameter: number;      // meters
  velocity: number;      // km/s
  missDistance: number;  // AU
  isHazardous?: boolean;
}

export interface RiskBreakdown {
  sizeScore: number;
  speedScore: number;
  distanceScore: number;
  hazardBonus: number;
  totalScore: number;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  explanation: string;
  factors: {
    size: { score: number; reason: string; weight: number };
    speed: { score: number; reason: string; weight: number };
    distance: { score: number; reason: string; weight: number };
    hazardous: { score: number; reason: string; weight: number };
  };
}

/**
 * Calculate comprehensive asteroid risk score (0-100)
 */
export function calculateRiskScore(asteroid: AsteroidRiskFactors): RiskBreakdown {
  // Size Factor (0-30 points) - Diameter impact
  const sizeScore = Math.min(30, (asteroid.diameter / 1000) * 30);
  const sizeReason = 
    asteroid.diameter > 1000 ? "Extremely large - city-killer potential" :
    asteroid.diameter > 500 ? "Large - regional damage potential" :
    asteroid.diameter > 200 ? "Medium - significant local damage" :
    asteroid.diameter > 100 ? "Small-medium - local damage possible" :
    "Small - limited damage potential";

  // Speed Factor (0-25 points) - Kinetic energy increases with velocity²
  const speedScore = Math.min(25, Math.pow(asteroid.velocity / 40, 1.5) * 25);
  const speedReason = 
    asteroid.velocity > 30 ? "Extremely high velocity - massive kinetic energy" :
    asteroid.velocity > 20 ? "High velocity - significant impact energy" :
    asteroid.velocity > 15 ? "Moderate velocity - considerable energy" :
    asteroid.velocity > 10 ? "Average velocity - standard impact energy" :
    "Low velocity - reduced impact energy";

  // Distance Factor (0-35 points) - Closer = more dangerous, inverted scale
  const distanceScore = Math.min(35, Math.pow(0.2 / Math.max(asteroid.missDistance, 0.001), 0.8) * 35);
  const distanceReason = 
    asteroid.missDistance < 0.05 ? "Extremely close approach - high collision risk" :
    asteroid.missDistance < 0.1 ? "Very close approach - significant risk" :
    asteroid.missDistance < 0.2 ? "Close approach - moderate risk" :
    asteroid.missDistance < 0.5 ? "Moderate distance - low risk" :
    "Safe distance - minimal risk";

  // Hazardous Flag Bonus (0-10 points)
  const hazardBonus = asteroid.isHazardous ? 10 : 0;
  const hazardReason = asteroid.isHazardous 
    ? "Officially classified as Potentially Hazardous Asteroid (PHA)"
    : "Not classified as hazardous";

  // Calculate total score
  const totalScore = Math.min(100, Math.round(sizeScore + speedScore + distanceScore + hazardBonus));

  // Determine risk level
  const riskLevel: 'Low' | 'Medium' | 'High' | 'Critical' = 
    totalScore >= 80 ? 'Critical' :
    totalScore >= 60 ? 'High' :
    totalScore >= 35 ? 'Medium' : 'Low';

  // Generate explanation
  const explanation = `Risk score of ${totalScore}/100 (${riskLevel} Risk). ` +
    `Primary factors: ${sizeReason.toLowerCase()}, ${speedReason.toLowerCase()}, ` +
    `${distanceReason.toLowerCase()}${asteroid.isHazardous ? ', plus PHA classification' : ''}.`;

  return {
    sizeScore: Math.round(sizeScore),
    speedScore: Math.round(speedScore),
    distanceScore: Math.round(distanceScore),
    hazardBonus,
    totalScore,
    riskLevel,
    explanation,
    factors: {
      size: { score: Math.round(sizeScore), reason: sizeReason, weight: 30 },
      speed: { score: Math.round(speedScore), reason: speedReason, weight: 25 },
      distance: { score: Math.round(distanceScore), reason: distanceReason, weight: 35 },
      hazardous: { score: hazardBonus, reason: hazardReason, weight: 10 }
    }
  };
}

/**
 * Get color scheme for risk level
 */
export function getRiskColors(riskLevel: string) {
  switch (riskLevel) {
    case 'Critical':
      return {
        bg: 'bg-red-100 dark:bg-red-500/15',
        text: 'text-red-700 dark:text-red-400',
        border: 'border-red-200 dark:border-red-500/30',
        progress: 'bg-red-500',
        icon: '🔴'
      };
    case 'High':
      return {
        bg: 'bg-orange-100 dark:bg-orange-500/15',
        text: 'text-orange-700 dark:text-orange-400',
        border: 'border-orange-200 dark:border-orange-500/30',
        progress: 'bg-orange-500',
        icon: '🟠'
      };
    case 'Medium':
      return {
        bg: 'bg-yellow-100 dark:bg-yellow-500/15',
        text: 'text-yellow-700 dark:text-yellow-400',
        border: 'border-yellow-200 dark:border-yellow-500/30',
        progress: 'bg-yellow-500',
        icon: '🟡'
      };
    default:
      return {
        bg: 'bg-green-100 dark:bg-green-500/15',
        text: 'text-green-700 dark:text-green-400',
        border: 'border-green-200 dark:border-green-500/30',
        progress: 'bg-green-500',
        icon: '🟢'
      };
  }
}