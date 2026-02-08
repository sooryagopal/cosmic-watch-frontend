/**
 * AI-powered asteroid summary generator
 * Converts technical data into human-readable, story-like explanations
 */

export interface AsteroidData {
  name: string;
  diameter: number;      // meters
  velocity: number;      // km/s
  missDistance: number;  // AU
  closeApproach: string; // date
  riskLevel?: 'High' | 'Medium' | 'Low';
}

/**
 * Size comparison database
 */
const sizeComparisons = [
  { min: 0, max: 50, items: ["tennis court", "basketball court", "large house", "city bus"] },
  { min: 50, max: 100, items: ["football field", "city block", "large office building"] },
  { min: 100, max: 200, items: ["cricket stadium", "small airport", "shopping mall"] },
  { min: 200, max: 500, items: ["large stadium", "cruise ship", "city park"] },
  { min: 500, max: 1000, items: ["massive skyscraper", "large university campus", "small town center"] },
  { min: 1000, max: 2000, items: ["entire downtown district", "major airport", "large metropolitan area"] },
  { min: 2000, max: 5000, items: ["major city", "Manhattan island", "large metropolitan region"] },
  { min: 5000, max: Infinity, items: ["massive city", "entire state", "small country"] }
];

/**
 * Velocity context generator
 */
function getVelocityContext(velocity: number): string {
  if (velocity > 40) return "blazing through space at hypersonic speeds";
  if (velocity > 30) return "racing through the cosmos at incredible velocity";
  if (velocity > 25) return "speeding through space faster than any human-made object";
  if (velocity > 20) return "traveling at breathtaking speeds";
  if (velocity > 15) return "moving at impressive speeds";
  if (velocity > 10) return "cruising at moderate velocity";
  return "moving at a relatively leisurely pace";
}

/**
 * Distance context generator
 */
function getDistanceContext(missDistance: number): string {
  const earthMoonDistance = 0.00257; // AU
  const geoSatDistance = 0.000239; // AU (35,786 km)
  
  if (missDistance < geoSatDistance * 0.5) {
    return "closer than most weather satellites";
  } else if (missDistance < geoSatDistance) {
    return "within the orbit of geostationary satellites";
  } else if (missDistance < earthMoonDistance * 0.1) {
    return "much closer than the Moon";
  } else if (missDistance < earthMoonDistance * 0.5) {
    return "roughly half the distance to the Moon";
  } else if (missDistance < earthMoonDistance) {
    return "closer than the Moon";
  } else if (missDistance < earthMoonDistance * 2) {
    return "about twice the Moon's distance";
  } else if (missDistance < earthMoonDistance * 5) {
    return "several times farther than the Moon";
  } else if (missDistance < earthMoonDistance * 10) {
    return "at a very safe distance";
  } else {
    return "at an extremely safe distance";
  }
}

/**
 * Risk-based story tone generator
 */
function getStoryTone(riskLevel?: string): { 
  opener: string[], 
  connector: string[], 
  closer: string[] 
} {
  switch (riskLevel) {
    case 'High':
      return {
        opener: [
          "This cosmic visitor demands our attention —",
          "A significant space rock approaches —",
          "This asteroid has caught scientists' eyes —",
          "Mission Control is tracking this object closely —"
        ],
        connector: [
          "and will make a notably close pass",
          "as it sweeps past Earth",
          "during its upcoming flyby", 
          "on its trajectory past our planet"
        ],
        closer: [
          "Continuous monitoring ensures we track every detail of this encounter.",
          "Space agencies worldwide are watching this approach carefully.",
          "This close pass provides valuable scientific observation opportunities.",
          "Our planetary defense systems keep a watchful eye on this visitor."
        ]
      };
    case 'Medium':
      return {
        opener: [
          "This interesting space rock",
          "An intriguing asteroid",
          "This celestial wanderer", 
          "A noteworthy space visitor"
        ],
        connector: [
          "will pass by Earth",
          "continues its journey past our planet",
          "makes its way safely past Earth",
          "travels through our neighborhood"
        ],
        closer: [
          "It's a perfect example of the cosmic traffic that regularly passes our way.",
          "This flyby offers astronomers a great chance to study its composition.",
          "Such encounters help us understand our solar system's dynamics.",
          "It's one of many space rocks that gracefully dance around the Sun."
        ]
      };
    default:
      return {
        opener: [
          "This peaceful space rock",
          "A distant cosmic traveler",
          "This gentle giant of space",
          "A harmless asteroid"
        ],
        connector: [
          "will glide safely past Earth",
          "continues its serene journey",
          "maintains a comfortable distance",
          "keeps well clear of our planet"
        ],
        closer: [
          "It's a beautiful reminder of the cosmic dance happening above us.",
          "This distant encounter poses absolutely no threat to Earth.",
          "Such far-off visitors are common and completely safe.",
          "It represents the peaceful majority of space objects around us."
        ]
      };
  }
}

/**
 * Get random item from array
 */
function randomChoice<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

/**
 * Get size comparison for diameter
 */
function getSizeComparison(diameter: number): string {
  const category = sizeComparisons.find(cat => diameter >= cat.min && diameter < cat.max);
  return category ? randomChoice(category.items) : "massive structure";
}

/**
 * Calculate days until approach
 */
function getDaysUntil(approachDate: string): number {
  const today = new Date();
  const approach = new Date(approachDate);
  const diffTime = approach.getTime() - today.getTime();
  return Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
}

/**
 * Generate AI-style human readable summary
 */
export function generateAsteroidSummary(asteroid: AsteroidData): string {
  const sizeComparison = getSizeComparison(asteroid.diameter);
  const velocityContext = getVelocityContext(asteroid.velocity);
  const distanceContext = getDistanceContext(asteroid.missDistance);
  const daysUntil = getDaysUntil(asteroid.closeApproach);
  const storyTone = getStoryTone(asteroid.riskLevel);

  // Build the story
  const opener = randomChoice(storyTone.opener);
  const connector = randomChoice(storyTone.connector);
  const closer = randomChoice(storyTone.closer);

  // Construct size phrase
  const sizePhrase = `roughly the size of ${sizeComparison.startsWith('a') ? '' : 'a '}${sizeComparison}`;
  
  // Construct timing phrase
  const timingPhrase = daysUntil <= 0 ? "today" : 
                      daysUntil === 1 ? "tomorrow" :
                      daysUntil <= 7 ? `in ${daysUntil} days` :
                      daysUntil <= 30 ? `in ${Math.round(daysUntil / 7)} weeks` :
                      `in ${Math.round(daysUntil / 30)} months`;

  // Create the main story
  const mainStory = `${opener} ${asteroid.name} is ${sizePhrase}, ${velocityContext}, and will ${connector} ${timingPhrase} at ${distanceContext}.`;
  
  // Add context sentence
  const fullStory = `${mainStory} ${closer}`;

  return fullStory;
}

/**
 * Generate a shorter, tweet-style summary
 */
export function generateShortSummary(asteroid: AsteroidData): string {
  const sizeComparison = getSizeComparison(asteroid.diameter);
  const distanceContext = getDistanceContext(asteroid.missDistance);
  const daysUntil = getDaysUntil(asteroid.closeApproach);
  
  const timingPhrase = daysUntil <= 0 ? "today" : 
                      daysUntil === 1 ? "tomorrow" :
                      daysUntil <= 7 ? `in ${daysUntil} days` :
                      `soon`;

  const safetyNote = asteroid.riskLevel === 'High' ? "under close observation" :
                    asteroid.riskLevel === 'Medium' ? "safely monitored" :
                    "poses no threat";

  return `${asteroid.name}: ${sizeComparison}-sized asteroid passes ${timingPhrase} at ${distanceContext} — ${safetyNote}.`;
}

/**
 * Generate impact scenario (for educational purposes)
 */
export function generateImpactScenario(asteroid: AsteroidData): string {
  if (asteroid.diameter < 50) {
    return "If this small asteroid entered our atmosphere, it would likely burn up completely as a brilliant fireball, creating a spectacular light show but no ground damage.";
  } else if (asteroid.diameter < 100) {
    return "If this asteroid were to impact Earth, it would create a crater about 10 times its size and cause significant local damage, similar to a large bomb explosion.";
  } else if (asteroid.diameter < 500) {
    return "An impact from this asteroid would release energy equivalent to a large nuclear weapon, devastating an area of several square kilometers and potentially affecting regional weather.";
  } else if (asteroid.diameter < 1000) {
    return "This asteroid could cause massive regional destruction, creating a crater several kilometers wide and affecting climate patterns across continents for months.";
  } else {
    return "An impact from this massive asteroid would be catastrophic on a global scale, potentially causing worldwide climate disruption and threatening civilization itself.";
  }
}