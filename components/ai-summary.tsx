'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Brain, Sparkles, MessageSquare, RefreshCw, Copy, Check } from 'lucide-react';
import { generateAsteroidSummary, generateShortSummary, generateImpactScenario, type AsteroidData } from '@/lib/ai-summary-generator';
import { useState } from 'react';

interface AISummaryProps {
  asteroid: {
    name: string;
    diameter: number;
    velocity: number;
    missDistance: number;
    closeApproach: string;
    riskLevel?: 'High' | 'Medium' | 'Low';
  };
  variant?: 'full' | 'compact' | 'inline';
}

export function AISummary({ asteroid, variant = 'full' }: AISummaryProps) {
  const [summaryType, setSummaryType] = useState<'story' | 'short' | 'impact'>('story');
  const [copied, setCopied] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const asteroidData: AsteroidData = {
    name: asteroid.name,
    diameter: asteroid.diameter,
    velocity: asteroid.velocity,
    missDistance: asteroid.missDistance,
    closeApproach: asteroid.closeApproach,
    riskLevel: asteroid.riskLevel
  };

  const getSummary = () => {
    // Add refreshKey to force regeneration with different random choices
    const seed = refreshKey;
    switch (summaryType) {
      case 'short':
        return generateShortSummary(asteroidData);
      case 'impact':
        return generateImpactScenario(asteroidData);
      default:
        return generateAsteroidSummary(asteroidData);
    }
  };

  const summary = getSummary();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text');
    }
  };

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  if (variant === 'inline') {
    return (
      <div className="p-3 bg-primary/5 rounded-xl border border-primary/15">
        <div className="flex items-start gap-2">
          <Brain className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm text-foreground leading-relaxed">{summary}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            className="h-6 w-6 p-0 shrink-0 hover:bg-blue-100 dark:hover:bg-blue-500/10"
            title="Generate new summary"
          >
            <RefreshCw className="h-3 w-3" />
          </Button>
        </div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <Card className="rounded-xl border-border/50 bg-card">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-blue-100 dark:bg-blue-500/15">
              <Brain className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-sm font-medium text-foreground">AI Analysis</span>
            <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-500/15 dark:text-purple-400 dark:border-purple-500/30 text-xs">
              <Sparkles className="h-3 w-3 mr-1" />
              Generated
            </Badge>
          </div>
          
          <p className="text-sm text-muted-foreground leading-relaxed">{summary}</p>
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              className="h-7 px-2 text-xs hover:bg-blue-100 dark:hover:bg-blue-500/10"
            >
              <RefreshCw className="h-3 w-3 mr-1" />
              Regenerate
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="h-7 px-2 text-xs hover:bg-purple-100 dark:hover:bg-purple-500/10"
            >
              {copied ? <Check className="h-3 w-3 mr-1" /> : <Copy className="h-3 w-3 mr-1" />}
              {copied ? 'Copied!' : 'Copy'}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Full variant
  return (
    <Card className="rounded-xl border-border/50 bg-card">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 shadow-sm">
            <Brain className="h-5 w-5 text-white" />
          </div>
          AI Story Summary
          <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-500/15 dark:text-purple-400 dark:border-purple-500/30 ml-auto">
            <Sparkles className="h-3 w-3 mr-1" />
            AI Generated
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Summary Type Selector */}
        <div className="flex items-center gap-1 p-1 bg-muted/50 rounded-lg">
          {[
            { key: 'story', label: 'Story', icon: MessageSquare },
            { key: 'short', label: 'Brief', icon: Sparkles },
            { key: 'impact', label: 'Impact', icon: Brain }
          ].map(({ key, label, icon: Icon }) => (
            <Button
              key={key}
              variant={summaryType === key ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setSummaryType(key as any)}
              className={`flex-1 h-8 text-xs ${
                summaryType === key 
                  ? 'bg-primary text-primary-foreground shadow-sm' 
                  : 'hover:bg-accent'
              }`}
            >
              <Icon className="h-3 w-3 mr-1" />
              {label}
            </Button>
          ))}
        </div>

        {/* AI Summary */}
        <div className="p-4 bg-muted/30 rounded-xl border border-border/50">
          <p className="text-sm text-foreground leading-relaxed italic">
            "{summary}"
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between">
          <div className="text-xs text-muted-foreground flex items-center gap-1">
            <Sparkles className="h-3 w-3" />
            Powered by AI analysis
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              className="h-8 px-3 text-xs hover:bg-blue-50 dark:hover:bg-blue-500/10 hover:border-blue-300"
            >
              <RefreshCw className="h-3 w-3 mr-1" />
              Regenerate
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              className="h-8 px-3 text-xs hover:bg-purple-50 dark:hover:bg-purple-500/10 hover:border-purple-300"
            >
              {copied ? <Check className="h-3 w-3 mr-1" /> : <Copy className="h-3 w-3 mr-1" />}
              {copied ? 'Copied!' : 'Copy'}
            </Button>
          </div>
        </div>

        {/* Technical Note */}
        <div className="text-xs text-muted-foreground bg-muted/30 p-3 rounded-xl border border-border/50">
          <strong>How it works:</strong> Our AI analyzes size, speed, distance, and risk factors to create human-friendly explanations with relatable comparisons and contextual information.
        </div>
      </CardContent>
    </Card>
  );
}