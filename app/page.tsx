'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Header } from '@/components/header';
import { AsteroidGrid } from '@/components/asteroid-grid';
import { OrbitalPlayground } from '@/components/orbital-playground';
import { CommunityWatchlist } from '@/components/community-watchlist';
import { RiskOverview } from '@/components/risk-overview';
import { AISummary } from '@/components/ai-asteroid-summary';
import { ImpactSimulator } from '@/components/impact-simulator';
import { SmartAlerts } from '@/components/smart-alerts';
import { PersonalityCard } from '@/components/personality-card';
import { ExplainableAIPanel } from '@/components/explainable-ai-panel';
import { AsteroidTwin } from '@/components/asteroid-twin';
import { ConfidenceMeter, SafetyBanner } from '@/components/confidence-meter';
import { CitizenScientist } from '@/components/citizen-scientist';
import { AsteroidDetailHeader } from '@/components/asteroid-detail-header';
import { AsteroidRiskTimeline } from '@/components/asteroid-risk-timeline';
import { AsteroidChatbot } from '@/components/asteroid-chatbot';
import { updateAsteroidTrends, TrendAlert } from '@/lib/smart-alerts';
import { Button } from '@/components/ui/button';
import { Home, Eye, Bell, Orbit, Users, LogIn } from 'lucide-react';

export default function Page() {
  const [selectedAsteroid, setSelectedAsteroid] = useState<any | null>(null);
  const [simulationMode, setSimulationMode] = useState<boolean>(false);
  const [watchlist, setWatchlist] = useState<any[]>([]);
  const [asteroids, setAsteroids] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [smartAlerts, setSmartAlerts] = useState<TrendAlert[]>([]);

  // Fetch asteroid data and monitor trends
  useEffect(() => {
    const fetchAsteroids = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('http://localhost:5001/api/asteroids');
        const data = await response.json();
        const fetchedAsteroids = data.asteroids || [];
        setAsteroids(fetchedAsteroids);
        
        // Update trend monitoring with new asteroid data
        if (fetchedAsteroids.length > 0) {
          const newAlerts = updateAsteroidTrends(fetchedAsteroids);
          if (newAlerts.length > 0) {
            setSmartAlerts(prev => [...newAlerts, ...prev].slice(0, 100));
          }
        }
      } catch (error) {
        console.error('Failed to fetch asteroids:', error);
        setAsteroids([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAsteroids();
    const interval = setInterval(fetchAsteroids, 300000); // Refresh every 5 minutes
    return () => clearInterval(interval);
  }, []);

  const handleAddToWatchlist = (asteroid: any) => {
    setWatchlist((prev) => {
      const exists = prev.find((a) => a.id === asteroid.id);
      if (exists) {
        return prev.filter((a) => a.id !== asteroid.id);
      }
      return [...prev, asteroid];
    });
  };

  const handleAsteroidSelect = (asteroid: any) => {
    setSelectedAsteroid(asteroid);
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Hero gradient — subtle deep-blue to transparent */}
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(59,130,246,0.12),transparent)]" />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-14">

        {/* ── Navigation Cards ── */}
        <section className="text-center space-y-6">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Explore Cosmic Watch</h2>
            <p className="text-muted-foreground text-sm max-w-lg mx-auto">
              Real-time monitoring and risk assessment of Near-Earth Objects
            </p>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 max-w-3xl mx-auto">
            <Link href="/dashboard" className="group">
              <div className="flex flex-col items-center gap-3 rounded-xl border border-border/60 bg-card p-5 transition-all duration-200 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
                <Home className="h-6 w-6 text-primary opacity-80 group-hover:opacity-100 transition-opacity" />
                <div>
                  <h3 className="text-sm font-semibold">Dashboard</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Analytics</p>
                </div>
              </div>
            </Link>
            
            <Link href="/watchlist" className="group">
              <div className="flex flex-col items-center gap-3 rounded-xl border border-border/60 bg-card p-5 transition-all duration-200 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
                <Eye className="h-6 w-6 text-primary opacity-80 group-hover:opacity-100 transition-opacity" />
                <div>
                  <h3 className="text-sm font-semibold">Watchlist</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Tracked</p>
                </div>
              </div>
            </Link>
            
            <Link href="/alerts" className="group">
              <div className="flex flex-col items-center gap-3 rounded-xl border border-border/60 bg-card p-5 transition-all duration-200 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
                <Bell className="h-6 w-6 text-primary opacity-80 group-hover:opacity-100 transition-opacity" />
                <div>
                  <h3 className="text-sm font-semibold">Alerts</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Notifications</p>
                </div>
              </div>
            </Link>
            
            <Link href="/orbit" className="group">
              <div className="flex flex-col items-center gap-3 rounded-xl border border-border/60 bg-card p-5 transition-all duration-200 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
                <Orbit className="h-6 w-6 text-primary opacity-80 group-hover:opacity-100 transition-opacity" />
                <div>
                  <h3 className="text-sm font-semibold">Orbit View</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">3D Scene</p>
                </div>
              </div>
            </Link>
            
            <Link href="/community" className="group">
              <div className="flex flex-col items-center gap-3 rounded-xl border border-border/60 bg-card p-5 transition-all duration-200 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
                <Users className="h-6 w-6 text-primary opacity-80 group-hover:opacity-100 transition-opacity" />
                <div>
                  <h3 className="text-sm font-semibold">Community</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Discussions</p>
                </div>
              </div>
            </Link>
          </div>

          <div className="flex justify-center gap-3 pt-2">
            <Link href="/login">
              <Button variant="outline" className="h-10 px-6">
                <LogIn className="h-4 w-4 mr-2" />
                Sign In
              </Button>
            </Link>
            <Link href="/signup">
              <Button className="h-10 px-6">
                Get Started
              </Button>
            </Link>
          </div>
        </section>

        {/* ── Risk Overview ── */}
        <section>
          <RiskOverview asteroids={asteroids} isLoading={isLoading} />
        </section>

        {/* ── Safety Confidence Banner ── */}
        {asteroids.length > 0 && (
          <section>
            <SafetyBanner asteroids={asteroids} />
          </section>
        )}

        {/* ── Main Content Grid ── */}
        <section className="grid gap-8 lg:grid-cols-3">
          {/* Asteroid list — left 2 cols */}
          <div className="lg:col-span-2 space-y-6">
            <AsteroidGrid
              asteroids={asteroids}
              selectedAsteroid={selectedAsteroid}
              onSelectAsteroid={handleAsteroidSelect}
              onAddToWatchlist={handleAddToWatchlist}
              isWatching={(asteroid) => watchlist.some((a) => a.id === asteroid.id)}
              isLoading={isLoading}
            />
          </div>

          {/* Sidebar — right col */}
          <aside className="space-y-6">
            <SmartAlerts />
            
            {selectedAsteroid ? (
              <div className="space-y-6">
                {/* Enhanced detail header */}
                <AsteroidDetailHeader 
                  asteroid={selectedAsteroid}
                  isWatching={watchlist.some((a) => a.id === selectedAsteroid.id)}
                  onToggleWatch={() => handleAddToWatchlist(selectedAsteroid)}
                />
                
                <AsteroidRiskTimeline asteroid={selectedAsteroid} />
                
                <ExplainableAIPanel asteroid={selectedAsteroid} />
                <AsteroidTwin asteroid={selectedAsteroid} />
                <ConfidenceMeter asteroid={selectedAsteroid} />
                <PersonalityCard asteroid={selectedAsteroid} />
                <OrbitalPlayground
                  asteroid={selectedAsteroid}
                  simulationMode={simulationMode}
                  onSimulationToggle={setSimulationMode}
                />
                <AISummary asteroid={selectedAsteroid} />
                <ImpactSimulator asteroid={selectedAsteroid} />
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-card/60 p-10 text-center">
                <p className="text-sm text-muted-foreground">
                  Select an asteroid to view its analysis, 3D orbit, and impact simulation.
                </p>
              </div>
            )}

            <CitizenScientist asteroidName={selectedAsteroid?.name} />

            <CommunityWatchlist 
              asteroids={asteroids} 
              selectedAsteroid={selectedAsteroid}
              onAsteroidSelect={handleAsteroidSelect}
            />
          </aside>
        </section>

        {/* AI Chatbot - Floating */}
        <AsteroidChatbot asteroidData={asteroids} />
      </div>
    </main>
  );
}
