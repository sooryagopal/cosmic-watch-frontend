// Citizen Scientist Engine
// Manages public observations, notes, questions, and interpretations
// Persisted to localStorage for demo — production would use a real DB
// "Real science happens when everyone gets to participate."

export type ObservationType = 'note' | 'question' | 'interpretation';

export interface Observation {
  id: string;
  asteroidId: string;        // Which asteroid this is about (or 'general')
  asteroidName: string;
  type: ObservationType;
  content: string;
  author: string;
  avatar: string;            // Emoji avatar
  timestamp: number;
  likes: number;
  replies: Reply[];
  tags: string[];
  pinned: boolean;
}

export interface Reply {
  id: string;
  author: string;
  avatar: string;
  content: string;
  timestamp: number;
  isExpert: boolean;         // "Expert" responses (simulated AI/scientist replies)
}

export interface CitizenStats {
  totalObservations: number;
  totalNotes: number;
  totalQuestions: number;
  totalInterpretations: number;
  topContributors: { name: string; avatar: string; count: number }[];
  recentActivity: number;    // Observations in last 24h
}

const STORAGE_KEY = 'cosmic-watch-citizen-observations';
const MODE_KEY = 'cosmic-watch-citizen-mode';

// ── Avatars ──
const AVATARS = ['🧑‍🔬', '👩‍🚀', '🔭', '🌌', '🪐', '☄️', '🛸', '⭐', '🌠', '🔬', '🧑‍💻', '👨‍🔬', '🌍', '🚀', '💫'];

function randomAvatar(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash |= 0;
  }
  return AVATARS[Math.abs(hash) % AVATARS.length];
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// ── Seed observations (realistic citizen science contributions) ──

const SEED_OBSERVATIONS: Omit<Observation, 'id'>[] = [
  {
    asteroidId: 'general',
    asteroidName: 'General',
    type: 'note',
    content: 'I noticed the Apophis approach window overlaps with the Perseid meteor shower viewing period. Wonder if there will be any gravitational micro-effects on debris trails?',
    author: 'AstroNerd_42',
    avatar: '🔭',
    timestamp: Date.now() - 3600000 * 2,
    likes: 12,
    replies: [{
      id: 'r1',
      author: 'Dr. Sarah Chen',
      avatar: '👩‍🔬',
      content: 'Great observation! At Apophis\'s distance, gravitational effects on meteor streams would be negligible, but your instinct to look for interactions is exactly the kind of thinking we need in citizen science.',
      timestamp: Date.now() - 3600000,
      isExpert: true,
    }],
    tags: ['apophis', 'meteor-shower', 'gravitational'],
    pinned: false,
  },
  {
    asteroidId: 'general',
    asteroidName: '2024 NX7',
    type: 'question',
    content: 'How do scientists determine if an asteroid is "potentially hazardous" vs just a regular NEO? Is it purely distance-based or are there other factors?',
    author: 'CuriousSky',
    avatar: '🌌',
    timestamp: Date.now() - 7200000 * 3,
    likes: 24,
    replies: [{
      id: 'r2',
      author: 'JPL Outreach',
      avatar: '🚀',
      content: 'A PHA must meet two criteria: 1) Minimum Orbit Intersection Distance (MOID) ≤ 0.05 AU, and 2) Absolute magnitude H ≤ 22 (roughly ≥ 140m diameter). It\'s about both proximity AND size.',
      timestamp: Date.now() - 7200000 * 2,
      isExpert: true,
    }],
    tags: ['PHA', 'classification', 'education'],
    pinned: true,
  },
  {
    asteroidId: 'general',
    asteroidName: 'Apophis',
    type: 'interpretation',
    content: 'Looking at the velocity data for Apophis (30.7 km/s), I compared it to typical NEO speeds. This is on the higher end — suggesting a more eccentric orbit that intersects Earth\'s path at a steeper angle. The kinetic energy would be significantly higher than a slower object of the same mass.',
    author: 'OrbitWatcher',
    avatar: '⭐',
    timestamp: Date.now() - 3600000 * 8,
    likes: 31,
    replies: [{
      id: 'r3',
      author: 'Dr. Marco Rossi',
      avatar: '🧑‍🔬',
      content: 'Excellent analysis! You\'re correct — Apophis\'s relatively high encounter velocity is indeed due to its orbital inclination and eccentricity. KE scales with v², so this is a meaningful factor. Well spotted!',
      timestamp: Date.now() - 3600000 * 6,
      isExpert: true,
    }],
    tags: ['apophis', 'velocity', 'kinetic-energy', 'orbital-mechanics'],
    pinned: false,
  },
  {
    asteroidId: 'general',
    asteroidName: 'General',
    type: 'note',
    content: 'Just started tracking NEOs as a hobby! The risk scoring on this platform makes it so much easier to understand which objects actually matter vs. the thousands that pass harmlessly. Loving the weather forecast metaphor.',
    author: 'NewToSpace',
    avatar: '🌠',
    timestamp: Date.now() - 3600000 * 12,
    likes: 18,
    replies: [],
    tags: ['newcomer', 'feedback'],
    pinned: false,
  },
  {
    asteroidId: 'general',
    asteroidName: '2025 PH2',
    type: 'question',
    content: 'The miss distance for 2025 PH2 is listed as 0.048 AU. How many Earth-Moon distances is that? I\'m trying to build intuition for these numbers.',
    author: 'ScaleSeeker',
    avatar: '🪐',
    timestamp: Date.now() - 3600000 * 18,
    likes: 9,
    replies: [{
      id: 'r4',
      author: 'Cosmic Watch AI',
      avatar: '🤖',
      content: '0.048 AU ≈ 7.18 million km ≈ 18.7 lunar distances (LD). For reference, the Moon orbits at ~384,400 km. So this asteroid passes about 19× farther than the Moon — comfortably distant!',
      timestamp: Date.now() - 3600000 * 17,
      isExpert: true,
    }],
    tags: ['distance', 'scale', 'education'],
    pinned: false,
  },
  {
    asteroidId: 'general',
    asteroidName: 'General',
    type: 'interpretation',
    content: 'I cross-referenced the diameter estimates with albedo data from NEOWISE. The size uncertainties for smaller objects (<100m) can be 50-100%, which means the risk scores for objects like 2025 AB1 (68m) should be taken with a wider confidence interval than larger, better-characterized objects.',
    author: 'DataDiver',
    avatar: '🔬',
    timestamp: Date.now() - 3600000 * 24,
    likes: 42,
    replies: [{
      id: 'r5',
      author: 'Dr. Amy Wong',
      avatar: '👩‍🔬',
      content: 'This is exactly the kind of critical thinking that makes citizen science valuable! Size uncertainty from photometric estimates vs. thermal IR is a real issue. The X-Risk score could incorporate confidence intervals — great suggestion.',
      timestamp: Date.now() - 3600000 * 22,
      isExpert: true,
    }],
    tags: ['albedo', 'NEOWISE', 'uncertainty', 'data-quality'],
    pinned: true,
  },
];

// ── Core Functions ──

export function getObservations(): Observation[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {}
  // Initialize with seed data
  const seeded = SEED_OBSERVATIONS.map(obs => ({ ...obs, id: generateId() }));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
  return seeded;
}

export function addObservation(
  asteroidName: string,
  type: ObservationType,
  content: string,
  author: string,
  tags: string[] = [],
): Observation {
  const observations = getObservations();
  const newObs: Observation = {
    id: generateId(),
    asteroidId: asteroidName.toLowerCase().replace(/\s/g, '-'),
    asteroidName,
    type,
    content,
    author,
    avatar: randomAvatar(author),
    timestamp: Date.now(),
    likes: 0,
    replies: [],
    tags,
    pinned: false,
  };

  // Auto-generate an expert reply for questions (simulated)
  if (type === 'question') {
    setTimeout(() => {
      addExpertReply(newObs.id, generateAutoReply(content, asteroidName));
    }, 2000 + Math.random() * 3000);
  }

  observations.unshift(newObs);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(observations));
  return newObs;
}

export function likeObservation(id: string): void {
  const observations = getObservations();
  const obs = observations.find(o => o.id === id);
  if (obs) {
    obs.likes += 1;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(observations));
  }
}

export function addReply(observationId: string, content: string, author: string): void {
  const observations = getObservations();
  const obs = observations.find(o => o.id === observationId);
  if (obs) {
    obs.replies.push({
      id: generateId(),
      author,
      avatar: randomAvatar(author),
      content,
      timestamp: Date.now(),
      isExpert: false,
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(observations));
  }
}

function addExpertReply(observationId: string, content: string): void {
  const observations = getObservations();
  const obs = observations.find(o => o.id === observationId);
  if (obs) {
    const experts = [
      { name: 'Dr. Sarah Chen', avatar: '👩‍🔬' },
      { name: 'JPL Outreach', avatar: '🚀' },
      { name: 'Cosmic Watch AI', avatar: '🤖' },
      { name: 'Dr. Marco Rossi', avatar: '🧑‍🔬' },
    ];
    const expert = experts[Math.floor(Math.random() * experts.length)];
    obs.replies.push({
      id: generateId(),
      author: expert.name,
      avatar: expert.avatar,
      content,
      timestamp: Date.now(),
      isExpert: true,
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(observations));
  }
}

function generateAutoReply(question: string, asteroidName: string): string {
  const q = question.toLowerCase();
  if (q.includes('distance') || q.includes('far') || q.includes('close')) {
    return `Great question! Miss distances are measured from Earth\'s center. 1 AU = ~150 million km. Most NEOs pass at comfortable distances. For ${asteroidName}, the trajectory is well-characterized and poses no impact risk.`;
  }
  if (q.includes('size') || q.includes('diameter') || q.includes('big')) {
    return `Asteroid sizes are typically estimated using brightness (absolute magnitude) and assumed albedo. For well-studied objects, radar observations can give precise shapes. Objects over 140m are flagged for enhanced monitoring.`;
  }
  if (q.includes('speed') || q.includes('velocity') || q.includes('fast')) {
    return `NEO velocities relative to Earth typically range from 5-70 km/s, depending on their orbital characteristics. Faster encounters generally indicate more eccentric or inclined orbits relative to Earth\'s.`;
  }
  if (q.includes('danger') || q.includes('risk') || q.includes('impact') || q.includes('hit')) {
    return `Current planetary defense capabilities are stronger than ever. NASA\'s DART mission proved we can deflect asteroids. No known asteroid poses a significant impact threat for the next 100+ years. We watch so you don\'t have to worry!`;
  }
  return `That\'s an excellent question! The scientific community actively studies ${asteroidName} and objects like it. Citizen observations help validate data and raise important questions. Keep exploring — curiosity drives discovery!`;
}

export function getObservationsForAsteroid(asteroidName: string): Observation[] {
  return getObservations().filter(
    o => o.asteroidName.toLowerCase() === asteroidName.toLowerCase() || o.asteroidId === 'general'
  );
}

export function getStats(): CitizenStats {
  const all = getObservations();
  const now = Date.now();
  const day = 24 * 3600000;

  // Count by type
  const totalNotes = all.filter(o => o.type === 'note').length;
  const totalQuestions = all.filter(o => o.type === 'question').length;
  const totalInterpretations = all.filter(o => o.type === 'interpretation').length;

  // Top contributors
  const authorCounts: Record<string, { avatar: string; count: number }> = {};
  all.forEach(o => {
    if (!authorCounts[o.author]) authorCounts[o.author] = { avatar: o.avatar, count: 0 };
    authorCounts[o.author].count++;
  });
  const topContributors = Object.entries(authorCounts)
    .map(([name, data]) => ({ name, ...data }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    totalObservations: all.length,
    totalNotes,
    totalQuestions,
    totalInterpretations,
    topContributors,
    recentActivity: all.filter(o => now - o.timestamp < day).length,
  };
}

// ── Mode Toggle ──

export function getCitizenMode(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(MODE_KEY) === 'true';
}

export function setCitizenMode(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(MODE_KEY, String(enabled));
}
