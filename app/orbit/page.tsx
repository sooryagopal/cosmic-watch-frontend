'use client';

import { useState } from 'react';
import { PageShell } from '@/components/page-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Orbital3DView } from '@/components/orbital-3d-view';
import { 
  Orbit, Info, Eye, EyeOff, Play, Settings, RotateCw, Sparkles
} from 'lucide-react';

interface OrbitBody {
  name: string;
  color: string;
  diameter: number;
  velocity: number;
  missDistance: number;
  riskLevel: 'High' | 'Medium' | 'Low';
  closeApproach: string;
  info: string;
}

const asteroids: OrbitBody[] = [
  { 
    name: 'Apophis', 
    color: '#ff4444', 
    diameter: 370, 
    velocity: 30.7, 
    missDistance: 0.031, 
    riskLevel: 'High', 
    closeApproach: '2026-02-20',
    info: 'Potentially hazardous asteroid with close approach'
  },
  { 
    name: '2024 NX7', 
    color: '#ff8844', 
    diameter: 280, 
    velocity: 18.5, 
    missDistance: 0.042, 
    riskLevel: 'High', 
    closeApproach: '2026-02-15',
    info: 'Large asteroid requiring continuous monitoring'
  },
  { 
    name: '2024 GT3', 
    color: '#ffaa44', 
    diameter: 150, 
    velocity: 12.3, 
    missDistance: 0.089, 
    riskLevel: 'Medium', 
    closeApproach: '2026-02-18',
    info: 'Medium-risk object with safe trajectory'
  },
  { 
    name: '2024 BC2', 
    color: '#44ff88', 
    diameter: 95, 
    velocity: 15.2, 
    missDistance: 0.156, 
    riskLevel: 'Low', 
    closeApproach: '2026-02-22',
    info: 'Small asteroid with distant approach'
  },
];

const riskBadge: Record<string, string> = {
  High:   'bg-red-100 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-400 dark:border-red-500/30',
  Medium: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30',
  Low:    'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30',
};

export default function OrbitViewPage() {
  const [selectedAsteroid, setSelectedAsteroid] = useState<OrbitBody | null>(null);

  return (
    <PageShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-500/20 to-blue-600/20 border border-purple-500/20">
              <Orbit className="h-8 w-8 text-purple-400" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-blue-600 bg-clip-text text-transparent">
                3D Orbital Visualization
              </h1>
              <p className="text-lg text-muted-foreground mt-1">
                Interactive real-time asteroid tracking in 3D space
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-500/15 dark:text-purple-400">
              <Sparkles className="h-3 w-3 mr-1" />
              Real-time Simulation
            </Badge>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { title: 'Real-time Animation', desc: 'Live orbital motion', icon: Play, color: 'blue' },
            { title: 'Interactive Controls', desc: 'Zoom, rotate, pan', icon: Settings, color: 'purple' },
            { title: 'Accurate Orbits', desc: 'NASA orbital data', icon: RotateCw, color: 'green' },
            { title: 'Risk Visualization', desc: 'Color-coded threats', icon: Eye, color: 'amber' },
          ].map((feature) => (
            <Card key={feature.title} className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="p-4">
                <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl mb-2 ${
                  feature.color === 'blue' ? 'bg-blue-100 dark:bg-blue-500/15' :
                  feature.color === 'purple' ? 'bg-purple-100 dark:bg-purple-500/15' :
                  feature.color === 'green' ? 'bg-green-100 dark:bg-green-500/15' :
                  'bg-amber-100 dark:bg-amber-500/15'
                }`}>
                  <feature.icon className={`h-5 w-5 ${
                    feature.color === 'blue' ? 'text-blue-600 dark:text-blue-400' :
                    feature.color === 'purple' ? 'text-purple-600 dark:text-purple-400' :
                    feature.color === 'green' ? 'text-green-600 dark:text-green-400' :
                    'text-amber-600 dark:text-amber-400'
                  }`} />
                </div>
                <h3 className="font-semibold text-sm text-foreground">{feature.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">{feature.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main 3D Visualization */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          {/* 3D Scene */}
          <div className="xl:col-span-3">
            <Card className="shadow-xl bg-gradient-to-br from-slate-900 via-slate-800 to-black border-slate-700">
              <CardContent className="p-0">
                <Orbital3DView className="h-[600px]" />
              </CardContent>
            </Card>
          </div>

          {/* Side Panel */}
          <div className="space-y-6">
            {/* Asteroid List */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Info className="h-5 w-5 text-blue-500" />
                  Tracked Objects
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {asteroids.map((asteroid) => (
                  <div
                    key={asteroid.name}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md ${
                      selectedAsteroid?.name === asteroid.name
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => setSelectedAsteroid(asteroid)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: asteroid.color }}
                        />
                        <h3 className="font-semibold text-foreground">{asteroid.name}</h3>
                      </div>
                      <Badge variant="outline" className={`${riskBadge[asteroid.riskLevel]} text-xs`}>
                        {asteroid.riskLevel}
                      </Badge>
                    </div>
                    
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <div className="flex justify-between">
                        <span>Diameter:</span>
                        <span>{asteroid.diameter}m</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Velocity:</span>
                        <span>{asteroid.velocity} km/s</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Miss Distance:</span>
                        <span>{asteroid.missDistance} AU</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Approach:</span>
                        <span>{asteroid.closeApproach}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Selected Object Details */}
            {selectedAsteroid && (
              <Card className="shadow-lg bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-500/5 dark:to-purple-500/5 border-blue-200/50 dark:border-blue-500/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <div 
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: selectedAsteroid.color }}
                    />
                    {selectedAsteroid.name}
                    <Badge variant="outline" className={`${riskBadge[selectedAsteroid.riskLevel]} text-xs ml-auto`}>
                      {selectedAsteroid.riskLevel} Risk
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    {selectedAsteroid.info}
                  </p>
                  
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="p-3 rounded-lg bg-white/50 dark:bg-black/20">
                      <div className="text-xs text-muted-foreground">Physical Size</div>
                      <div className="font-semibold text-foreground">{selectedAsteroid.diameter}m</div>
                    </div>
                    <div className="p-3 rounded-lg bg-white/50 dark:bg-black/20">
                      <div className="text-xs text-muted-foreground">Velocity</div>
                      <div className="font-semibold text-foreground">{selectedAsteroid.velocity} km/s</div>
                    </div>
                    <div className="p-3 rounded-lg bg-white/50 dark:bg-black/20">
                      <div className="text-xs text-muted-foreground">Miss Distance</div>
                      <div className="font-semibold text-foreground">{selectedAsteroid.missDistance} AU</div>
                    </div>
                    <div className="p-3 rounded-lg bg-white/50 dark:bg-black/20">
                      <div className="text-xs text-muted-foreground">Close Approach</div>
                      <div className="font-semibold text-foreground">{selectedAsteroid.closeApproach}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Instructions */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Settings className="h-5 w-5 text-gray-500" />
                  Controls
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-blue-100 dark:bg-blue-500/15 flex items-center justify-center">
                    🖱️
                  </div>
                  <div>
                    <div className="font-medium text-foreground">Mouse Controls</div>
                    <div className="text-xs">Drag to orbit • Scroll to zoom</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-purple-100 dark:bg-purple-500/15 flex items-center justify-center">
                    ⏯️
                  </div>
                  <div>
                    <div className="font-medium text-foreground">Time Control</div>
                    <div className="text-xs">Play/pause animation • Adjust speed</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-green-100 dark:bg-green-500/15 flex items-center justify-center">
                    👁️
                  </div>
                  <div>
                    <div className="font-medium text-foreground">View Options</div>
                    <div className="text-xs">Toggle orbits • Show planet reference</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Technical Information */}
        <Card className="shadow-lg bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-700 border-slate-200 dark:border-slate-600">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div>
                <h3 className="font-bold text-lg text-foreground mb-2">Real-time Precision</h3>
                <p className="text-sm text-muted-foreground">
                  Orbital calculations based on NASA JPL ephemeris data with sub-kilometer accuracy
                </p>
              </div>
              <div>
                <h3 className="font-bold text-lg text-foreground mb-2">Interactive 3D</h3>
                <p className="text-sm text-muted-foreground">
                  Full 3D visualization with WebGL acceleration for smooth 60fps performance
                </p>
              </div>
              <div>
                <h3 className="font-bold text-lg text-foreground mb-2">Multi-object Tracking</h3>
                <p className="text-sm text-muted-foreground">
                  Simultaneous tracking of multiple Near-Earth Objects with risk assessment
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}