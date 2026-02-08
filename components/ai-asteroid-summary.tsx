'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { generateAsteroidSummary, generateAsteroidPersonality } from '@/lib/asteroid-utils';
import { Brain } from 'lucide-react';

interface AISummaryProps {
  asteroid: any;
}

export function AISummary({ asteroid }: AISummaryProps) {
  const [mounted, setMounted] = useState(false);
  const [summary, setSummary] = useState('');
  const [personality, setPersonality] = useState<any>(null);
  
  useEffect(() => {
    // Only generate summary on client side
    const newSummary = generateAsteroidSummary(asteroid);
    const newPersonality = generateAsteroidPersonality(asteroid);
    setSummary(newSummary);
    setPersonality(newPersonality);
    setMounted(true);
  }, [asteroid]);

  if (!mounted || !personality) {
    return null;
  }

  // Parse the summary for better formatting
  const lines = summary.split('\n\n');

  return (
    <Card className="rounded-xl border-border/50">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" />
          <div>
            <CardTitle className="text-lg">AI-Generated Profile</CardTitle>
            <CardDescription>Intelligent asteroid analysis</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3 text-sm leading-relaxed">
          {lines.map((paragraph, idx) => (
            <div key={idx}>
              {paragraph.startsWith('**') ? (
                <h3 className="text-base font-semibold text-primary">{paragraph.replace(/\*\*/g, '')}</h3>
              ) : (
                <p className="text-foreground/80">{paragraph}</p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 p-3">
          <span className="text-2xl">{personality.emoji}</span>
          <div>
            <p className="font-semibold text-primary">{personality.name}</p>
            <p className="text-xs text-foreground/60">{personality.description}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
