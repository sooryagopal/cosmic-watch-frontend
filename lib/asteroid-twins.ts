// Asteroid Twin Comparison Engine
// Matches current NEOs against a curated database of real historical asteroids
// "Context through comparison — every asteroid has a historical twin."

export interface HistoricalAsteroid {
  name: string;
  year: number;
  diameterKm: number;        // Estimated diameter in km
  velocityKmS: number;       // Relative velocity km/s
  missDistanceKm: number;    // Closest approach distance in km
  wasHazardous: boolean;
  outcome: 'safe-pass' | 'airburst' | 'impact' | 'deflected';
  summary: string;           // What happened
  funFact: string;           // Memorable detail
  emoji: string;
}

// Real and realistic historical asteroids for comparison
export const HISTORICAL_ASTEROIDS: HistoricalAsteroid[] = [
  {
    name: '2023 BU',
    year: 2023,
    diameterKm: 0.0055,
    velocityKmS: 9.3,
    missDistanceKm: 3600,
    wasHazardous: false,
    outcome: 'safe-pass',
    summary: 'Passed closer than geostationary satellites — one of the closest non-impacting approaches ever recorded.',
    funFact: 'Flew closer to Earth than many TV satellites!',
    emoji: '📡',
  },
  {
    name: '2020 QG',
    year: 2020,
    diameterKm: 0.006,
    velocityKmS: 12.3,
    missDistanceKm: 2950,
    wasHazardous: false,
    outcome: 'safe-pass',
    summary: 'Set the record for closest known non-impacting asteroid flyby at just 2,950 km above the Indian Ocean.',
    funFact: 'Wasn\'t detected until 6 hours AFTER it passed!',
    emoji: '👻',
  },
  {
    name: 'Apophis',
    year: 2029,
    diameterKm: 0.37,
    velocityKmS: 30.7,
    missDistanceKm: 31000,
    wasHazardous: true,
    outcome: 'safe-pass',
    summary: 'Will pass within the ring of geostationary satellites in 2029. Initially feared as a potential impactor, later ruled safe.',
    funFact: 'Named after the Egyptian god of chaos — fitting for the panic it caused!',
    emoji: '🐍',
  },
  {
    name: 'Chelyabinsk meteor',
    year: 2013,
    diameterKm: 0.02,
    velocityKmS: 19.2,
    missDistanceKm: 0,
    wasHazardous: true,
    outcome: 'airburst',
    summary: 'Exploded over Chelyabinsk, Russia with the force of 500 kilotons. Injured ~1,500 people, mostly from shattered windows.',
    funFact: 'Was so bright it caused sunburns and was captured on hundreds of dashcams.',
    emoji: '💥',
  },
  {
    name: '2008 TC3',
    year: 2008,
    diameterKm: 0.004,
    velocityKmS: 12.8,
    missDistanceKm: 0,
    wasHazardous: false,
    outcome: 'airburst',
    summary: 'First asteroid predicted to impact Earth BEFORE it happened. Disintegrated over Sudan\'s Nubian Desert.',
    funFact: 'Scientists recovered over 600 fragments — a treasure trove for researchers!',
    emoji: '🔬',
  },
  {
    name: '2019 OK',
    year: 2019,
    diameterKm: 0.13,
    velocityKmS: 24.5,
    missDistanceKm: 72400,
    wasHazardous: true,
    outcome: 'safe-pass',
    summary: 'A "city-killer" asteroid that snuck past astronomers, detected only hours before closest approach.',
    funFact: 'Caught astronomers completely off-guard — a wake-up call for planetary defense!',
    emoji: '😱',
  },
  {
    name: 'Florence (3122)',
    year: 2017,
    diameterKm: 4.9,
    velocityKmS: 13.5,
    missDistanceKm: 7000000,
    wasHazardous: true,
    outcome: 'safe-pass',
    summary: 'Largest asteroid to pass this close to Earth since NASA began tracking. Had two tiny moons orbiting it!',
    funFact: 'Named after Florence Nightingale — this asteroid brought its own entourage of mini-moons.',
    emoji: '🌑',
  },
  {
    name: 'Toutatis (4179)',
    year: 2012,
    diameterKm: 4.5,
    velocityKmS: 10.6,
    missDistanceKm: 6900000,
    wasHazardous: true,
    outcome: 'safe-pass',
    summary: 'A tumbling peanut-shaped asteroid that makes regular close approaches. China\'s Chang\'e 2 flew past it!',
    funFact: 'Tumbles chaotically instead of spinning smoothly — the cosmic klutz of asteroids.',
    emoji: '🥜',
  },
  {
    name: 'Bennu (101955)',
    year: 2020,
    diameterKm: 0.49,
    velocityKmS: 6.3,
    missDistanceKm: 4200000,
    wasHazardous: true,
    outcome: 'safe-pass',
    summary: 'Target of NASA\'s OSIRIS-REx mission which collected and returned samples to Earth in 2023. Tiny impact chance in 2182.',
    funFact: 'We have pieces of this asteroid in a lab on Earth right now!',
    emoji: '🧪',
  },
  {
    name: 'Didymos',
    year: 2022,
    diameterKm: 0.78,
    velocityKmS: 6.1,
    missDistanceKm: 10900000,
    wasHazardous: true,
    outcome: 'deflected',
    summary: 'Target of NASA\'s DART mission — humanity\'s first planetary defense test. Its moon Dimorphos was deliberately impacted.',
    funFact: 'We literally punched an asteroid\'s moon to change its orbit. And it worked!',
    emoji: '🎯',
  },
  {
    name: '2004 FH',
    year: 2004,
    diameterKm: 0.03,
    velocityKmS: 8.0,
    missDistanceKm: 43000,
    wasHazardous: false,
    outcome: 'safe-pass',
    summary: 'At the time, the closest observed approach of an asteroid. Passed within the Moon\'s orbit easily.',
    funFact: 'You could\'ve seen it with binoculars as a moving star!',
    emoji: '🔭',
  },
  {
    name: 'Tunguska object',
    year: 1908,
    diameterKm: 0.065,
    velocityKmS: 15.0,
    missDistanceKm: 0,
    wasHazardous: true,
    outcome: 'airburst',
    summary: 'Exploded over Siberia, flattening 2,000 km² of forest — ~80 million trees. Largest impact event in recorded history.',
    funFact: 'The blast was 1,000x more powerful than Hiroshima, but no crater was ever found.',
    emoji: '🌲',
  },
  {
    name: '2012 DA14',
    year: 2013,
    diameterKm: 0.045,
    velocityKmS: 7.8,
    missDistanceKm: 27700,
    wasHazardous: false,
    outcome: 'safe-pass',
    summary: 'Passed inside the ring of geostationary satellites. Its flyby happened the SAME DAY as the Chelyabinsk meteor — pure coincidence.',
    funFact: 'Two completely unrelated asteroid events on the same day — the universe has a sense of humor.',
    emoji: '🎭',
  },
  {
    name: 'Eros (433)',
    year: 2012,
    diameterKm: 16.8,
    velocityKmS: 5.8,
    missDistanceKm: 26700000,
    wasHazardous: true,
    outcome: 'safe-pass',
    summary: 'One of the largest near-Earth asteroids. NASA\'s NEAR Shoemaker probe orbited and landed on it in 2001.',
    funFact: 'Shaped like a giant potato and contains more gold than ever mined on Earth!',
    emoji: '🥔',
  },
  {
    name: '2014 JO25',
    year: 2017,
    diameterKm: 1.3,
    velocityKmS: 33.0,
    missDistanceKm: 1800000,
    wasHazardous: true,
    outcome: 'safe-pass',
    summary: 'A peanut-shaped asteroid that made its closest approach in 400 years. Won\'t come this close again for another 500 years.',
    funFact: 'Its surface is twice as reflective as the Moon — a cosmic disco ball!',
    emoji: '🪩',
  },
  {
    name: '2017 AG13',
    year: 2017,
    diameterKm: 0.035,
    velocityKmS: 16.0,
    missDistanceKm: 192000,
    wasHazardous: false,
    outcome: 'safe-pass',
    summary: 'Discovered only two days before its closest approach. About the size of a 10-story building.',
    funFact: 'Discovered on a Saturday, flew by on Monday — talk about short notice!',
    emoji: '📅',
  },
];

// ── Twin Matching Engine ──

export interface TwinMatch {
  historical: HistoricalAsteroid;
  similarity: number;          // 0-100
  sizeMatch: number;           // 0-100
  speedMatch: number;          // 0-100
  distanceMatch: number;       // 0-100
  comparison: string;          // "This asteroid is similar to..."
  verdict: string;             // Safety verdict based on historical outcome
  differences: string[];       // Key differences highlighted
}

/**
 * Find the best historical "twin" for a given asteroid.
 * Uses weighted similarity across size, velocity, and miss distance.
 */
export function findAsteroidTwin(asteroid: any): TwinMatch {
  const diameterKm = (asteroid.estimated_diameter?.kilometers?.estimated_diameter_max || 0.5) / 10;
  const velocityKmS = asteroid.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || 0;
  const missDistanceKm = parseFloat(asteroid.close_approach_data?.[0]?.miss_distance?.kilometers || '1000000');
  const name = asteroid.name || 'This asteroid';

  let bestMatch: TwinMatch | null = null;
  let bestScore = -1;

  for (const hist of HISTORICAL_ASTEROIDS) {
    // Log-space comparison for size (orders of magnitude matter more than raw difference)
    const sizeRatio = Math.log10(Math.max(diameterKm, 0.001)) - Math.log10(Math.max(hist.diameterKm, 0.001));
    const sizeMatch = Math.max(0, 100 - Math.abs(sizeRatio) * 40);

    // Linear comparison for velocity (km/s)
    const speedDiff = Math.abs(velocityKmS - hist.velocityKmS);
    const speedMatch = Math.max(0, 100 - (speedDiff / 10) * 20);

    // Log-space comparison for distance
    const distRatio = Math.log10(Math.max(missDistanceKm, 1)) - Math.log10(Math.max(hist.missDistanceKm, 1));
    const distanceMatch = Math.max(0, 100 - Math.abs(distRatio) * 15);

    // Weighted overall similarity
    const similarity = Math.round(sizeMatch * 0.4 + speedMatch * 0.35 + distanceMatch * 0.25);

    if (similarity > bestScore) {
      bestScore = similarity;

      // Generate comparison text
      const comparison = generateComparison(name, hist, similarity);
      const verdict = generateVerdict(hist, diameterKm, velocityKmS, missDistanceKm);
      const differences = generateDifferences(diameterKm, velocityKmS, missDistanceKm, hist);

      bestMatch = {
        historical: hist,
        similarity,
        sizeMatch: Math.round(sizeMatch),
        speedMatch: Math.round(speedMatch),
        distanceMatch: Math.round(distanceMatch),
        comparison,
        verdict,
        differences,
      };
    }
  }

  // Fallback (should never hit)
  return bestMatch!;
}

/**
 * Find the top N historical twins
 */
export function findTopTwins(asteroid: any, count: number = 3): TwinMatch[] {
  const diameterKm = (asteroid.estimated_diameter?.kilometers?.estimated_diameter_max || 0.5) / 10;
  const velocityKmS = asteroid.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || 0;
  const missDistanceKm = parseFloat(asteroid.close_approach_data?.[0]?.miss_distance?.kilometers || '1000000');
  const name = asteroid.name || 'This asteroid';

  const matches: TwinMatch[] = HISTORICAL_ASTEROIDS.map(hist => {
    const sizeRatio = Math.log10(Math.max(diameterKm, 0.001)) - Math.log10(Math.max(hist.diameterKm, 0.001));
    const sizeMatch = Math.max(0, 100 - Math.abs(sizeRatio) * 40);

    const speedDiff = Math.abs(velocityKmS - hist.velocityKmS);
    const speedMatch = Math.max(0, 100 - (speedDiff / 10) * 20);

    const distRatio = Math.log10(Math.max(missDistanceKm, 1)) - Math.log10(Math.max(hist.missDistanceKm, 1));
    const distanceMatch = Math.max(0, 100 - Math.abs(distRatio) * 15);

    const similarity = Math.round(sizeMatch * 0.4 + speedMatch * 0.35 + distanceMatch * 0.25);

    return {
      historical: hist,
      similarity,
      sizeMatch: Math.round(sizeMatch),
      speedMatch: Math.round(speedMatch),
      distanceMatch: Math.round(distanceMatch),
      comparison: generateComparison(name, hist, similarity),
      verdict: generateVerdict(hist, diameterKm, velocityKmS, missDistanceKm),
      differences: generateDifferences(diameterKm, velocityKmS, missDistanceKm, hist),
    };
  });

  return matches.sort((a, b) => b.similarity - a.similarity).slice(0, count);
}

// ── Text Generators ──

function generateComparison(currentName: string, hist: HistoricalAsteroid, similarity: number): string {
  const outcomeText: Record<string, string> = {
    'safe-pass': 'passed Earth safely',
    'airburst': 'entered Earth\'s atmosphere',
    'impact': 'impacted Earth\'s surface',
    'deflected': 'was deliberately deflected by humanity',
  };

  const matchQuality = similarity >= 80 ? 'remarkably similar' :
    similarity >= 60 ? 'similar' :
    similarity >= 40 ? 'somewhat similar' : 'loosely comparable';

  return `${currentName} is ${matchQuality} to ${hist.emoji} ${hist.name} (${hist.year}), which ${outcomeText[hist.outcome]}.`;
}

function generateVerdict(hist: HistoricalAsteroid, diamKm: number, velKms: number, distKm: number): string {
  if (hist.outcome === 'safe-pass') {
    if (distKm > hist.missDistanceKm) {
      return `✅ Good news — this object is passing even farther than ${hist.name} did. Historical twin passed safely.`;
    }
    return `✅ Historical twin ${hist.name} passed safely at a similar profile. Monitoring continues as standard protocol.`;
  }
  if (hist.outcome === 'deflected') {
    return `🛡️ Historical twin was the target of NASA's DART deflection mission — proof that we can protect Earth if needed.`;
  }
  if (hist.outcome === 'airburst') {
    if (distKm > 100000) {
      return `⚠️ Historical twin entered the atmosphere, but this object's trajectory keeps it well away from Earth.`;
    }
    return `⚠️ Historical twin entered Earth's atmosphere. Close monitoring of this object's trajectory is essential.`;
  }
  return `📊 Comparison is for reference — each asteroid's unique orbit determines actual risk.`;
}

function generateDifferences(diamKm: number, velKms: number, distKm: number, hist: HistoricalAsteroid): string[] {
  const diffs: string[] = [];

  const sizeRatio = diamKm / Math.max(hist.diameterKm, 0.001);
  if (sizeRatio > 2) diffs.push(`${sizeRatio.toFixed(1)}× larger than its twin`);
  else if (sizeRatio < 0.5) diffs.push(`${(1 / sizeRatio).toFixed(1)}× smaller than its twin`);
  else diffs.push('Very similar size');

  const speedDiff = velKms - hist.velocityKmS;
  if (Math.abs(speedDiff) > 5) {
    diffs.push(`${Math.abs(speedDiff).toFixed(1)} km/s ${speedDiff > 0 ? 'faster' : 'slower'}`);
  } else {
    diffs.push('Comparable velocity');
  }

  if (hist.missDistanceKm > 0) {
    const distRatio = distKm / hist.missDistanceKm;
    if (distRatio > 3) diffs.push(`Passing ${(distRatio).toFixed(0)}× farther away`);
    else if (distRatio < 0.33) diffs.push(`Passing ${(1 / distRatio).toFixed(0)}× closer`);
    else diffs.push('Similar miss distance');
  } else {
    diffs.push('Twin impacted — this one is in safe trajectory');
  }

  return diffs;
}
