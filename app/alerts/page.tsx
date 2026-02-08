'use client';

import { useState } from 'react';
import { PageShell } from '@/components/page-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Bell, BellOff, AlertTriangle, Info, CheckCircle2, XCircle, Clock } from 'lucide-react';

interface AlertItem {
  id: string;
  type: 'critical' | 'warning' | 'info' | 'resolved';
  title: string;
  description: string;
  asteroid: string;
  timestamp: string;
  read: boolean;
}

const initialAlerts: AlertItem[] = [
  { id: '1', type: 'critical', title: 'High-Risk Approach Detected', description: 'Apophis trajectory updated — closest approach now 0.031 AU, significantly below safe threshold.', asteroid: 'Apophis', timestamp: '2 hours ago', read: false },
  { id: '2', type: 'critical', title: 'New Hazardous Object Classified', description: '2025 PH2 has been reclassified as potentially hazardous. Diameter 320 m, velocity 25.1 km/s.', asteroid: '2025 PH2', timestamp: '5 hours ago', read: false },
  { id: '3', type: 'warning', title: 'Orbit Uncertainty Increase', description: '2024 NX7 orbit confidence decreased from 98% to 91% after new observations.', asteroid: '2024 NX7', timestamp: '8 hours ago', read: false },
  { id: '4', type: 'warning', title: 'Velocity Change Detected', description: '2024 GT3 velocity increased by 0.8 km/s in the latest tracking pass.', asteroid: '2024 GT3', timestamp: '12 hours ago', read: true },
  { id: '5', type: 'info', title: 'Close Approach Reminder', description: '2024 NX7 closest approach in 8 days. All monitoring systems nominal.', asteroid: '2024 NX7', timestamp: '1 day ago', read: true },
  { id: '6', type: 'info', title: 'New Observation Data', description: 'Fresh astrometric data received for 2024 DF1 from Catalina Sky Survey.', asteroid: '2024 DF1', timestamp: '1 day ago', read: true },
  { id: '7', type: 'resolved', title: '2024 BC2 Cleared Safe', description: 'Updated orbit calculations confirm 2024 BC2 poses no collision risk. Miss distance: 0.156 AU.', asteroid: '2024 BC2', timestamp: '2 days ago', read: true },
  { id: '8', type: 'resolved', title: 'Tracking Anomaly Resolved', description: 'Brief tracking gap for Apophis has been resolved. Full telemetry restored.', asteroid: 'Apophis', timestamp: '3 days ago', read: true },
];

const typeConfig: Record<string, { icon: typeof AlertTriangle; color: string; darkColor: string; badge: string; badgeCls: string }> = {
  critical: { icon: XCircle,       color: 'text-red-600',    darkColor: 'dark:text-red-400',    badge: 'Critical', badgeCls: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-400 dark:border-red-500/30' },
  warning:  { icon: AlertTriangle, color: 'text-amber-600',  darkColor: 'dark:text-amber-400',  badge: 'Warning',  badgeCls: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30' },
  info:     { icon: Info,          color: 'text-blue-600',   darkColor: 'dark:text-blue-400',   badge: 'Info',     badgeCls: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-400 dark:border-blue-500/30' },
  resolved: { icon: CheckCircle2,  color: 'text-emerald-600',darkColor: 'dark:text-emerald-400',badge: 'Resolved', badgeCls: 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30' },
};

export default function AlertsPage() {
  const [alerts, setAlerts] = useState(initialAlerts);
  const [tab, setTab] = useState<'all' | 'critical' | 'warning' | 'info' | 'resolved'>('all');

  const markAllRead = () => setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  const unread = alerts.filter((a) => !a.read).length;

  const filtered = tab === 'all' ? alerts : alerts.filter((a) => a.type === tab);

  return (
    <PageShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
              <Bell className="h-8 w-8 text-primary" />
              Mission Alerts
              {unread > 0 && <span className="text-sm font-medium bg-red-500 text-white rounded-full h-6 min-w-[24px] flex items-center justify-center px-2">{unread}</span>}
            </h1>
            <p className="text-muted-foreground mt-1">Real-time notifications for tracked asteroids</p>
          </div>
          <Button onClick={markAllRead} variant="outline">
            <BellOff className="h-4 w-4 mr-2" />Mark All Read
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(['all', 'critical', 'warning', 'info', 'resolved'] as const).map((t) => (
            <Button
              key={t}
              variant="ghost"
              onClick={() => setTab(t)}
              className={`capitalize text-sm ${tab === t ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-accent'}`}
            >
              {t === 'all' ? `All (${alerts.length})` : `${t} (${alerts.filter((a) => a.type === t).length})`}
            </Button>
          ))}
        </div>

        {/* Alert list */}
        <div className="space-y-3">
          {filtered.map((alert) => {
            const cfg = typeConfig[alert.type];
            const Icon = cfg.icon;
            return (
              <Card key={alert.id} className={`rounded-xl border-border/50 hover:border-primary/20 transition-all ${!alert.read ? 'border-l-2 border-l-primary' : ''}`}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className={`p-2.5 rounded-xl bg-muted/50 ${cfg.color} ${cfg.darkColor} shrink-0 mt-0.5`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className={`font-semibold ${!alert.read ? 'text-foreground' : 'text-muted-foreground'}`}>{alert.title}</h3>
                        <Badge variant="outline" className={`text-xs ${cfg.badgeCls}`}>{cfg.badge}</Badge>
                        <Badge variant="outline" className="text-xs">{alert.asteroid}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{alert.description}</p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground/70"><Clock className="h-3 w-3" />{alert.timestamp}</div>
                    </div>
                    {!alert.read && <span className="h-2.5 w-2.5 rounded-full bg-primary shrink-0 mt-2" />}
                  </div>
                </CardContent>
              </Card>
            );
          })}
          {filtered.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">No alerts in this category.</div>
          )}
        </div>
      </div>
    </PageShell>
  );
}