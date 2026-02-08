'use client';

import { useState, useEffect } from 'react';
import GameLabels from './GameLabels';
import AsteroidSummary from './AsteroidSummary';
import CrowdWatch from './CrowdWatch';
import ImpactSimulation from './ImpactSimulation';
import TrendingAsteroids from './TrendingAsteroids';

interface TabContent {
  id: string;
  label: string;
  description: string;
}

interface Asteroid {
  _id: string;
  name: string;
  estimated_diameter?: any;
}

const TABS: TabContent[] = [
  {
    id: 'gamification',
    label: 'Game Labels',
    description: 'Fun, emoji-based asteroid characteristics',
  },
  {
    id: 'summary',
    label: 'Educational Summary',
    description: 'AI-generated 7-day cached summaries',
  },
  {
    id: 'crowdwatch',
    label: 'Community Voting',
    description: 'Upvote/downvote asteroids with community',
  },
  {
    id: 'simulation',
    label: 'Impact Simulation',
    description: 'What-if impact scenario calculations',
  },
  {
    id: 'trending',
    label: 'Trending Now',
    description: 'Community-voted trending asteroids',
  },
];

export default function NoveltyFeaturesPage() {
  const [activeTab, setActiveTab] = useState('gamification');
  const [demoAsteroid, setDemoAsteroid] = useState<Asteroid | null>(null);
  const [loadingAsteroid, setLoadingAsteroid] = useState(true);

  useEffect(() => {
    // Fetch first asteroid from database to use as demo
    const fetchDemoAsteroid = async () => {
      try {
        const response = await fetch('http://localhost:5001/api/asteroids/all', {
          headers: { 'Content-Type': 'application/json' }
        });
        if (response.ok) {
          const data = await response.json();
          if (data.asteroids && data.asteroids.length > 0) {
            setDemoAsteroid(data.asteroids[0]);
          } else {
            // Fallback if no asteroids exist
            setDemoAsteroid({ _id: 'no-asteroid', name: 'Load asteroids first', estimated_diameter: undefined });
          }
        }
        setLoadingAsteroid(false);
      } catch (err) {
        console.error('Failed to load demo asteroid:', err);
        setLoadingAsteroid(false);
        setDemoAsteroid({ _id: 'error-loading', name: 'Error loading asteroids', estimated_diameter: undefined });
      }
    };

    fetchDemoAsteroid();
  }, []);

  if (loadingAsteroid) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading demo asteroid...</div>
      </div>
    );
  }

  if (!demoAsteroid) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-lg text-red-600">No asteroids available. Please import asteroid data first.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">✨ Novelty Features</h1>
          <p className="text-gray-600">
            Discover the new ways to explore and engage with asteroid data
          </p>
        </div>

        {/* Feature Cards Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`p-4 rounded-lg text-left transition-all ${
                activeTab === tab.id
                  ? 'bg-blue-500 text-white shadow-lg scale-105'
                  : 'bg-white text-gray-800 border border-gray-200 hover:border-blue-300'
              }`}
            >
              <div className="font-semibold text-sm mb-1">{tab.label}</div>
              <div className={`text-xs ${activeTab === tab.id ? 'text-blue-100' : 'text-gray-600'}`}>
                {tab.description}
              </div>
            </button>
          ))}
        </div>

        {/* Demo Section */}
        <div className="bg-blue-50 border border-blue-200 p-6 rounded-lg mb-8">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-1">Demo Asteroid</h2>
              <p className="text-sm text-gray-600">
                <span className="font-mono bg-blue-100 px-2 py-1 rounded">{demoAsteroid._id}</span>
                <span className="mx-2">-</span>
                {demoAsteroid.name}
              </p>
            </div>
            <div className="text-xs bg-white px-3 py-1 rounded-full border border-blue-200 text-gray-600">
              MongoDB ID: {demoAsteroid._id.substring(0, 8)}...
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Game Labels Tab */}
          {activeTab === 'gamification' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">🎮 Gamified Labels</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Each asteroid gets fun, emoji-based labels that describe its characteristics:
                </p>
                <ul className="text-sm text-gray-600 space-y-1 mb-4">
                  <li>⚡ <strong>Speed Demon</strong> - Unusually fast-moving asteroids</li>
                  <li>🎯 <strong>Close-Call</strong> - Come close to Earth's orbit</li>
                  <li>🪨 <strong>Space Rock</strong> - Larger than average</li>
                  <li>✨ <strong>Rare Find</strong> - Unusual composition</li>
                  <li>🌍 <strong>Earth-Crosser</strong> - Crosses Earth's orbit</li>
                  <li>🌙 <strong>Moon Vicinity</strong> - Passes near the Moon</li>
                </ul>
              </div>
              <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                <GameLabels asteroidId={demoAsteroid._id} asteroidName={demoAsteroid.name} />
              </div>
            </div>
          )}

          {/* Summary Tab */}
          {activeTab === 'summary' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">📚 Educational Summaries</h3>
                <p className="text-sm text-gray-600 mb-4">
                  AI-generated markdown summaries cached for 7 days. Learn about asteroid composition,
                  orbital characteristics, and scientific significance.
                </p>
              </div>
              <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                <AsteroidSummary asteroidId={demoAsteroid._id} asteroidName={demoAsteroid.name} />
              </div>
            </div>
          )}

          {/* Community Voting Tab */}
          {activeTab === 'crowdwatch' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  👥 Community Engagement
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Vote on asteroids to help the community prioritize interesting findings. Uses Wilson
                  score interval for statistically accurate trending.
                </p>
              </div>
              <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                <CrowdWatch
                  asteroidId={demoAsteroid._id}
                  userId="demo_user_001"
                  asteroidName={demoAsteroid.name}
                />
              </div>
            </div>
          )}

          {/* Simulation Tab */}
          {activeTab === 'simulation' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">💥 Impact Scenarios</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Educational what-if impact scenarios including energy calculations, crater size
                  predictions, and global effects. Uses real physics equations.
                </p>
              </div>
              <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                <ImpactSimulation
                  asteroidId={demoAsteroid._id}
                  asteroidName={demoAsteroid.name}
                  diameter={0}
                />
              </div>
            </div>
          )}

          {/* Trending Tab */}
          {activeTab === 'trending' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">🔥 Trending Asteroids</h3>
                <p className="text-sm text-gray-600 mb-4">
                  See which asteroids are getting the most community attention. Ranked by community
                  score over the last 7 days.
                </p>
              </div>
              <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                <TrendingAsteroids limit={5} days={7} />
              </div>
            </div>
          )}
        </div>

        {/* API Documentation Link */}
        <div className="mt-8 bg-gray-100 p-6 rounded-lg">
          <h3 className="font-semibold text-gray-900 mb-2">📖 API Documentation</h3>
          <p className="text-sm text-gray-600 mb-3">
            These features are powered by REST APIs. See documentation for integration details:
          </p>
          <ul className="text-sm space-y-1">
            <li>
              • <span className="font-mono text-blue-600">GET /api/novelty/gamification/:id</span> -
              Get asteroid labels
            </li>
            <li>
              • <span className="font-mono text-blue-600">GET /api/novelty/summaries/:id</span> -
              Get summary
            </li>
            <li>
              • <span className="font-mono text-blue-600">POST /api/novelty/votes</span> - Add vote
            </li>
            <li>
              • <span className="font-mono text-blue-600">GET /api/novelty/trending</span> -
              Get trending asteroids
            </li>
            <li>
              • <span className="font-mono text-blue-600">GET /api/novelty/simulation/:id</span> -
              Get impact scenario
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
