'use client';

import { useEffect, useState } from 'react';
import { simulationAPI } from './api';

interface ScenarioData {
  disclaimer: string;
  energy?: {
    megatons: number;
    hiroshimaBombs: number;
    magnitude: string;
  };
  craterSize?: {
    diameter: string;
    depth: string;
  };
  affectedArea?: {
    blastRadius: string;
    affectedAreaDescription: string;
  };
  regionalEffects?: string[];
  globalEffects?: string[];
  impactType?: string;
}

interface SimulationProps {
  asteroidId: string;
  asteroidName?: string;
  diameter?: number;
}

export default function ImpactSimulation({ asteroidId, asteroidName, diameter }: SimulationProps) {
  const [scenario, setScenario] = useState<ScenarioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const fetchScenario = async () => {
      try {
        setLoading(true);
        const data = await simulationAPI.getImpactScenario(asteroidId);
        setScenario(data.scenario || null);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load simulation');
        setScenario(null);
      } finally {
        setLoading(false);
      }
    };

    if (asteroidId) {
      fetchScenario();
    }
  }, [asteroidId]);

  if (loading) {
    return <div className="animate-pulse">Loading simulation...</div>;
  }

  if (error) {
    return <div className="text-red-500 text-sm">Error: {error}</div>;
  }

  if (!scenario) {
    return <div className="text-gray-500 text-sm">No simulation data</div>;
  }

  return (
    <div className="space-y-3 bg-red-50 p-4 rounded-lg border border-red-200">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-semibold text-gray-700">💥 What-If Impact Simulation</h3>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-xs bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 transition"
        >
          {isExpanded ? 'Collapse' : 'Details'}
        </button>
      </div>

      {/* Warning */}
      <div className="bg-yellow-100 border border-yellow-400 p-2 rounded text-xs text-yellow-800">
        ⚠️ {scenario.disclaimer}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-2">
        {scenario.energy && (
          <div className="bg-white p-2 rounded border border-red-200">
            <div className="text-xs text-gray-600">Impact Energy</div>
            <div className="font-bold text-sm">{scenario.energy.megatons.toLocaleString()} MT</div>
            <div className="text-xs text-gray-600">{scenario.energy.magnitude}</div>
          </div>
        )}

        {scenario.craterSize && (
          <div className="bg-white p-2 rounded border border-red-200">
            <div className="text-xs text-gray-600">Crater Size</div>
            <div className="font-bold text-sm">{scenario.craterSize.diameter} km</div>
            <div className="text-xs text-gray-600">Depth: {scenario.craterSize.depth} km</div>
          </div>
        )}
      </div>

      {isExpanded && (
        <div className="space-y-3 pt-3 border-t border-red-200">
          {scenario.impactType && (
            <div className="bg-white p-2 rounded">
              <div className="text-xs font-semibold text-gray-700">Impact Type</div>
              <div className="text-sm text-gray-600">{scenario.impactType}</div>
            </div>
          )}

          {scenario.affectedArea && (
            <div className="bg-white p-2 rounded">
              <div className="text-xs font-semibold text-gray-700">Affected Area</div>
              <div className="text-sm text-gray-600">
                Blast Radius: {scenario.affectedArea.blastRadius} km
              </div>
              <div className="text-sm text-gray-600">
                Scale: {scenario.affectedArea.affectedAreaDescription}
              </div>
            </div>
          )}

          {scenario.regionalEffects && scenario.regionalEffects.length > 0 && (
            <div className="bg-white p-2 rounded">
              <div className="text-xs font-semibold text-gray-700 mb-1">Regional Effects</div>
              <ul className="text-xs text-gray-600 space-y-1">
                {scenario.regionalEffects.slice(0, 3).map((effect, i) => (
                  <li key={i}>• {effect}</li>
                ))}
              </ul>
            </div>
          )}

          {scenario.globalEffects && scenario.globalEffects.length > 0 && (
            <div className="bg-white p-2 rounded">
              <div className="text-xs font-semibold text-gray-700 mb-1">Global Effects</div>
              <ul className="text-xs text-gray-600 space-y-1">
                {scenario.globalEffects.slice(0, 3).map((effect, i) => (
                  <li key={i}>• {effect}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
