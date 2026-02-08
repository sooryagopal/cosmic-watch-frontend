'use client';

import { useState } from 'react';
import { PageShell } from '@/components/page-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AISummary } from '@/components/ai-summary';
import { 
  Brain, Search, Sparkles, Wand2, MessageSquare, AlertTriangle, 
  TrendingUp, Target, RefreshCw 
} from 'lucide-react';

interface AsteroidData {
  name: string;
  velocity: number;
  missDistance: number;
  diameter: number;
  riskLevel: 'High' | 'Medium' | 'Low';
  closeApproach: string;
}

const sampleAsteroids: AsteroidData[] = [
  { name: 'Apophis', velocity: 30.7, missDistance: 0.031, diameter: 370, riskLevel: 'High', closeApproach: '2026-02-20' },
  { name: '2024 NX7', velocity: 18.5, missDistance: 0.042, diameter: 280, riskLevel: 'High', closeApproach: '2026-02-15' },
  { name: '2024 GT3', velocity: 12.3, missDistance: 0.089, diameter: 150, riskLevel: 'Medium', closeApproach: '2026-02-18' },
  { name: '2024 BC2', velocity: 15.2, missDistance: 0.156, diameter: 95, riskLevel: 'Low', closeApproach: '2026-02-22' },
];

export default function AIAnalysisPage() {
  const [search, setSearch] = useState('');
  const [selectedAsteroid, setSelectedAsteroid] = useState<AsteroidData>(sampleAsteroids[0]);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefreshAll = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <PageShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-br from-primary/20 to-purple-600/20 border border-primary/20">
            <Brain className="h-10 w-10 text-blue-400" />
            <Sparkles className="h-8 w-8 text-purple-400" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent">
            AI Asteroid Analysis
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Get human-readable, story-style explanations of asteroid data using advanced AI analysis. 
            Perfect for understanding complex space objects in relatable terms.
          </p>
          
          <div className="flex items-center justify-center gap-4 mt-6">
            <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-400">
              <Wand2 className="h-3 w-3 mr-1" />
              AI-Powered
            </Badge>
            <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-500/15 dark:text-purple-400">
              <MessageSquare className="h-3 w-3 mr-1" />
              Human-Friendly
            </Badge>
            <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200 dark:bg-green-500/15 dark:text-green-400">
              <Target className="h-3 w-3 mr-1" />
              Real Data
            </Badge>
          </div>
        </div>

        {/* Feature Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: 'Story Summaries', value: '∞', description: 'Unique AI-generated explanations', icon: MessageSquare, color: 'blue' },
            { title: 'Size Comparisons', value: '20+', description: 'Relatable size references', icon: TrendingUp, color: 'purple' },
            { title: 'Risk Analysis', value: 'Smart', description: 'Context-aware risk stories', icon: AlertTriangle, color: 'amber' },
          ].map((stat) => (
            <Card key={stat.title} className="text-center rounded-xl border-border/50 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 transition-all">
              <CardContent className="p-6">
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4 ${
                  stat.color === 'blue' ? 'bg-blue-100 dark:bg-blue-500/15' :
                  stat.color === 'purple' ? 'bg-purple-100 dark:bg-purple-500/15' :
                  'bg-amber-100 dark:bg-amber-500/15'
                }`}>
                  <stat.icon className={`h-6 w-6 ${
                    stat.color === 'blue' ? 'text-blue-600 dark:text-blue-400' :
                    stat.color === 'purple' ? 'text-purple-600 dark:text-purple-400' :
                    'text-amber-600 dark:text-amber-400'
                  }`} />
                </div>
                <h3 className="font-semibold text-lg text-foreground">{stat.title}</h3>
                <p className="text-3xl font-bold text-primary my-2">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Asteroid Selector */}
        <Card className="rounded-xl border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5 text-primary" />
              Select Asteroid for AI Analysis
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefreshAll}
                className="ml-auto hover:bg-blue-50 dark:hover:bg-blue-500/10"
              >
                <RefreshCw className="h-4 w-4 mr-1" />
                Regenerate All
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {sampleAsteroids.map((asteroid) => (
                <Button
                  key={asteroid.name}
                  variant={selectedAsteroid.name === asteroid.name ? "default" : "outline"}
                  onClick={() => setSelectedAsteroid(asteroid)}
                  className={`p-4 h-auto flex flex-col items-start text-left ${
                    selectedAsteroid.name === asteroid.name 
                      ? 'bg-primary text-primary-foreground' 
                      : 'hover:bg-accent'
                  }`}
                >
                  <div className="font-medium text-base mb-1">{asteroid.name}</div>
                  <div className="text-xs opacity-75">
                    {asteroid.diameter}m • {asteroid.velocity}km/s
                  </div>
                  <Badge 
                    variant="secondary" 
                    className={`mt-2 text-xs ${
                      asteroid.riskLevel === 'High' ? 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400' :
                      asteroid.riskLevel === 'Medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400' :
                      'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400'
                    }`}
                  >
                    {asteroid.riskLevel} Risk
                  </Badge>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* AI Analysis Results */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Full AI Summary */}
          <div key={`full-${refreshKey}`}>
            <AISummary
              asteroid={selectedAsteroid}
              variant="full"
            />
          </div>
          
          {/* Compact AI Summary */}
          <div className="space-y-6">
            <div key={`compact-${refreshKey}`}>
              <AISummary
                asteroid={selectedAsteroid}
                variant="compact"
              />
            </div>
            
            {/* Technical Details */}
            <Card className="bg-card rounded-xl border-border/50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Target className="h-5 w-5 text-muted-foreground" />
                  Technical Parameters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Name:</span>
                      <span className="font-medium">{selectedAsteroid.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Diameter:</span>
                      <span className="font-medium">{selectedAsteroid.diameter}m</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Velocity:</span>
                      <span className="font-medium">{selectedAsteroid.velocity} km/s</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Miss Distance:</span>
                      <span className="font-medium">{selectedAsteroid.missDistance} AU</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Risk Level:</span>
                      <Badge variant="outline" className={`text-xs ${
                        selectedAsteroid.riskLevel === 'High' ? 'bg-red-100 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-400' :
                        selectedAsteroid.riskLevel === 'Medium' ? 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400' :
                        'bg-green-100 text-green-700 border-green-200 dark:bg-green-500/15 dark:text-green-400'
                      }`}>
                        {selectedAsteroid.riskLevel}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Close Approach:</span>
                      <span className="font-medium">{selectedAsteroid.closeApproach}</span>
                    </div>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-border/50">
                  <p className="text-xs text-muted-foreground">
                    <strong>Note:</strong> AI summaries are generated using these technical parameters to create human-friendly explanations with contextual comparisons and risk assessments.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Features Showcase */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="rounded-xl border-primary/20 bg-primary/5">
            <CardContent className="p-6 text-center">
              <div className="p-3 rounded-full bg-blue-100 dark:bg-blue-500/15 inline-flex mb-4">
                <MessageSquare className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="font-semibold text-lg mb-2 text-foreground">Story-Style Explanations</h3>
              <p className="text-sm text-muted-foreground">
                Transform technical data into engaging narratives with relatable comparisons and context.
              </p>
            </CardContent>
          </Card>
          
          <Card className="rounded-xl border-purple-500/20 bg-purple-500/5">
            <CardContent className="p-6 text-center">
              <div className="p-3 rounded-full bg-purple-100 dark:bg-purple-500/15 inline-flex mb-4">
                <Sparkles className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="font-semibold text-lg mb-2 text-foreground">Dynamic Content</h3>
              <p className="text-sm text-muted-foreground">
                Each generation creates unique explanations with varied comparisons and story angles.
              </p>
            </CardContent>
          </Card>
          
          <Card className="rounded-xl border-amber-500/20 bg-amber-500/5">
            <CardContent className="p-6 text-center">
              <div className="p-3 rounded-full bg-amber-100 dark:bg-amber-500/15 inline-flex mb-4">
                <Brain className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
              <h3 className="font-semibold text-lg mb-2 text-foreground">Smart Risk Context</h3>
              <p className="text-sm text-muted-foreground">
                Adapts tone and emphasis based on actual risk levels and technical parameters.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageShell>
  );
}