'use client';

import { useState } from 'react';
import { PageShell } from '@/components/page-shell';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RiskScoreCard } from '@/components/risk-score-card';
import { AISummary } from '@/components/ai-summary';
import { ExplainableAIPanel } from '@/components/explainable-ai-panel';
import { AsteroidTwin } from '@/components/asteroid-twin';
import { ConfidenceMeter, SafetyBanner } from '@/components/confidence-meter';
import { CitizenScientist } from '@/components/citizen-scientist';
import {
  Search, Filter, Target, AlertTriangle, Gauge, TrendingUp, Calendar, ChevronDown, ChevronRight,
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface AsteroidData {
  name: string;
  velocity: number;
  missDistance: number;
  diameter: number;
  riskLevel: 'High' | 'Medium' | 'Low';
  closeApproach: string;
}

const asteroids: AsteroidData[] = [
  { name: '2024 NX7',  velocity: 18.5, missDistance: 0.042, diameter: 280, riskLevel: 'High',   closeApproach: '2026-02-15' },
  { name: '2024 GT3',  velocity: 12.3, missDistance: 0.089, diameter: 150, riskLevel: 'Medium', closeApproach: '2026-02-18' },
  { name: 'Apophis',   velocity: 30.7, missDistance: 0.031, diameter: 370, riskLevel: 'High',   closeApproach: '2026-02-20' },
  { name: '2024 BC2',  velocity: 15.2, missDistance: 0.156, diameter: 95,  riskLevel: 'Low',    closeApproach: '2026-02-22' },
  { name: '2024 DF1',  velocity: 22.8, missDistance: 0.067, diameter: 210, riskLevel: 'Medium', closeApproach: '2026-02-25' },
  { name: '2025 AB1',  velocity: 9.4,  missDistance: 0.210, diameter: 68,  riskLevel: 'Low',    closeApproach: '2026-03-01' },
  { name: '2025 PH2',  velocity: 25.1, missDistance: 0.048, diameter: 320, riskLevel: 'High',   closeApproach: '2026-03-05' },
  { name: '2025 QR9',  velocity: 14.7, missDistance: 0.112, diameter: 125, riskLevel: 'Medium', closeApproach: '2026-03-10' },
];

const riskBadge: Record<string, string> = {
  High:   'bg-red-100 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-400 dark:border-red-500/30',
  Medium: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30',
  Low:    'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30',
};

export default function DashboardPage() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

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
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Mission Dashboard</h1>
          <p className="text-sm text-muted-foreground">Real-time monitoring and analysis of Near-Earth Objects</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: 'Total NEOs Today', value: '8', change: '↑ 12% from yesterday', changeColor: 'text-primary', icon: Target, iconBg: 'bg-blue-500/10', iconColor: 'text-blue-500 dark:text-blue-400' },
            { title: 'Hazardous Objects', value: '3', change: 'Requires monitoring', changeColor: 'text-amber-600 dark:text-amber-400', icon: AlertTriangle, iconBg: 'bg-amber-500/10', iconColor: 'text-amber-600 dark:text-amber-400' },
            { title: 'Closest Approach', value: '0.031 AU', change: 'Apophis on Feb 20', changeColor: 'text-blue-600 dark:text-blue-400', icon: Gauge, iconBg: 'bg-blue-500/10', iconColor: 'text-blue-600 dark:text-blue-400' },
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


        {/* Safety Confidence Banner */}
        <SafetyBanner
          asteroids={asteroids.map((a) => ({
            name: a.name,
            estimated_diameter: { kilometers: { estimated_diameter_max: a.diameter / 1000 } },
            close_approach_data: [{
              relative_velocity: { kilometers_per_second: a.velocity },
              miss_distance: { kilometers: String(a.missDistance * 149597870.7) },
            }],
            is_potentially_hazardous_asteroid: a.riskLevel === 'High',
          }))}
        />

        {/* Featured Risk Analysis with AI Summaries */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-border/50 pb-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground">High-Risk Objects</h2>
              <p className="text-sm text-muted-foreground mt-1">Comprehensive AI-powered analysis</p>
            </div>
            <Badge variant="secondary" className="bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20 px-3 py-1 text-xs font-semibold">
              🤖 AI-Enhanced
            </Badge>
          </div>
          
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {/* Apophis Analysis */}
            <div className="space-y-4">
              <RiskScoreCard 
                asteroid={{
                  name: "Apophis",
                  diameter: 370,
                  velocity: 30.7,
                  missDistance: 0.031,
                  riskLevel: "High"
                }}
                showDetails={true}
                size="lg"
              />
              <AISummary
                asteroid={{
                  name: "Apophis",
                  diameter: 370,
                  velocity: 30.7,
                  missDistance: 0.031,
                  closeApproach: "2026-02-20",
                  riskLevel: "High"
                }}
                variant="compact"
              />
              <ExplainableAIPanel
                asteroid={{
                  name: "Apophis",
                  estimated_diameter: { kilometers: { estimated_diameter_max: 0.37 } },
                  close_approach_data: [{
                    relative_velocity: { kilometers_per_second: 30.7 },
                    miss_distance: { kilometers: String(0.031 * 149597870.7) },
                  }],
                  is_potentially_hazardous_asteroid: true,
                }}
              />
              <AsteroidTwin
                asteroid={{
                  name: "Apophis",
                  estimated_diameter: { kilometers: { estimated_diameter_max: 0.37 } },
                  close_approach_data: [{
                    relative_velocity: { kilometers_per_second: 30.7 },
                    miss_distance: { kilometers: String(0.031 * 149597870.7) },
                  }],
                  is_potentially_hazardous_asteroid: true,
                }}
              />
            </div>

            {/* 2024 NX7 Analysis */}
            <div className="space-y-4">
              <RiskScoreCard 
                asteroid={{
                  name: "2024 NX7",
                  diameter: 280,
                  velocity: 18.5,
                  missDistance: 0.042,
                  riskLevel: "High"
                }}
                showDetails={true}
                size="lg"
              />
              <AISummary
                asteroid={{
                  name: "2024 NX7",
                  diameter: 280,
                  velocity: 18.5,
                  missDistance: 0.042,
                  closeApproach: "2026-02-15",
                  riskLevel: "High"
                }}
                variant="compact"
              />
              <ExplainableAIPanel
                asteroid={{
                  name: "2024 NX7",
                  estimated_diameter: { kilometers: { estimated_diameter_max: 0.28 } },
                  close_approach_data: [{
                    relative_velocity: { kilometers_per_second: 18.5 },
                    miss_distance: { kilometers: String(0.042 * 149597870.7) },
                  }],
                  is_potentially_hazardous_asteroid: true,
                }}
              />
              <AsteroidTwin
                asteroid={{
                  name: "2024 NX7",
                  estimated_diameter: { kilometers: { estimated_diameter_max: 0.28 } },
                  close_approach_data: [{
                    relative_velocity: { kilometers_per_second: 18.5 },
                    miss_distance: { kilometers: String(0.042 * 149597870.7) },
                  }],
                  is_potentially_hazardous_asteroid: true,
                }}
              />
            </div>
          </div>
        </section>

        {/* NEO Data Table */}
        <section>
          <Card className="rounded-xl border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
            <CardHeader className="border-b border-border/50 bg-muted/30">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl font-bold tracking-tight">Near-Earth Objects Registry</CardTitle>
                  <p className="text-xs text-muted-foreground mt-1">Complete catalog of tracked asteroids</p>
                </div>
                <Badge variant="outline" className="text-xs font-mono">{rows.length} / {asteroids.length}</Badge>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <Input 
                    placeholder="Search by name or designation..." 
                    value={search} 
                    onChange={(e) => setSearch(e.target.value)} 
                    className="pl-10 h-11 bg-background/60 border-border/60 focus-visible:ring-primary/20" 
                  />
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="min-w-[150px] h-11 border-border/60 hover:bg-accent/50">
                      <Filter className="h-4 w-4 mr-2" />
                      Risk: {filter}
                      <ChevronDown className="h-4 w-4 ml-auto opacity-50" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-[150px]">
                    {(['All', 'High', 'Medium', 'Low'] as const).map((f) => (
                      <DropdownMenuItem 
                        key={f} 
                        onClick={() => setFilter(f)}
                        className={filter === f ? 'bg-accent' : ''}
                      >
                        {f}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="overflow-x-auto rounded-lg border border-border/50 bg-background/40">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/60 border-b border-border/50">
                      <th className="text-left py-3.5 px-4 text-muted-foreground font-semibold text-[11px] uppercase tracking-wider w-12"></th>
                      {['Designation', 'Risk Score', 'Velocity', 'Miss Dist', 'Diameter', 'Classification', 'Approach Date'].map((h) => (
                        <th key={h} className="text-left py-3.5 px-4 text-muted-foreground font-semibold text-[11px] uppercase tracking-wider whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {rows.map((a) => {
                      const riskScore = Math.round(
                        Math.min(30, (a.diameter / 1000) * 30) + 
                        Math.min(25, Math.pow(a.velocity / 40, 1.5) * 25) + 
                        Math.min(35, Math.pow(0.2 / Math.max(a.missDistance, 0.001), 0.8) * 35) + 
                        (a.riskLevel === 'High' ? 10 : 0)
                      );
                      const scoreColor = 
                        riskScore >= 80 ? 'text-red-600 dark:text-red-400 bg-red-500/10' :
                        riskScore >= 60 ? 'text-orange-600 dark:text-orange-400 bg-orange-500/10' :
                        riskScore >= 35 ? 'text-yellow-600 dark:text-yellow-400 bg-yellow-500/10' :
                        'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10';
                      const isExpanded = expandedRows.has(a.name);

                      return (
                        <>
                          <tr key={a.name} className="hover:bg-accent/50 transition-colors group">
                            <td className="py-4 px-4">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => toggleRow(a.name)}
                                className="h-7 w-7 p-0 hover:bg-primary/10 rounded-md"
                              >
                                <ChevronRight className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`} />
                              </Button>
                            </td>
                            <td className="py-4 px-4 font-semibold text-foreground">{a.name}</td>
                            <td className="py-4 px-4">
                              <span className={`font-mono text-xs font-bold px-2.5 py-1 rounded-md ${scoreColor}`}>
                                {riskScore}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-muted-foreground font-medium">{a.velocity} km/s</td>
                            <td className="py-4 px-4 text-muted-foreground font-medium">{a.missDistance.toFixed(3)} AU</td>
                            <td className="py-4 px-4 text-muted-foreground font-medium">{a.diameter}m</td>
                            <td className="py-4 px-4">
                              <Badge variant="outline" className={`${riskBadge[a.riskLevel]} font-semibold text-[11px] px-2.5 py-0.5`}>
                                {a.riskLevel}
                              </Badge>
                            </td>
                            <td className="py-4 px-4 text-muted-foreground font-medium">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-3.5 w-3.5 opacity-60" />
                                {a.closeApproach}
                              </div>
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr>
                              <td colSpan={8} className="p-0 bg-muted/20 border-t border-border/50">
                                <div className="p-6 space-y-4 bg-gradient-to-b from-muted/10 to-transparent">
                                  <AISummary
                                    asteroid={{
                                      name: a.name,
                                      diameter: a.diameter,
                                      velocity: a.velocity,
                                      missDistance: a.missDistance,
                                      closeApproach: a.closeApproach,
                                      riskLevel: a.riskLevel
                                    }}
                                    variant="inline"
                                  />
                                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                    <ExplainableAIPanel
                                      asteroid={{
                                        name: a.name,
                                        estimated_diameter: { kilometers: { estimated_diameter_max: a.diameter / 1000 } },
                                        close_approach_data: [{
                                          relative_velocity: { kilometers_per_second: a.velocity },
                                          miss_distance: { kilometers: String(a.missDistance * 149597870.7) },
                                        }],
                                        is_potentially_hazardous_asteroid: a.riskLevel === 'High',
                                      }}
                                    />
                                    <AsteroidTwin
                                      asteroid={{
                                        name: a.name,
                                        estimated_diameter: { kilometers: { estimated_diameter_max: a.diameter / 1000 } },
                                        close_approach_data: [{
                                          relative_velocity: { kilometers_per_second: a.velocity },
                                          miss_distance: { kilometers: String(a.missDistance * 149597870.7) },
                                        }],
                                        is_potentially_hazardous_asteroid: a.riskLevel === 'High',
                                      }}
                                    />
                                  </div>
                                  <ConfidenceMeter
                                    asteroid={{
                                      name: a.name,
                                      estimated_diameter: { kilometers: { estimated_diameter_max: a.diameter / 1000 } },
                                      close_approach_data: [{
                                        relative_velocity: { kilometers_per_second: a.velocity },
                                        miss_distance: { kilometers: String(a.missDistance * 149597870.7) },
                                      }],
                                      is_potentially_hazardous_asteroid: a.riskLevel === 'High',
                                    }}
                                  />
                                </div>
                              </td>
                            </tr>
                          )}
                        </>
                      );
                    })}
                    {rows.length === 0 && (
                      <tr>
                        <td colSpan={8} className="py-16 text-center">
                          <div className="flex flex-col items-center gap-3">
                            <div className="h-12 w-12 rounded-full bg-muted/50 flex items-center justify-center">
                              <Search className="h-5 w-5 text-muted-foreground/50" />
                            </div>
                            <div className="space-y-1">
                              <p className="text-sm font-medium text-foreground">No asteroids found</p>
                              <p className="text-xs text-muted-foreground">Try adjusting your search or filter criteria</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Citizen Scientist Mode */}
        <section>
          <CitizenScientist />
        </section>
      </div>
    </PageShell>
  );
}