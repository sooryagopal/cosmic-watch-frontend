'use client';

import { useState, useEffect } from 'react';
import { PageShell } from '@/components/page-shell';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RiskScoreCard } from '@/components/risk-score-card';
import { AlertTriangle, Target, Gauge, TrendingUp, Loader2, RefreshCw } from 'lucide-react';
import { get, post } from '@/lib/api-client';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import GameLabels from '@/app/novelty-features/GameLabels';
import AsteroidSummary from '@/app/novelty-features/AsteroidSummary';
import CrowdWatch from '@/app/novelty-features/CrowdWatch';
import ImpactSimulation from '@/app/novelty-features/ImpactSimulation';
import TrendingAsteroids from '@/app/novelty-features/TrendingAsteroids';

interface AsteroidData {
  id?: string;
  name: string;
  velocity: number;
  missDistance: number;
  diameter: number;
  riskLevel: 'High' | 'Medium' | 'Low';
  closeApproach: string;
  mlRiskScore?: number;
  mlRiskLabel?: string;
  estimated_diameter?: any;
  close_approach_data?: any[];
  is_potentially_hazardous_asteroid?: boolean;
}

const riskBadge: Record<string, string> = {
  High:   'bg-red-100 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-400 dark:border-red-500/30',
  Medium: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30',
  Low:    'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30',
};

export default function DashboardPage() {
  const [asteroids, setAsteroids] = useState<AsteroidData[]>([]);
  const [selectedAsteroid, setSelectedAsteroid] = useState<AsteroidData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isImporting, setIsImporting] = useState(false);
  const [isTraining, setIsTraining] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [dataSource, setDataSource] = useState<'nasa' | 'sample' | 'cache' | 'unknown'>('unknown');
  const [stats, setStats] = useState({ total: 0, hazardous: 0, closest: 'N/A' });

  // Fetch asteroids from backend
  const fetchAsteroids = async () => {
    try {
      setError(null);
      setIsLoading(true);
      const response = await get('/asteroids/feed');
      const data = response.asteroids || [];
      
      // Detect data source
      if (data.length > 0) {
        const hasNASAFields = data[0].estimated_diameter && data[0].close_approach_data;
        const isSampleData = data[0].name && (data[0].name.includes('Eros') || data[0].name.includes('Florence') || data[0].name.includes('Apophis'));
        setDataSource(isSampleData ? 'sample' : hasNASAFields ? 'nasa' : 'cache');
      }
      
      // Transform backend data to frontend format
      const transformed = data.map((asteroid: any) => {
        const diameterMax = parseFloat(asteroid.estimated_diameter?.kilometers?.estimated_diameter_max) || 0;
        const velocityValue = parseFloat(asteroid.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second) || 0;
        const missDistanceKm = parseFloat(asteroid.close_approach_data?.[0]?.miss_distance?.kilometers || '0') || 0;
        const missDistanceAU = missDistanceKm / 149597870.7;
        const riskLabel = asteroid.mlRiskLabel || (asteroid.is_potentially_hazardous_asteroid ? 'High' : 'Low');
        
        return {
          id: asteroid.id || asteroid._id,
          name: asteroid.name,
          velocity: Number(velocityValue) || 0,
          missDistance: Number(missDistanceAU) || 0,
          diameter: Number(diameterMax) || 0,
          riskLevel: riskLabel as 'High' | 'Medium' | 'Low',
          closeApproach: asteroid.close_approach_data?.[0]?.close_approach_date || 'N/A',
          mlRiskScore: asteroid.mlRiskScore,
          mlRiskLabel: asteroid.mlRiskLabel,
          ...asteroid,
        };
      });
      
      setAsteroids(transformed);
      
      // Update stats
      const hazardous = transformed.filter(a => a.is_potentially_hazardous_asteroid).length;
      const closest = transformed.length > 0 ? 
        transformed.reduce((min, a) => a.missDistance < min.missDistance ? a : min).missDistance.toFixed(3) : 
        'N/A';
      
      setStats({
        total: transformed.length,
        hazardous,
        closest: `${closest} AU`,
      });
    } catch (err: any) {
      setError(err.message || 'Failed to fetch asteroids');
      console.error('Error fetching asteroids:', err);
      setAsteroids([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Import asteroids from NASA
  const handleImportAsteroids = async () => {
    try {
      setIsImporting(true);
      setError(null);
      const response = await post('/asteroids/import', {});
      alert(`Successfully imported ${response.count || 0} asteroids!`);
      fetchAsteroids(); // Refresh list
    } catch (err: any) {
      const errorMsg = err.message || 'Import failed';
      setError(errorMsg);
      alert(`Import failed: ${errorMsg}`);
    } finally {
      setIsImporting(false);
    }
  };

  // Load sample data quickly
  const handleSeedData = async () => {
    try {
      setIsImporting(true);
      setError(null);
      const response = await post('/asteroids/seed', {});
      alert(`Loaded ${response.count || 0} sample asteroids!`);
      fetchAsteroids(); // Refresh list
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to load sample data';
      setError(errorMsg);
    } finally {
      setIsImporting(false);
    }
  };

  // Train ML model
  const handleTrainMLModel = async () => {
    try {
      setIsTraining(true);
      setError(null);
      const response = await post('/ml/train', {});
      alert(`Model trained successfully!\nTraining samples: ${response.trainingCount}\nAccuracy: ${(response.accuracy * 100).toFixed(1)}%`);
      fetchAsteroids(); // Refresh to show ML predictions
    } catch (err: any) {
      const errorMsg = err.message || 'Training failed';
      setError(errorMsg);
      alert(`Training failed: ${errorMsg}`);
    } finally {
      setIsTraining(false);
    }
  };

  // Fetch on mount and auto-import/train
  useEffect(() => {
    // Fetch data immediately (don't wait for import)
    console.log('Fetching asteroid data...');
    fetchAsteroids();
    
    // Import and train in background (non-blocking)
    const backgroundTasks = async () => {
      try {
        // Wait 1 second before trying import
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Check if we already have data
        const response = await get('/asteroids/all?limit=1');
        if (response?.asteroids?.length > 0) {
          console.log('Background: Data already exists, skipping import');
          return;
        }
        
        // Try to import from NASA
        console.log('Background: Importing asteroids from NASA...');
        try {
          await post('/asteroids/import', {});
          console.log('Background: NASA import complete');
        } catch (nasaErr) {
          // If NASA fails, seed sample data instead
          console.log('Background: NASA import failed, seeding sample data...');
          await post('/asteroids/seed', {});
          console.log('Background: Sample data seeded');
        }
        
        // Refresh data after import/seed completes
        await new Promise(resolve => setTimeout(resolve, 500));
        fetchAsteroids();
      } catch (err) {
        console.log('Background: Import/seed failed:', err);
      }
      
      try {
        // Train the model in background
        console.log('Background: Training ML model...');
        await post('/ml/train', {});
        console.log('Background: Model training complete');
      } catch (err) {
        console.log('Background: Auto-train skipped');
      }
    };
    
    // Start background tasks without waiting
    backgroundTasks();
    
    // Refresh every 5 minutes
    const interval = setInterval(fetchAsteroids, 300000);
    return () => clearInterval(interval);
  }, []);

  const rows = asteroids.filter(
    (a) => a.name.toLowerCase().includes(search.toLowerCase()) && (filter === 'All' || a.riskLevel === filter),
  );

  const toggleRow = (asteroidName: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(asteroidName)) {
      newExpanded.delete(asteroidName);
    } else {
      newExpanded.add(asteroidName);
    }
    setExpandedRows(newExpanded);
  };

  return (
    <PageShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Header Section */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Mission Dashboard</h1>
              <Badge variant="outline" className="text-xs">
                {dataSource === 'nasa' && '🌌 Real NASA Data'}
                {dataSource === 'sample' && '🎯 Sample Data'}
                {dataSource === 'cache' && '⚡ Cached Data'}
                {dataSource === 'unknown' && '❓ Loading...'}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">Real-time monitoring and analysis of Near-Earth Objects</p>
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={fetchAsteroids} 
              disabled={isLoading}
              variant="outline"
              size="sm"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              {isLoading ? 'Loading...' : 'Refresh'}
            </Button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-lg text-red-700 dark:text-red-400 text-sm">
            ⚠️ {error}
          </div>
        )}

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { 
              title: 'Total NEOs', 
              value: stats.total.toString(), 
              change: `${stats.total > 0 ? '+' : ''}${stats.total} tracked`, 
              changeColor: 'text-primary', 
              icon: Target, 
              iconBg: 'bg-blue-500/10', 
              iconColor: 'text-blue-500 dark:text-blue-400' 
            },
            { 
              title: 'Hazardous Objects', 
              value: stats.hazardous.toString(), 
              change: 'Requires monitoring', 
              changeColor: 'text-amber-600 dark:text-amber-400', 
              icon: AlertTriangle, 
              iconBg: 'bg-amber-500/10', 
              iconColor: 'text-amber-600 dark:text-amber-400' 
            },
            { 
              title: 'Closest Approach', 
              value: stats.closest, 
              change: 'Distance (AU)', 
              changeColor: 'text-blue-600 dark:text-blue-400', 
              icon: Gauge, 
              iconBg: 'bg-blue-500/10', 
              iconColor: 'text-blue-600 dark:text-blue-400' 
            },
          ].map((stat) => (
            <Card key={stat.title} className="rounded-xl border-border/50 bg-card/50 backdrop-blur-sm hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-5">
                  <div className={`p-3.5 rounded-xl ${stat.iconBg} ring-1 ring-inset ring-border/20`}>
                    <stat.icon className={`h-5 w-5 ${stat.iconColor}`} />
                  </div>
                  <TrendingUp className={`h-4 w-4 ${stat.iconColor} opacity-30`} />
                </div>
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">{stat.title}</p>
                <p className="text-3xl font-bold text-foreground mb-2">{stat.value}</p>
                <p className={`text-xs font-medium ${stat.changeColor}`}>{stat.change}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Novelty Features Section */}
        {selectedAsteroid && (
          <section className="space-y-6">
            <div className="border-b border-border/50 pb-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                ✨ Novelty Features: {selectedAsteroid.name}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">Explore advanced analysis tools</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Gamified Labels */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">🎮 Gamified Labels</CardTitle>
                </CardHeader>
                <CardContent>
                  {selectedAsteroid?.id ? (
                    <GameLabels asteroidId={selectedAsteroid.id} asteroidName={selectedAsteroid.name} />
                  ) : (
                    <p className="text-sm text-muted-foreground">Select an asteroid to view labels</p>
                  )}
                </CardContent>
              </Card>

              {/* Educational Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">📚 Educational Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <AsteroidSummary asteroidId={selectedAsteroid.id || selectedAsteroid.name} asteroidName={selectedAsteroid.name} />
                </CardContent>
              </Card>

              {/* Community Voting */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">👥 Community Interest</CardTitle>
                </CardHeader>
                <CardContent>
                  <CrowdWatch asteroidId={selectedAsteroid.id || selectedAsteroid.name} userId="dashboard_user" asteroidName={selectedAsteroid.name} />
                </CardContent>
              </Card>

              {/* Impact Simulation */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">💥 What-If Impact</CardTitle>
                </CardHeader>
                <CardContent>
                  <ImpactSimulation asteroidId={selectedAsteroid.id || selectedAsteroid.name} asteroidName={selectedAsteroid.name} diameter={selectedAsteroid.diameter} />
                </CardContent>
              </Card>
            </div>

            {/* Trending Asteroids */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">🔥 Trending Asteroids</CardTitle>
              </CardHeader>
              <CardContent>
                <TrendingAsteroids limit={5} days={7} />
              </CardContent>
            </Card>
          </section>
        )}

        {/* Asteroid Table */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-border/50 pb-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground">Near-Earth Objects</h2>
              <p className="text-sm text-muted-foreground mt-1">{rows.length} asteroids found</p>
            </div>
          </div>

          {/* Search & Filter */}
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Input 
                placeholder="Search asteroids..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full"
              />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  Filter: {filter}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {(['All', 'High', 'Medium', 'Low'] as const).map((f) => (
                  <DropdownMenuItem key={f} onClick={() => setFilter(f)}>
                    {f}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-primary" />
                <p className="text-muted-foreground">Loading asteroid data...</p>
              </div>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && rows.length === 0 && (
            <div className="flex items-center justify-center py-20">
              <div className="text-center space-y-4">
                <AlertTriangle className="h-8 w-8 mx-auto text-muted-foreground" />
                <p className="text-muted-foreground">
                  {asteroids.length === 0 ? 'No asteroid data loaded yet' : 'No results found.'}
                </p>
                {asteroids.length === 0 && (
                  <Button 
                    onClick={handleSeedData}
                    disabled={isImporting}
                    size="sm"
                    variant="outline"
                  >
                    {isImporting ? 'Loading...' : 'Load Sample Data'}
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Asteroid Risk Score Table */}
          {!isLoading && rows.length > 0 && (
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="p-4 text-left font-semibold">Asteroid Name</th>
                    <th className="p-4 text-center font-semibold">Risk Score (ML Model)</th>
                    <th className="p-4 text-left font-semibold">Close Approach</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((asteroid) => {
                    // Use ML model's real-time risk prediction (0-100)
                    let riskScore = Number(asteroid.mlRiskScore) || 0;
                    
                    // Fallback if no ML score yet
                    if (!asteroid.mlRiskScore) {
                      riskScore = asteroid.is_potentially_hazardous_asteroid ? 75 : 25;
                    }
                    
                    const riskPercentage = Math.min(Math.max(Math.round(riskScore), 0), 100);
                    
                    // Color coding based on risk level
                    let riskBadgeClass = 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400';
                    let riskLabel = 'Low Risk';
                    
                    if (riskPercentage >= 70) {
                      riskBadgeClass = 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400';
                      riskLabel = 'High Risk';
                    } else if (riskPercentage >= 40) {
                      riskBadgeClass = 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400';
                      riskLabel = 'Medium Risk';
                    }
                    
                    return (
                      <tr 
                        key={asteroid.id || asteroid.name} 
                        className="border-t hover:bg-muted/30 cursor-pointer transition-colors"
                        onClick={() => setSelectedAsteroid(asteroid)}
                      >
                        <td className="p-4 font-semibold text-foreground hover:text-primary">{asteroid.name}</td>
                        <td className="p-4 text-center">
                          <div className="flex flex-col items-center gap-2">
                            <Badge className={`${riskBadgeClass} text-lg px-3 py-1`}>
                              {riskPercentage}%
                            </Badge>
                            <span className="text-xs text-muted-foreground">{riskLabel}</span>
                          </div>
                        </td>
                        <td className="p-4 text-muted-foreground">{asteroid.closeApproach}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </PageShell>
  );
}
