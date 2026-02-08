// Chatbot service for Cosmic Watch Platform
// Handles natural language queries about asteroids and space objects

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export class AsteroidChatbotService {
  private static instance: AsteroidChatbotService;
  private messageHistory: ChatMessage[] = [];

  private constructor() {}

  static getInstance(): AsteroidChatbotService {
    if (!this.instance) {
      this.instance = new AsteroidChatbotService();
    }
    return this.instance;
  }

  // Process user queries and generate intelligent responses
  async processQuery(query: string, asteroidData?: any[]): Promise<string> {
    const lowerQuery = query.toLowerCase();

    // Greeting patterns
    if (this.matchesPattern(lowerQuery, ['hello', 'hi', 'hey', 'greetings'])) {
      return "Hello! I'm the Cosmic Watch AI assistant. I can help you understand asteroid risks, explain orbital mechanics, or find information about specific space objects. What would you like to know?";
    }

    // Help patterns
    if (this.matchesPattern(lowerQuery, ['help', 'what can you do', 'commands', 'assist'])) {
      return "I can help you with: 🔹 Finding high-risk asteroids and explaining their X-Risk scores 🔹 Comparing asteroid sizes and speeds 🔹 Explaining orbital mechanics and miss distances 🔹 Identifying Potentially Hazardous Asteroids (PHAs) 🔹 Providing real-time risk assessments 🔹 Answering questions about specific asteroids. Just ask me anything about asteroids or space!";
    }

    // Risk assessment queries
    if (this.matchesPattern(lowerQuery, ['risk', 'dangerous', 'threat', 'hazard', 'concern'])) {
      if (asteroidData && asteroidData.length > 0) {
        const highRisk = asteroidData.filter(a => {
          const missDistance = a.close_approach_data?.[0]?.miss_distance?.lunar || 999;
          const diameter = a.estimated_diameter?.meters?.estimated_diameter_max || 0;
          return missDistance < 10 || diameter > 500;
        });

        if (highRisk.length > 0) {
          const top = highRisk[0];
          const name = top.name;
          const missDistance = top.close_approach_data?.[0]?.miss_distance?.lunar?.toFixed(2) || 'unknown';
          const diameter = Math.round(top.estimated_diameter?.meters?.estimated_diameter_max || 0);
          
          return `Currently tracking ${highRisk.length} high-risk objects. The most concerning is ${name}, with a diameter of approximately ${diameter} meters, passing at ${missDistance} lunar distances. Its X-Risk Index is elevated due to its size and proximity. I recommend monitoring its trajectory closely.`;
        } else {
          return "Good news! Currently, no asteroids in our tracking system pose an immediate high-risk threat. All objects maintain safe distances and have low X-Risk Index scores. Our systems continue 24/7 monitoring for any changes.";
        }
      }
      return "To assess current risks, I need access to the asteroid tracking data. Please make sure the asteroid feed is loaded on the dashboard.";
    }

    // Size comparison queries
    if (this.matchesPattern(lowerQuery, ['size', 'big', 'large', 'huge', 'diameter'])) {
      if (asteroidData && asteroidData.length > 0) {
        const largest = asteroidData.reduce((prev, current) => {
          const prevDiam = prev.estimated_diameter?.meters?.estimated_diameter_max || 0;
          const currDiam = current.estimated_diameter?.meters?.estimated_diameter_max || 0;
          return currDiam > prevDiam ? current : prev;
        });

        const diameter = Math.round(largest.estimated_diameter?.meters?.estimated_diameter_max || 0);
        let comparison = '';
        if (diameter < 50) comparison = 'about the size of a large bus';
        else if (diameter < 100) comparison = 'roughly the size of a football field';
        else if (diameter < 300) comparison = 'comparable to a city block';
        else if (diameter < 1000) comparison = 'similar to a small mountain';
        else comparison = 'absolutely massive - like a large mountain';

        return `The largest asteroid currently tracked is ${largest.name}, measuring approximately ${diameter} meters in diameter - ${comparison}. For reference, the Chelyabinsk meteor that exploded over Russia in 2013 was only about 20 meters wide.`;
      }
      return "I can provide size comparisons once the asteroid data is loaded.";
    }

    // Speed queries
    if (this.matchesPattern(lowerQuery, ['speed', 'fast', 'velocity', 'quick'])) {
      if (asteroidData && asteroidData.length > 0) {
        const fastest = asteroidData.reduce((prev, current) => {
          const prevSpeed = parseFloat(prev.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || '0');
          const currSpeed = parseFloat(current.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || '0');
          return currSpeed > prevSpeed ? current : prev;
        });

        const speed = parseFloat(fastest.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || '0').toFixed(2);
        return `The fastest object I'm tracking is ${fastest.name}, traveling at ${speed} kilometers per second - that's over ${(parseFloat(speed) * 3600).toFixed(0)} km/h! For perspective, that's roughly ${(parseFloat(speed) / 7.8).toFixed(1)} times faster than orbital velocity. At this speed, it could circle the Earth in less than an hour.`;
      }
      return "I need the asteroid data to check velocities.";
    }

    // PHA queries
    if (this.matchesPattern(lowerQuery, ['pha', 'potentially hazardous', 'hazardous asteroid'])) {
      if (asteroidData && asteroidData.length > 0) {
        const phas = asteroidData.filter(a => a.is_potentially_hazardous_asteroid);
        if (phas.length > 0) {
          return `We're tracking ${phas.length} Potentially Hazardous Asteroids (PHAs). PHAs are defined as asteroids larger than 140 meters that come within 0.05 AU (about 19.5 lunar distances) of Earth's orbit. While the "hazardous" label sounds alarming, it simply means we monitor them extra carefully. None pose an immediate threat.`;
        } else {
          return "Currently, no Potentially Hazardous Asteroids are in the immediate tracking window. This is normal - PHAs are relatively rare.";
        }
      }
      return "I need the asteroid data to identify PHAs.";
    }

    // X-Risk explanation
    if (this.matchesPattern(lowerQuery, ['x-risk', 'xrisk', 'risk score', 'risk index'])) {
      return "The X-Risk Index is our proprietary threat assessment system that combines multiple factors: 🔹 **Proximity** - How close the asteroid passes to Earth 🔹 **Size** - Larger objects cause more damage on impact 🔹 **Velocity** - Faster objects carry more kinetic energy 🔹 **PHA Status** - Officially designated hazardous asteroids 🔹 **Uncertainty** - How well we know its orbit. The index ranges from 0-100, where 0-30 is low risk (green), 31-60 is moderate (amber), and 61-100 is high risk (red). It's designed to give you an at-a-glance understanding of threat levels.";
    }

    // Orbital mechanics
    if (this.matchesPattern(lowerQuery, ['orbit', 'trajectory', 'path', 'miss distance'])) {
      return "Asteroid orbits are elliptical paths around the Sun, just like Earth's. When an asteroid's orbit intersects with Earth's orbital plane, we get a close approach. We measure miss distance in 'lunar distances' (LD) - the average Earth-Moon distance of 384,400 km. Anything within 20 LD gets special attention. Our tracking systems monitor these orbits with incredible precision, often down to meters, years in advance.";
    }

    // Impact explanation
    if (this.matchesPattern(lowerQuery, ['impact', 'collision', 'hit', 'strike'])) {
      return "While asteroid impacts sound terrifying, actual collisions are extremely rare. Small objects (under 25 meters) burn up in the atmosphere regularly - you see them as shooting stars. Medium objects (25-140m) might cause local damage, like the Chelyabinsk meteor. Large objects (over 140m) are tracked intensively, and we'd have years or decades of warning. The last major impact was 66 million years ago (dinosaur extinction). NASA and ESA have deflection technologies under development, including the successful DART mission test.";
    }

    // Specific asteroid lookup
    const asteroidMatch = lowerQuery.match(/(\d{4,}|\(\d{4,}\s+\w+\d*\))/);
    if (asteroidMatch && asteroidData) {
      const searchTerm = asteroidMatch[0].replace(/[()]/g, '');
      const found = asteroidData.find(a => a.name.includes(searchTerm));
      if (found) {
        const diameter = Math.round(found.estimated_diameter?.meters?.estimated_diameter_max || 0);
        const speed = parseFloat(found.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || '0').toFixed(2);
        const missDistance = found.close_approach_data?.[0]?.miss_distance?.lunar?.toFixed(2) || 'unknown';
        const isPHA = found.is_potentially_hazardous_asteroid;
        
        return `${found.name}: This asteroid measures approximately ${diameter} meters in diameter, traveling at ${speed} km/s. It will pass at ${missDistance} lunar distances from Earth. ${isPHA ? '⚠️ This is a Potentially Hazardous Asteroid requiring extra monitoring.' : 'It is not classified as potentially hazardous.'} Would you like more details about its approach date or risk factors?`;
      }
    }

    // Default response for unmatched queries
    return "That's an interesting question about space! While I specialize in asteroid risk assessment and orbital mechanics, I can also help you understand: asteroid detection methods, impact probability calculations, planetary defense strategies, or historical near-Earth events. Could you rephrase your question, or ask me something specific about the asteroids we're currently tracking?";
  }

  private matchesPattern(query: string, keywords: string[]): boolean {
    return keywords.some(keyword => query.includes(keyword));
  }

  addMessage(message: ChatMessage): void {
    this.messageHistory.push(message);
    if (this.messageHistory.length > 50) {
      this.messageHistory = this.messageHistory.slice(-50); // Keep last 50 messages
    }
  }

  getHistory(): ChatMessage[] {
    return this.messageHistory;
  }

  clearHistory(): void {
    this.messageHistory = [];
  }
}

// Text-to-Speech Service
export class TextToSpeechService {
  private synth: SpeechSynthesis | null = null;
  private voices: SpeechSynthesisVoice[] = [];
  private isSpeaking = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.synth = window.speechSynthesis;
      this.loadVoices();
      
      // Some browsers load voices asynchronously
      if (this.synth) {
        this.synth.onvoiceschanged = () => {
          this.loadVoices();
        };
      }
    }
  }

  private loadVoices(): void {
    if (this.synth) {
      this.voices = this.synth.getVoices();
    }
  }

  speak(text: string, options?: { rate?: number; pitch?: number; volume?: number }): void {
    if (!this.synth) {
      console.warn('Speech synthesis not supported in this browser');
      return;
    }

    // Cancel any ongoing speech
    this.synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Prefer English voices
    const englishVoice = this.voices.find(voice => voice.lang.startsWith('en'));
    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    utterance.rate = options?.rate || 1.0;
    utterance.pitch = options?.pitch || 1.0;
    utterance.volume = options?.volume || 1.0;

    utterance.onstart = () => {
      this.isSpeaking = true;
    };

    utterance.onend = () => {
      this.isSpeaking = false;
    };

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event);
      this.isSpeaking = false;
    };

    this.synth.speak(utterance);
  }

  stop(): void {
    if (this.synth) {
      this.synth.cancel();
      this.isSpeaking = false;
    }
  }

  pause(): void {
    if (this.synth) {
      this.synth.pause();
    }
  }

  resume(): void {
    if (this.synth) {
      this.synth.resume();
    }
  }

  getIsSpeaking(): boolean {
    return this.isSpeaking || (this.synth?.speaking || false);
  }
}
