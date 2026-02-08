'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  TrendingUp, TrendingDown, Zap, Target, AlertTriangle, 
  CheckCircle, Clock, Brain, Activity, Eye, X
} from 'lucide-react';
import { smartAlertSystem, TrendAlert, formatDistance, formatVelocity } from '@/lib/smart-alerts';

interface SmartAlertsProps {
  className?: string;
}

export function SmartAlerts({ className }: SmartAlertsProps) {
  const [alerts, setAlerts] = useState<TrendAlert[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    // Load alerts from smart alert system
    const loadAlerts = () => {
      const systemAlerts = smartAlertSystem.getAlerts();
      const unread = smartAlertSystem.getUnreadCount();
      
      setAlerts(systemAlerts);
      setUnreadCount(unread);
    };

    loadAlerts();
    
    // Refresh alerts every 30 seconds
    const interval = setInterval(loadAlerts, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAsRead = (alertId: string) => {
    smartAlertSystem.markAsRead(alertId);
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, isRead: true } : alert
    ));
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const handleMarkAllAsRead = () => {
    smartAlertSystem.markAllAsRead();
    setAlerts(prev => prev.map(alert => ({ ...alert, isRead: true })));
    setUnreadCount(0);
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'risk_increasing': return <TrendingUp className="w-4 h-4" />;
      case 'distance_decreasing': return <Target className="w-4 h-4" />;
      case 'velocity_increasing': return <Zap className="w-4 h-4" />;
      case 'combined_threat': return <AlertTriangle className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500/15 text-red-400 border-red-500/30';
      case 'high': return 'bg-orange-500/15 text-orange-400 border-orange-500/30';
      case 'medium': return 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30';
      case 'low': return 'bg-blue-500/15 text-blue-400 border-blue-500/30';
      default: return 'bg-gray-500/15 text-gray-400 border-gray-500/30';
    }
  };

  const formatTrendValue = (type: string, value: number) => {
    switch (type) {
      case 'risk_increasing': return `${value.toFixed(1)}/100`;
      case 'distance_decreasing': return formatDistance(value);
      case 'velocity_increasing': return formatVelocity(value);
      default: return value.toString();
    }
  };

  const formatTimeAgo = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'just now';
  };

  const filterAlerts = (filterType: string) => {
    switch (filterType) {
      case 'unread': return alerts.filter(a => !a.isRead);
      case 'critical': return alerts.filter(a => a.severity === 'critical' || a.severity === 'high');
      case 'trends': return alerts.filter(a => a.type === 'risk_increasing' || a.type === 'distance_decreasing');
      default: return alerts;
    }
  };

  const filteredAlerts = filterAlerts(activeTab);

  return (
    <Card className={`rounded-2xl border-2 border-border/50 shadow-lg backdrop-blur-sm ${className}`}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-sm shadow-lg">
              <Brain className="h-6 w-6 text-purple-400" />
            </div>
            <div>
              <div className="text-xl font-bold tracking-tight">Smart Alert Logic</div>
              <div className="text-sm text-muted-foreground font-normal mt-0.5">
                Trend-Based Intelligence System
              </div>
            </div>
          </CardTitle>
          
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Badge 
                variant="destructive" 
                className="animate-pulse px-2.5 py-1 text-xs font-semibold shadow-lg"
              >
                {unreadCount} new
              </Badge>
            )}
            {alerts.length > 0 && (
              <Button 
                size="sm" 
                variant="outline" 
                onClick={handleMarkAllAsRead}
                className="text-xs h-8 px-3 hover:bg-emerald-500/10 hover:border-emerald-500/50 hover:text-emerald-400 transition-all"
              >
                <CheckCircle className="w-3.5 h-3.5 mr-1.5" />
                Mark All Read
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Philosophy Statement - Enhanced */}
        <div className="p-5 bg-gradient-to-r from-purple-950/50 via-purple-900/20 to-transparent rounded-2xl border-2 border-purple-500/20 backdrop-blur-sm shadow-lg">
          <div className="flex items-start gap-4">
            <div className="p-2 rounded-lg bg-purple-500/10 backdrop-blur-sm shrink-0">
              <Brain className="h-5 w-5 text-purple-400" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-purple-300 mb-2">
                Intelligent Threat Detection
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                "We don't just alert on distance, we alert on changing risk trends." 
                Our AI monitors patterns over time to identify escalating threats before they become critical.
              </p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 p-1 bg-slate-900/50 backdrop-blur-sm">
            <TabsTrigger value="all" className="flex items-center gap-1.5 text-xs data-[state=active]:bg-slate-800">
              <Activity className="w-3.5 h-3.5" />
              All
            </TabsTrigger>
            <TabsTrigger value="unread" className="flex items-center gap-1.5 text-xs data-[state=active]:bg-slate-800">
              <Eye className="w-3.5 h-3.5" />
              Unread
              {unreadCount > 0 && (
                <Badge variant="destructive" className="text-[10px] h-4 px-1.5 ml-1">
                  {unreadCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="critical" className="flex items-center gap-1.5 text-xs data-[state=active]:bg-slate-800">
              <AlertTriangle className="w-3.5 h-3.5" />
              Priority
            </TabsTrigger>
            <TabsTrigger value="trends" className="flex items-center gap-1.5 text-xs data-[state=active]:bg-slate-800">
              <TrendingUp className="w-3.5 h-3.5" />
              Trends
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-4">
            <div className="space-y-3">
              {filteredAlerts.length === 0 ? (
                <div className="text-center p-12 rounded-2xl bg-gradient-to-b from-slate-900/50 to-transparent border-2 border-dashed border-border/30">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-purple-500/10 flex items-center justify-center">
                    <Brain className="w-8 h-8 text-purple-400 opacity-50" />
                  </div>
                  <p className="text-sm font-semibold text-foreground mb-1">
                    {activeTab === 'unread' ? 'No unread alerts' :
                     activeTab === 'critical' ? 'No critical alerts' :
                     activeTab === 'trends' ? 'No trend alerts detected' :
                     'No alerts detected'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Smart alerts will appear here as we detect changing risk patterns
                  </p>
                </div>
              ) : (
                filteredAlerts.map((alert) => (
                  <Card 
                    key={alert.id} 
                    className={`rounded-xl border-2 transition-all hover:border-primary/30 hover:shadow-lg backdrop-blur-sm ${
                      !alert.isRead 
                        ? 'ring-2 ring-purple-500/30 border-purple-500/30 bg-gradient-to-r from-purple-950/20 to-transparent' 
                        : 'border-border/50 hover:bg-slate-900/30'
                    }`}
                  >
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-4 flex-1">
                          <div className={`p-3 rounded-xl ${getSeverityColor(alert.severity)} shadow-lg backdrop-blur-sm`}>
                            {getAlertIcon(alert.type)}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                              <h4 className="text-sm font-bold text-foreground">
                                {alert.title}
                              </h4>
                              {!alert.isRead && (
                                <Badge variant="secondary" className="text-[10px] px-2 py-0.5 bg-purple-500/20 text-purple-300 border-purple-500/30">
                                  NEW
                                </Badge>
                              )}
                              <Badge 
                                variant={alert.severity === 'critical' || alert.severity === 'high' ? 'destructive' : 'secondary'}
                                className="text-[10px] px-2 py-0.5 font-bold"
                              >
                                {alert.severity.toUpperCase()}
                              </Badge>
                            </div>
                            
                            <p className="text-sm text-foreground mb-2 font-semibold">
                              {alert.asteroidName}
                            </p>
                            
                            <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                              {alert.description}
                            </p>
                            
                            {/* Trend Data - Enhanced */}
                            <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/30 backdrop-blur-sm">
                              <div className="grid grid-cols-2 gap-4 text-xs">
                                <div className="space-y-1">
                                  <div className="text-muted-foreground font-medium">Previous</div>
                                  <div className="font-bold text-white text-sm">
                                    {formatTrendValue(alert.type, alert.trendData.previous)}
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  <div className="text-muted-foreground font-medium">Current</div>
                                  <div className="font-bold text-white text-sm">
                                    {formatTrendValue(alert.type, alert.trendData.current)}
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  <div className="text-muted-foreground font-medium">Change</div>
                                  <div className={`font-bold flex items-center gap-1.5 text-sm ${
                                    alert.trendData.change > 0 ? 'text-red-400' : 'text-green-400'
                                  }`}>
                                    {alert.trendData.change > 0 ? (
                                      <TrendingUp className="w-4 h-4" />
                                    ) : (
                                      <TrendingDown className="w-4 h-4" />
                                    )}
                                    {alert.trendData.changePercent > 0 ? '+' : ''}
                                    {alert.trendData.changePercent.toFixed(1)}%
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  <div className="text-muted-foreground font-medium">Timespan</div>
                                  <div className="font-bold text-white text-sm">
                                    {alert.trendData.timespan}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex flex-col items-end gap-3">
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            {formatTimeAgo(alert.timestamp)}
                          </div>
                          
                          {!alert.isRead && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleMarkAsRead(alert.id)}
                              className="h-8 w-8 p-0 hover:bg-emerald-500/10 hover:text-emerald-400"
                              title="Mark as read"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Intelligence Summary - Enhanced */}
        {alerts.length > 0 && (
          <div className="mt-6 pt-6 border-t-2 border-border/30">
            <h4 className="text-sm font-bold text-center mb-4 text-muted-foreground">Intelligence Summary</h4>
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-gradient-to-b from-purple-950/30 to-transparent border-2 border-purple-500/20 backdrop-blur-sm text-center">
                <div className="text-2xl font-bold text-purple-400 mb-1">
                  {alerts.filter(a => a.type === 'risk_increasing').length}
                </div>
                <div className="text-xs text-muted-foreground font-medium">Risk Trends</div>
              </div>
              <div className="p-4 rounded-xl bg-gradient-to-b from-blue-950/30 to-transparent border-2 border-blue-500/20 backdrop-blur-sm text-center">
                <div className="text-2xl font-bold text-blue-400 mb-1">
                  {alerts.filter(a => a.type === 'distance_decreasing').length}
                </div>
                <div className="text-xs text-muted-foreground font-medium">Approach Trends</div>
              </div>
              <div className="p-4 rounded-xl bg-gradient-to-b from-red-950/30 to-transparent border-2 border-red-500/20 backdrop-blur-sm text-center">
                <div className="text-2xl font-bold text-red-400 mb-1">
                  {alerts.filter(a => a.severity === 'critical').length}
                </div>
                <div className="text-xs text-muted-foreground font-medium">Critical Alerts</div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}