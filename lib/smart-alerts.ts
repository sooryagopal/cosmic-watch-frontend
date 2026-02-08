// Smart Alert Logic - Trend-Based Intelligence
// We don't just alert on distance, we alert on changing risk trends.

import { calculateXRiskIndex } from './asteroid-utils';

export interface AsteroidSnapshot {
  id: string;
  name: string;
  timestamp: number;
  riskScore: number;
  distance: number; // in kilometers
  velocity: number; // in km/s
  diameter: number; // in meters
  isApproaching: boolean;
}

export interface TrendAlert {
  id: string;
  asteroidId: string;
  asteroidName: string;
  type: 'risk_increasing' | 'distance_decreasing' | 'velocity_increasing' | 'combined_threat';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  trendData: {
    current: number;
    previous: number;
    change: number;
    changePercent: number;
    timespan: string;
  };
  timestamp: number;
  isRead: boolean;
}

class SmartAlertSystem {
  private static instance: SmartAlertSystem;
  private snapshots: Map<string, AsteroidSnapshot[]> = new Map();
  private alerts: TrendAlert[] = [];
  private readonly STORAGE_KEY = 'smart_alerts_data';
  private readonly MAX_SNAPSHOTS = 50; // Keep last 50 snapshots per asteroid
  private readonly MIN_SNAPSHOTS_FOR_TREND = 3; // Need at least 3 data points

  private constructor() {
    this.loadFromStorage();
  }

  static getInstance(): SmartAlertSystem {
    if (!SmartAlertSystem.instance) {
      SmartAlertSystem.instance = new SmartAlertSystem();
    }
    return SmartAlertSystem.instance;
  }

  private loadFromStorage() {
    if (typeof window === 'undefined') return;
    
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      try {
        const data = JSON.parse(stored);
        this.snapshots = new Map(data.snapshots || []);
        this.alerts = data.alerts || [];
      } catch (error) {
        console.warn('Failed to load smart alerts data:', error);
      }
    }
  }

  private saveToStorage() {
    if (typeof window === 'undefined') return;
    
    try {
      const data = {
        snapshots: Array.from(this.snapshots.entries()),
        alerts: this.alerts
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.warn('Failed to save smart alerts data:', error);
    }
  }

  // Create snapshot of current asteroid state
  createSnapshot(asteroid: any): AsteroidSnapshot {
    const riskData = calculateXRiskIndex(asteroid);
    const closeApproach = asteroid.close_approach_data?.[0];
    
    return {
      id: asteroid.id,
      name: asteroid.name || asteroid.designation || 'Unknown',
      timestamp: Date.now(),
      riskScore: riskData.score,
      distance: parseFloat(closeApproach?.miss_distance?.kilometers || 0),
      velocity: parseFloat(closeApproach?.relative_velocity?.kilometers_per_second || 0),
      diameter: asteroid.estimated_diameter?.meters?.estimated_diameter_max || 0,
      isApproaching: closeApproach ? new Date(closeApproach.close_approach_date) > new Date() : false
    };
  }

  // Add snapshot and analyze trends
  addSnapshot(asteroid: any): TrendAlert[] {
    const snapshot = this.createSnapshot(asteroid);
    const asteroidId = snapshot.id;
    
    if (!this.snapshots.has(asteroidId)) {
      this.snapshots.set(asteroidId, []);
    }
    
    const history = this.snapshots.get(asteroidId)!;
    history.push(snapshot);
    
    // Keep only recent snapshots
    if (history.length > this.MAX_SNAPSHOTS) {
      history.shift();
    }
    
    // Analyze trends and generate alerts
    const newAlerts = this.analyzeTrends(asteroidId, history);
    
    this.saveToStorage();
    return newAlerts;
  }

  private analyzeTrends(asteroidId: string, history: AsteroidSnapshot[]): TrendAlert[] {
    if (history.length < this.MIN_SNAPSHOTS_FOR_TREND) {
      return [];
    }

    const alerts: TrendAlert[] = [];
    const latest = history[history.length - 1];
    const previous = history[history.length - 2];
    const older = history[history.length - 3];

    // Calculate time differences for trend context
    const recentTimespan = this.formatTimespan(latest.timestamp - previous.timestamp);
    const trendTimespan = this.formatTimespan(latest.timestamp - older.timestamp);

    // 1. Risk Score Increasing Trend
    if (latest.riskScore > previous.riskScore && previous.riskScore > older.riskScore) {
      const riskIncrease = latest.riskScore - older.riskScore;
      const riskPercent = ((latest.riskScore - older.riskScore) / older.riskScore) * 100;
      
      if (riskIncrease >= 5) { // Significant risk increase
        alerts.push({
          id: `risk_${asteroidId}_${Date.now()}`,
          asteroidId,
          asteroidName: latest.name,
          type: 'risk_increasing',
          severity: this.calculateSeverity('risk', riskIncrease, latest.riskScore),
          title: '📈 Risk Score Trending Higher',
          description: `Risk assessment has increased consistently over ${trendTimespan}. Current threat level is rising.`,
          trendData: {
            current: latest.riskScore,
            previous: older.riskScore,
            change: riskIncrease,
            changePercent: riskPercent,
            timespan: trendTimespan
          },
          timestamp: Date.now(),
          isRead: false
        });
      }
    }

    // 2. Distance Decreasing Trend (Getting Closer)
    if (latest.distance < previous.distance && previous.distance < older.distance && latest.isApproaching) {
      const distanceDecrease = older.distance - latest.distance;
      const distancePercent = ((older.distance - latest.distance) / older.distance) * 100;
      
      if (distanceDecrease >= 1000000) { // Significant approach (1M km closer)
        alerts.push({
          id: `distance_${asteroidId}_${Date.now()}`,
          asteroidId,
          asteroidName: latest.name,
          type: 'distance_decreasing',
          severity: this.calculateSeverity('distance', distanceDecrease, latest.distance),
          title: '🎯 Asteroid Approaching Earth',
          description: `Distance to Earth has decreased consistently over ${trendTimespan}. Object is on approach trajectory.`,
          trendData: {
            current: latest.distance,
            previous: older.distance,
            change: -distanceDecrease,
            changePercent: -distancePercent,
            timespan: trendTimespan
          },
          timestamp: Date.now(),
          isRead: false
        });
      }
    }

    // 3. Velocity Increasing (Accelerating)
    if (latest.velocity > previous.velocity && previous.velocity > older.velocity) {
      const velocityIncrease = latest.velocity - older.velocity;
      const velocityPercent = ((latest.velocity - older.velocity) / older.velocity) * 100;
      
      if (velocityIncrease >= 2) { // 2 km/s increase is significant
        alerts.push({
          id: `velocity_${asteroidId}_${Date.now()}`,
          asteroidId,
          asteroidName: latest.name,
          type: 'velocity_increasing',
          severity: this.calculateSeverity('velocity', velocityIncrease, latest.velocity),
          title: '⚡ Velocity Increasing',
          description: `Object velocity has increased over ${trendTimespan}. Higher impact energy potential.`,
          trendData: {
            current: latest.velocity,
            previous: older.velocity,
            change: velocityIncrease,
            changePercent: velocityPercent,
            timespan: trendTimespan
          },
          timestamp: Date.now(),
          isRead: false
        });
      }
    }

    // 4. Combined Threat Assessment
    const riskTrending = latest.riskScore > older.riskScore;
    const approachingTrending = latest.distance < older.distance && latest.isApproaching;
    const velocityTrending = latest.velocity > older.velocity;
    
    if (riskTrending && approachingTrending && latest.riskScore >= 70) {
      alerts.push({
        id: `combined_${asteroidId}_${Date.now()}`,
        asteroidId,
        asteroidName: latest.name,
        type: 'combined_threat',
        severity: 'critical',
        title: '🚨 Multi-Factor Threat Escalation',
        description: `Risk score AND proximity trends indicate escalating threat over ${trendTimespan}. Requires immediate attention.`,
        trendData: {
          current: latest.riskScore,
          previous: older.riskScore,
          change: latest.riskScore - older.riskScore,
          changePercent: ((latest.riskScore - older.riskScore) / older.riskScore) * 100,
          timespan: trendTimespan
        },
        timestamp: Date.now(),
        isRead: false
      });
    }

    // Add new alerts to the system
    this.alerts.unshift(...alerts);
    
    // Keep only recent alerts (last 100)
    this.alerts = this.alerts.slice(0, 100);

    return alerts;
  }

  private calculateSeverity(type: string, change: number, currentValue: number): 'low' | 'medium' | 'high' | 'critical' {
    switch (type) {
      case 'risk':
        if (currentValue >= 90 || change >= 20) return 'critical';
        if (currentValue >= 75 || change >= 15) return 'high';
        if (currentValue >= 50 || change >= 10) return 'medium';
        return 'low';
        
      case 'distance':
        if (currentValue <= 1000000 || change >= 10000000) return 'critical'; // < 1M km
        if (currentValue <= 5000000 || change >= 5000000) return 'high'; // < 5M km
        if (currentValue <= 10000000 || change >= 2000000) return 'medium'; // < 10M km
        return 'low';
        
      case 'velocity':
        if (currentValue >= 30 || change >= 10) return 'critical';
        if (currentValue >= 20 || change >= 7) return 'high';
        if (currentValue >= 15 || change >= 5) return 'medium';
        return 'low';
        
      default:
        return 'low';
    }
  }

  private formatTimespan(milliseconds: number): string {
    const minutes = Math.floor(milliseconds / 60000);
    const hours = Math.floor(milliseconds / 3600000);
    const days = Math.floor(milliseconds / 86400000);
    
    if (days > 0) return `${days} day${days > 1 ? 's' : ''}`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''}`;
    return `${minutes} minute${minutes > 1 ? 's' : ''}`;
  }

  // Get all active alerts
  getAlerts(): TrendAlert[] {
    return [...this.alerts].sort((a, b) => b.timestamp - a.timestamp);
  }

  // Get unread alerts count
  getUnreadCount(): number {
    return this.alerts.filter(alert => !alert.isRead).length;
  }

  // Mark alert as read
  markAsRead(alertId: string) {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.isRead = true;
      this.saveToStorage();
    }
  }

  // Mark all alerts as read
  markAllAsRead() {
    this.alerts.forEach(alert => alert.isRead = true);
    this.saveToStorage();
  }

  // Clear old alerts
  clearOldAlerts(daysOld: number = 7) {
    const cutoff = Date.now() - (daysOld * 86400000);
    this.alerts = this.alerts.filter(alert => alert.timestamp > cutoff);
    this.saveToStorage();
  }

  // Get trend summary for an asteroid
  getTrendSummary(asteroidId: string): {
    riskTrend: 'increasing' | 'decreasing' | 'stable';
    distanceTrend: 'approaching' | 'receding' | 'stable';
    dataPoints: number;
  } | null {
    const history = this.snapshots.get(asteroidId);
    if (!history || history.length < 2) return null;
    
    const latest = history[history.length - 1];
    const oldest = history[0];
    
    const riskDiff = latest.riskScore - oldest.riskScore;
    const distanceDiff = latest.distance - oldest.distance;
    
    return {
      riskTrend: riskDiff > 2 ? 'increasing' : riskDiff < -2 ? 'decreasing' : 'stable',
      distanceTrend: distanceDiff < -1000000 ? 'approaching' : distanceDiff > 1000000 ? 'receding' : 'stable',
      dataPoints: history.length
    };
  }
}

export const smartAlertSystem = SmartAlertSystem.getInstance();

// Auto-update system - call this regularly to track asteroid trends
export const updateAsteroidTrends = (asteroids: any[]): TrendAlert[] => {
  const newAlerts: TrendAlert[] = [];
  
  asteroids.forEach(asteroid => {
    const alerts = smartAlertSystem.addSnapshot(asteroid);
    newAlerts.push(...alerts);
  });
  
  return newAlerts;
};

// Export utility functions
export const formatDistance = (km: number): string => {
  if (km >= 1e9) return `${(km / 1e9).toFixed(2)}B km`;
  if (km >= 1e6) return `${(km / 1e6).toFixed(2)}M km`;
  if (km >= 1e3) return `${(km / 1e3).toFixed(2)}K km`;
  return `${km.toFixed(0)} km`;
};

export const formatVelocity = (kmPerS: number): string => {
  return `${kmPerS.toFixed(1)} km/s`;
};