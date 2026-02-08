// X-Risk Index™ Calculation and Asteroid Analysis Utilities

export interface AsteroidRiskScore {
  score: number; // 0-100
  level: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  factors: RiskFactor[];
  explanation: string;
}

export interface RiskFactor {
  name: string;
  value: number;
  weight: number;
  description: string;
}

export interface AsteroidPersonality {
  name: string;
  emoji: string;
  description: string;
  characteristics: string[];
}

/**
 * Calculate X-Risk Index™ - Explainable asteroid risk scoring
 * Factors: size, velocity, proximity to Earth, orbital path
 */
export function calculateXRiskIndex(asteroid: any): AsteroidRiskScore {
  const factors: RiskFactor[] = [];

  // Size factor (0-30 points)
  const diameterKm = (asteroid.estimated_diameter?.kilometers?.estimated_diameter_max || 0.5) / 10;
  const sizeFactor = Math.min(diameterKm * 3, 30);
  factors.push({
    name: 'Size',
    value: sizeFactor,
    weight: 0.3,
    description: `Diameter: ${(diameterKm * 10).toFixed(2)} km`,
  });

  // Velocity factor (0-25 points)
  const velocityKmS = asteroid.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || 0;
  const velocityFactor = Math.min((velocityKmS / 20) * 25, 25);
  factors.push({
    name: 'Velocity',
    value: velocityFactor,
    weight: 0.25,
    description: `Speed: ${velocityKmS.toFixed(2)} km/s`,
  });

  // Proximity factor (0-25 points)
  const distanceKm = asteroid.close_approach_data?.[0]?.miss_distance?.kilometers || 1000000;
  const proximityFactor = Math.max(25 - (distanceKm / 10000000) * 25, 0);
  factors.push({
    name: 'Proximity',
    value: proximityFactor,
    weight: 0.25,
    description: `Distance: ${(distanceKm / 1000).toFixed(0)} thousand km`,
  });

  // Hazard classification (0-20 points)
  const isPotentiallyHazardous = asteroid.is_potentially_hazardous_asteroid;
  const hazardFactor = isPotentiallyHazardous ? 20 : 0;
  factors.push({
    name: 'Classification',
    value: hazardFactor,
    weight: 0.2,
    description: isPotentiallyHazardous ? 'Potentially Hazardous' : 'Standard NEO',
  });

  // Calculate weighted score
  const totalScore = factors.reduce((sum, factor) => sum + factor.value * factor.weight, 0);
  const normalizedScore = Math.min(totalScore, 100);

  // Determine risk level
  let level: AsteroidRiskScore['level'];
  if (normalizedScore >= 75) level = 'CRITICAL';
  else if (normalizedScore >= 50) level = 'HIGH';
  else if (normalizedScore >= 25) level = 'MODERATE';
  else level = 'LOW';

  // Generate explanation
  const explanation = generateRiskExplanation(asteroid, factors, level);

  return {
    score: Math.round(normalizedScore),
    level,
    factors,
    explanation,
  };
}

/**
 * Generate human-readable risk explanation
 */
function generateRiskExplanation(asteroid: any, factors: RiskFactor[], level: string): string {
  const diameterKm = (asteroid.estimated_diameter?.kilometers?.estimated_diameter_max || 0.5) / 10;
  const velocityKmS = asteroid.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || 0;
  const distanceKm = asteroid.close_approach_data?.[0]?.miss_distance?.kilometers || 1000000;

  const explanations = {
    CRITICAL: `This near-Earth object presents significant risk factors. With a diameter of ${diameterKm.toFixed(1)}km traveling at ${velocityKmS.toFixed(1)}km/s, close proximity monitoring is essential.`,
    HIGH: `This asteroid exhibits elevated risk indicators. The combination of size, velocity, and orbital path warrant continued observation and study.`,
    MODERATE: `Standard monitoring recommended. This object shows some risk characteristics but current trajectory analysis suggests manageable impact probability.`,
    LOW: `This asteroid presents minimal risk. Tracking continues as part of routine NEO monitoring, but no immediate concerns.`,
  };

  return explanations[level as keyof typeof explanations] || explanations.LOW;
}

/**
 * Generate personality profile for asteroid
 */
export function generateAsteroidPersonality(asteroid: any): AsteroidPersonality {
  const diameterKm = (asteroid.estimated_diameter?.kilometers?.estimated_diameter_max || 0.5) / 10;
  const velocityKmS = asteroid.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || 0;
  const isPotentiallyHazardous = asteroid.is_potentially_hazardous_asteroid;

  // Speed-based personality
  let speedPersonality: AsteroidPersonality;
  if (velocityKmS > 25) {
    speedPersonality = {
      name: 'Speed Demon',
      emoji: '⚡',
      description: 'Moving at cosmic velocities',
      characteristics: ['Fast', 'Energetic', 'Unstoppable'],
    };
  } else if (velocityKmS > 15) {
    speedPersonality = {
      name: 'Swift Wanderer',
      emoji: '💨',
      description: 'Graceful and swift traveler',
      characteristics: ['Nimble', 'Active', 'Dynamic'],
    };
  } else {
    speedPersonality = {
      name: 'Silent Drifter',
      emoji: '🌙',
      description: 'Quietly moving through space',
      characteristics: ['Serene', 'Contemplative', 'Steady'],
    };
  }

  // Size-based modifier
  if (diameterKm > 5) {
    return {
      name: 'Titan ' + speedPersonality.name,
      emoji: '🪨',
      description: 'A massive cosmic body ' + speedPersonality.description.toLowerCase(),
      characteristics: [...speedPersonality.characteristics, 'Massive', 'Powerful'],
    };
  } else if (diameterKm > 1) {
    return {
      name: speedPersonality.name,
      emoji: speedPersonality.emoji,
      description: speedPersonality.description,
      characteristics: speedPersonality.characteristics,
    };
  } else {
    return {
      name: 'Micro ' + speedPersonality.name,
      emoji: '✨',
      description: 'A diminutive but spirited ' + speedPersonality.description.toLowerCase(),
      characteristics: [...speedPersonality.characteristics, 'Small', 'Agile'],
    };
  }
}

/**
 * Generate AI-powered asteroid summary
 * (In production, this would call an actual AI API like Claude or GPT-4)
 */
export function generateAsteroidSummary(asteroid: any): string {
  const name = asteroid.name || 'Unknown Asteroid';
  const diameterKm = (asteroid.estimated_diameter?.kilometers?.estimated_diameter_max || 0.5) / 10;
  const diameterMiles = (asteroid.estimated_diameter?.miles?.estimated_diameter_max || 0.3) / 0.621371;
  const velocityKmS = asteroid.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || 0;
  const distanceKm = asteroid.close_approach_data?.[0]?.miss_distance?.kilometers || 1000000;
  const closeApproachDate = asteroid.close_approach_data?.[0]?.close_approach_date || 'Unknown';
  const personality = generateAsteroidPersonality(asteroid);

  return `**${personality.emoji} ${name}**

${personality.name} is an intriguing near-Earth object currently being monitored by astronomers worldwide. This celestial wanderer measures approximately ${diameterKm.toFixed(1)} kilometers (${diameterMiles.toFixed(1)} miles) in diameter.

**Orbital Characteristics:**
Currently traveling at an impressive ${velocityKmS.toFixed(1)} kilometers per second, ${name} follows a well-studied orbital path. Its next notable approach to Earth is scheduled for ${closeApproachDate}, when it will pass at a distance of approximately ${(distanceKm / 1000).toFixed(0)} thousand kilometers.

**Scientific Interest:**
${personality.description}. This object represents an important data point in our understanding of near-Earth object populations and planetary defense strategies.

**Monitoring Status:**
Continuous observation is maintained to refine orbital predictions and gather spectroscopic data for composition analysis.`;
}

/**
 * Calculate orbital simulation parameters
 */
export function calculateOrbitalParameters(asteroid: any) {
  const diameterKm = (asteroid.estimated_diameter?.kilometers?.estimated_diameter_max || 0.5) / 10;
  const velocityKmS = asteroid.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || 0;
  const distanceKm = asteroid.close_approach_data?.[0]?.miss_distance?.kilometers || 1000000;

  return {
    size: Math.max(0.5, Math.min(diameterKm, 50)), // Clamp for visualization
    velocity: velocityKmS,
    distance: distanceKm,
    // Derived values for 3D visualization
    scale: Math.log(diameterKm + 1) * 2,
    speed: Math.min(velocityKmS / 100, 1),
    orbitRadius: Math.log(distanceKm) / Math.log(10), // Logarithmic scale for visualization
  };
}

/**
 * Generate what-if impact scenario
 */
export function generateImpactScenario(asteroid: any, energyMultiplier: number = 1) {
  const diameterKm = (asteroid.estimated_diameter?.kilometers?.estimated_diameter_max || 0.5) / 10;
  
  // Simplified impact energy estimation (E = 0.5 * m * v^2)
  // Mass estimated from volume (assuming density ~2500 kg/m³)
  const radiusM = (diameterKm * 1000) / 2;
  const volumeM3 = (4 / 3) * Math.PI * Math.pow(radiusM, 3);
  const massDensityKg = volumeM3 * 2500;
  const velocityMs = (asteroid.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || 0) * 1000;
  const energyJoules = 0.5 * massDensityKg * Math.pow(velocityMs, 2) * energyMultiplier;
  const energyMegatons = energyJoules / (4.184e15);

  let scenario = '';
  if (energyMegatons < 1) {
    scenario = `A small impact with energy equivalent to ${energyMegatons.toFixed(2)} megatons. Local effects only, similar to a large explosion.`;
  } else if (energyMegatons < 10) {
    scenario = `A moderate impact with energy equivalent to ${energyMegatons.toFixed(1)} megatons. Regional devastation likely within 100+ km radius.`;
  } else if (energyMegatons < 100) {
    scenario = `A significant impact with energy equivalent to ${energyMegatons.toFixed(1)} megatons. Continental-scale effects with global climate implications.`;
  } else {
    scenario = `A catastrophic impact with energy equivalent to ${energyMegatons.toFixed(1)} megatons. Civilization-altering global consequences.`;
  }

  return {
    energyMegatons,
    scenario,
  };
}
