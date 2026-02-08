// Asteroid Personality System - Fun & Memorable Classification
// Zero heavy logic - just pure engagement!

export interface AsteroidPersonality {
  type: string;
  emoji: string;
  title: string;
  description: string;
  traits: string[];
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
  color: string;
  bgGradient: string;
}

export const getAsteroidPersonality = (asteroid: any): AsteroidPersonality => {
  const closeApproach = asteroid.close_approach_data?.[0];
  const velocity = parseFloat(closeApproach?.relative_velocity?.kilometers_per_second || 0);
  const distance = parseFloat(closeApproach?.miss_distance?.kilometers || 0);
  const diameter = asteroid.estimated_diameter?.meters?.estimated_diameter_max || 0;
  const isPotentiallyHazardous = asteroid.is_potentially_hazardous_asteroid;
  
  // Fun personality classifications based on characteristics
  
  // Speed-based personalities
  if (velocity >= 25) {
    return {
      type: 'speed_demon',
      emoji: '🏎️',
      title: 'Speed Demon',
      description: 'This cosmic speedster is racing through space at breakneck velocity!',
      traits: ['Lightning Fast', 'Adrenaline Rush', 'Need for Speed', 'Zoom Zoom'],
      rarity: 'uncommon',
      color: 'text-red-500',
      bgGradient: 'from-red-500/20 to-orange-500/20'
    };
  }
  
  if (velocity >= 15 && velocity < 25) {
    return {
      type: 'highway_cruiser',
      emoji: '🚗',
      title: 'Highway Cruiser',
      description: 'Cruising through the cosmic highway at a steady pace.',
      traits: ['Steady Pace', 'Reliable', 'Road Trip Vibes', 'Smooth Operator'],
      rarity: 'common',
      color: 'text-blue-500',
      bgGradient: 'from-blue-500/20 to-cyan-500/20'
    };
  }
  
  // Distance-based personalities
  if (distance <= 1000000) { // Very close (< 1M km)
    return {
      type: 'close_call_champion',
      emoji: '😱',
      title: 'Close-Call Champion',
      description: 'Whoa! This thrill-seeker loves to get up close and personal with Earth!',
      traits: ['Heart Stopper', 'Edge Walker', 'Daredevil', 'Too Close for Comfort'],
      rarity: 'rare',
      color: 'text-red-600',
      bgGradient: 'from-red-600/20 to-pink-500/20'
    };
  }
  
  if (distance <= 5000000 && velocity < 10) { // Close but slow
    return {
      type: 'silent_drifter',
      emoji: '🌙',
      title: 'Silent Drifter',
      description: 'Quietly floating by, this mysterious wanderer prefers the scenic route.',
      traits: ['Mysterious', 'Zen Master', 'Slow & Steady', 'Deep Thinker'],
      rarity: 'uncommon',
      color: 'text-purple-500',
      bgGradient: 'from-purple-500/20 to-indigo-500/20'
    };
  }
  
  // Size-based personalities
  if (diameter >= 1000) {
    return {
      type: 'cosmic_giant',
      emoji: '🏔️',
      title: 'Cosmic Giant',
      description: 'A massive mountain floating through space - absolutely awe-inspiring!',
      traits: ['Imposing', 'Majestic', 'Ancient Wisdom', 'Size Matters'],
      rarity: 'rare',
      color: 'text-gray-600',
      bgGradient: 'from-gray-600/20 to-slate-500/20'
    };
  }
  
  if (diameter >= 500 && diameter < 1000) {
    return {
      type: 'space_boulder',
      emoji: '🪨',
      title: 'Space Boulder',
      description: 'A solid, dependable chunk of cosmic real estate.',
      traits: ['Rock Solid', 'Dependable', 'Built to Last', 'Heavy Hitter'],
      rarity: 'common',
      color: 'text-amber-600',
      bgGradient: 'from-amber-600/20 to-yellow-500/20'
    };
  }
  
  if (diameter < 100) {
    return {
      type: 'cosmic_pebble',
      emoji: '🔹',
      title: 'Cosmic Pebble',
      description: 'Small but mighty! This little gem packs personality into a tiny package.',
      traits: ['Tiny but Tough', 'Diamond in Rough', 'Pocket Rocket', 'Small Wonder'],
      rarity: 'common',
      color: 'text-emerald-500',
      bgGradient: 'from-emerald-500/20 to-teal-500/20'
    };
  }
  
  // Hazardous personalities
  if (isPotentiallyHazardous && velocity >= 20) {
    return {
      type: 'rebel_outlaw',
      emoji: '🤠',
      title: 'Rebel Outlaw',
      description: 'This space cowboy plays by its own rules - fast, dangerous, and unpredictable!',
      traits: ['Rule Breaker', 'Wild Card', 'Danger Zone', 'Wanted Dead or Alive'],
      rarity: 'legendary',
      color: 'text-red-700',
      bgGradient: 'from-red-700/20 to-orange-600/20'
    };
  }
  
  if (isPotentiallyHazardous) {
    return {
      type: 'space_troublemaker',
      emoji: '😈',
      title: 'Space Troublemaker',
      description: 'This mischievous asteroid has been flagged for causing potential cosmic chaos!',
      traits: ['Mischievous', 'Attention Seeker', 'Drama Queen', 'Trouble Magnet'],
      rarity: 'rare',
      color: 'text-orange-600',
      bgGradient: 'from-orange-600/20 to-red-500/20'
    };
  }
  
  // High velocity but distant
  if (velocity >= 20 && distance >= 10000000) {
    return {
      type: 'cosmic_sprinter',
      emoji: '🏃‍♂️',
      title: 'Cosmic Sprinter',
      description: 'Running a marathon across the galaxy - fast and focused on the finish line!',
      traits: ['Marathon Runner', 'Goal Oriented', 'Long Distance', 'Endurance Beast'],
      rarity: 'uncommon',
      color: 'text-green-600',
      bgGradient: 'from-green-600/20 to-lime-500/20'
    };
  }
  
  // Very distant
  if (distance >= 50000000) {
    return {
      type: 'distant_observer',
      emoji: '🔭',
      title: 'Distant Observer',
      description: 'Keeping a respectful distance, this asteroid prefers to watch from afar.',
      traits: ['Respectful', 'Observer', 'Personal Space', 'Socially Distant'],
      rarity: 'common',
      color: 'text-indigo-500',
      bgGradient: 'from-indigo-500/20 to-blue-500/20'
    };
  }
  
  // Medium everything - the "normal" ones
  return {
    type: 'cosmic_citizen',
    emoji: '👤',
    title: 'Cosmic Citizen',
    description: 'A well-behaved member of the solar system community. Reliable and trustworthy!',
    traits: ['Well Behaved', 'Trustworthy', 'Community Minded', 'Good Neighbor'],
    rarity: 'common',
    color: 'text-slate-600',
    bgGradient: 'from-slate-600/20 to-gray-500/20'
  };
};

export const getRandomPersonalityQuip = (personality: AsteroidPersonality): string => {
  const quips = {
    speed_demon: [
      "Catch me if you can! 💨",
      "Life in the fast lane! 🏎️",
      "Speed is my middle name!",
      "Zoom zoom, baby!"
    ],
    silent_drifter: [
      "Just floating by... 🌙",
      "Silence is golden ✨",
      "Taking the scenic route",
      "Meditation in motion"
    ],
    close_call_champion: [
      "That was a close one! 😅",
      "Living on the edge! 🎢",
      "Heart-stopping action!",
      "Too close for comfort!"
    ],
    cosmic_giant: [
      "Size matters in space! 🏔️",
      "I'm kind of a big deal",
      "Mountain in motion",
      "Massive and majestic!"
    ],
    rebel_outlaw: [
      "Rules? What rules? 🤠",
      "Born to be wild!",
      "Wanted: Dead or Alive",
      "Space cowboy vibes!"
    ],
    space_troublemaker: [
      "Causing cosmic chaos! 😈",
      "Trouble is my business",
      "Drama follows me everywhere",
      "Mischief managed!"
    ],
    cosmic_citizen: [
      "Just your average asteroid 👤",
      "Law-abiding space rock",
      "Good neighbor policy",
      "Keeping it simple!"
    ]
  };
  
  const personalityQuips = quips[personality.type as keyof typeof quips] || [
    "Living my best cosmic life! ✨",
    "Space is my playground! 🌌",
    "Just doing my thing! 🌟"
  ];
  
  return personalityQuips[Math.floor(Math.random() * personalityQuips.length)];
};

export const getRarityBadgeStyle = (rarity: string) => {
  switch (rarity) {
    case 'legendary':
      return 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold animate-pulse';
    case 'rare':
      return 'bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold';
    case 'uncommon':
      return 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white';
    default:
      return 'bg-gray-500 text-white';
  }
};