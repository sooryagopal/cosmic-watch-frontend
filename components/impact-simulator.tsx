'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { 
  AlertTriangle, Zap, Target, Info, BookOpen, 
  MapPin, Gauge, Flame, ShieldAlert
} from 'lucide-react';

interface AsteroidImpactData {
  name: string;
  diameter: number; // meters
  velocity: number; // km/s
  density?: number; // kg/m³ (typical asteroid density ~2000-3000)
  riskLevel: 'High' | 'Medium' | 'Low';
}

interface ImpactResults {
  kineticEnergy: number; // Joules
  equivalentTNT: number; // tons of TNT
  craterDiameter: number; // meters
  devastationRadius: number; // km
  severeRadius: number; // km 
  moderateRadius: number; // km
  description: string;
  comparison: string;
}

// Impact calculation functions based on real physics
const calculateImpactResults = (asteroid: AsteroidImpactData): ImpactResults => {
  const density = asteroid.density || 2500; // kg/m³
  const radius = asteroid.diameter / 2; // meters
  const volume = (4 / 3) * Math.PI * Math.pow(radius, 3); // m³
  const mass = volume * density; // kg
  const velocityMs = asteroid.velocity * 1000; // m/s

  // Kinetic energy: E = 1/2 * m * v²
  const kineticEnergy = 0.5 * mass * Math.pow(velocityMs, 2); // Joules

  // Convert to TNT equivalent (1 ton TNT = 4.184 × 10⁹ Joules)
  const equivalentTNT = kineticEnergy / (4.184e9);

  // Crater diameter (simplified): D ≈ 1.8 * (E/ρg)^0.22 * (ρt/ρi)^0.33
  // Where E = energy, ρg = gravity constant, ρt = target density, ρi = impactor density
  const craterDiameter = Math.pow(kineticEnergy / 1e15, 0.25) * asteroid.diameter * 20;

  // Damage radii based on energy release
  const energyMt = equivalentTNT / 1e6; // Megatons
  const devastationRadius = Math.pow(energyMt, 0.33) * 3; // km
  const severeRadius = devastationRadius * 2;
  const moderateRadius = devastationRadius * 4;

  // Generate description and comparison
  let description = '';
  let comparison = '';

  if (equivalentTNT < 1000) {
    description = 'Minor local damage, similar to a small building explosion';
    comparison = 'Comparable to a large car bomb';
  } else if (equivalentTNT < 1e6) {
    description = 'Significant local destruction, buildings collapse within blast radius';
    comparison = 'Similar to the Oklahoma City bombing';
  } else if (equivalentTNT < 1e9) {
    description = 'Massive regional devastation, cities would be severely damaged';
    comparison = 'Equivalent to the Hiroshima atomic bomb or larger';
  } else {
    description = 'Global catastrophe with potential climate effects and mass extinction risk';
    comparison = 'Far exceeds all nuclear weapons ever built combined';
  }

  return {
    kineticEnergy,
    equivalentTNT,
    craterDiameter,
    devastationRadius,
    severeRadius,
    moderateRadius,
    description,
    comparison
  };
};

interface ImpactSimulatorProps {
  asteroid: any;
  className?: string;
}

export function ImpactSimulator({ asteroid, className }: ImpactSimulatorProps) {
  const [simulationEnabled, setSimulationEnabled] = useState(false);

  // Convert asteroid data to expected format
  const asteroidData: AsteroidImpactData = {
    name: asteroid.name || asteroid.designation || 'Unknown Asteroid',
    diameter: asteroid.estimated_diameter?.meters?.estimated_diameter_max || 100,
    velocity: asteroid.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || 20,
    riskLevel: asteroid.is_potentially_hazardous_asteroid ? 'High' : 'Low'
  };

  const results = calculateImpactResults(asteroidData);

  const formatNumber = (num: number): string => {
    if (num >= 1e12) return `${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
    return num.toFixed(2);
  };

  const formatEnergy = (joules: number): string => {
    if (joules >= 1e18) return `${(joules / 1e18).toFixed(2)} EJ`;
    if (joules >= 1e15) return `${(joules / 1e15).toFixed(2)} PJ`;
    if (joules >= 1e12) return `${(joules / 1e12).toFixed(2)} TJ`;
    return `${(joules / 1e9).toFixed(2)} GJ`;
  };

  if (!simulationEnabled) {
    return (
      <Card className={`rounded-xl border-amber-500/20 bg-amber-500/5 ${className}`}>
        <CardContent className="p-6 text-center">
          <div className="flex flex-col items-center space-y-4">
            <div className="p-3 rounded-full bg-amber-100 dark:bg-amber-500/15">
              <BookOpen className="h-8 w-8 text-amber-600 dark:text-amber-400" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">Educational Impact Simulation</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Learn about the potential consequences of asteroid impacts through scientific simulations. 
              This tool helps understand the importance of asteroid monitoring and planetary defense.
            </p>
            <div className="flex items-center space-x-3">
              <Switch
                id="simulation-toggle"
                checked={simulationEnabled}
                onCheckedChange={setSimulationEnabled}
              />
              <label htmlFor="simulation-toggle" className="text-sm font-medium text-foreground">
                Enable Educational Simulation
              </label>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header with Toggle */}
      <Card className="rounded-xl border-red-500/20 bg-red-500/5">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <div className="p-2 rounded-lg bg-red-100 dark:bg-red-500/15">
                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              Impact Simulation: {asteroidData.name}
            </CardTitle>
            <div className="flex items-center gap-3">
              <Badge variant="destructive" className="bg-red-100 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-400">
                SIMULATION ONLY
              </Badge>
              <Switch
                checked={simulationEnabled}
                onCheckedChange={setSimulationEnabled}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 shrink-0" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-red-800 dark:text-red-300">
                  Educational Purpose Only
                </p>
                <p className="text-xs text-red-700 dark:text-red-400">
                  This simulation is based on scientific calculations for educational awareness. 
                  Real asteroid impacts are extremely rare, and space agencies monitor potential threats continuously.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Impact Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Energy Analysis */}
        <Card className="rounded-xl border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-yellow-500" />
              Impact Energy Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                <div className="text-xs text-muted-foreground">Kinetic Energy</div>
                <div className="text-lg font-bold text-primary">
                  {formatEnergy(results.kineticEnergy)}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                <div className="text-xs text-muted-foreground">TNT Equivalent</div>
                <div className="text-lg font-bold text-red-600 dark:text-red-400">
                  {formatNumber(results.equivalentTNT)} tons
                </div>
              </div>
            </div>
            
            <div className="p-4 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-700 rounded-lg">
              <div className="text-xs text-muted-foreground mb-2">Historical Comparison</div>
              <p className="text-sm text-foreground">{results.comparison}</p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-foreground">Impact Parameters</h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Diameter:</span>
                  <span className="font-medium">{asteroidData.diameter}m</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Velocity:</span>
                  <span className="font-medium">{asteroidData.velocity} km/s</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Est. Mass:</span>
                  <span className="font-medium">{formatNumber((4/3 * Math.PI * Math.pow(asteroidData.diameter/2, 3) * 2500) / 1000)} tons</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Crater Diameter:</span>
                  <span className="font-medium">{formatNumber(results.craterDiameter)}m</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Damage Zones */}
        <Card className="rounded-xl border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-red-500" />
              Affected Areas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Damage Zones */}
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-600"></div>
                  <span className="text-sm font-medium text-red-800 dark:text-red-300">Total Devastation</span>
                </div>
                <span className="text-sm font-bold text-red-600 dark:text-red-400">
                  {results.devastationRadius.toFixed(1)} km radius
                </span>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-xl bg-orange-500/10 border border-orange-500/20">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                  <span className="text-sm font-medium text-orange-800 dark:text-orange-300">Severe Damage</span>
                </div>
                <span className="text-sm font-bold text-orange-600 dark:text-orange-400">
                  {results.severeRadius.toFixed(1)} km radius
                </span>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <span className="text-sm font-medium text-yellow-800 dark:text-yellow-300">Moderate Damage</span>
                </div>
                <span className="text-sm font-bold text-yellow-600 dark:text-yellow-400">
                  {results.moderateRadius.toFixed(1)} km radius
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="p-4 bg-muted/50 rounded-xl">
              <div className="text-xs text-muted-foreground mb-2">Projected Effects</div>
              <p className="text-sm text-foreground">{results.description}</p>
            </div>

            {/* Area comparison */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="text-center p-2 bg-primary/10 rounded-xl">
                <div className="font-medium text-primary">
                  {(Math.PI * Math.pow(results.devastationRadius, 2)).toFixed(0)}
                </div>
                <div className="text-muted-foreground">km² affected</div>
              </div>
              <div className="text-center p-2 bg-purple-500/10 rounded-xl">
                <div className="font-medium text-purple-500">
                  {Math.round(Math.PI * Math.pow(results.devastationRadius, 2) / 2590)} x
                </div>
                <div className="text-muted-foreground">NYC area</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Educational Information */}
      <Card className="rounded-xl border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5 text-primary" />
            Educational Context & Planetary Defense
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-semibold text-foreground">Why This Matters</h4>
              <p className="text-sm text-muted-foreground">
                Understanding impact consequences helps us appreciate the importance of:
              </p>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Early detection systems (like NASA's NEOWISE)</li>
                <li>• International asteroid tracking programs</li>
                <li>• Planetary defense research (DART mission)</li>
                <li>• Emergency preparedness planning</li>
              </ul>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-semibold text-foreground">Real-World Context</h4>
              <p className="text-sm text-muted-foreground">
                Actual impact probabilities are extremely low:
              </p>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• City-killer asteroids: ~1 in 10,000 years</li>
                <li>• Global catastrophe: ~1 in 500,000 years</li>
                <li>• 90%+ of large asteroids are already tracked</li>
                <li>• Multiple deflection technologies being developed</li>
              </ul>
            </div>
          </div>

          <div className="p-4 bg-card rounded-xl border border-border/50">
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
              <div>
                <h5 className="text-sm font-medium text-foreground mb-1">NASA's Current Efforts</h5>
                <p className="text-xs text-muted-foreground">
                  NASA's Planetary Defense Coordination Office tracks Near-Earth Objects and develops 
                  mitigation strategies. The successful DART mission in 2022 proved that asteroid deflection 
                  is technically feasible, giving humanity tools to prevent potential impacts.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
