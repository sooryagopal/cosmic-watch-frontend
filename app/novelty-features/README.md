# Novelty Features Module

Complete React component library and API client for Cosmic Watch asteroid exploration features.

## Quick Start

```tsx
import GameLabels from '@/app/novelty-features/GameLabels';

<GameLabels asteroidId="2023-BH120" asteroidName="Test Asteroid" />
```

## Components

| Component | Purpose | Props |
|-----------|---------|-------|
| **GameLabels** | Fun emoji labels | `asteroidId`, `asteroidName?` |
| **AsteroidSummary** | AI summaries with markdown | `asteroidId`, `asteroidName?` |
| **CrowdWatch** | Community voting interface | `asteroidId`, `userId?`, `asteroidName?` |
| **ImpactSimulation** | What-if impact scenarios | `asteroidId`, `asteroidName?`, `diameter?` |
| **TrendingAsteroids** | Community trending list | `limit?`, `days?`, `showTrend?` |

## Files Included

```
novelty-features/
├── api.ts                      # API client (4 modules, 20+ methods)
├── GameLabels.tsx              # Game labels component
├── AsteroidSummary.tsx         # Summary component
├── CrowdWatch.tsx              # Voting component
├── ImpactSimulation.tsx        # Simulation component
├── TrendingAsteroids.tsx       # Trending component
├── page.tsx                    # Full feature showcase
├── INTEGRATION_GUIDE.md        # How to integrate
└── README.md                   # This file
```

## Features

### 🎮 Gamification
- Speed Demon, Close-Call, Space Rock labels
- Color-coded emoji badges
- Auto-generated from asteroid data

### 📚 Educational Summaries
- AI-generated markdown summaries
- 7-day server-side cache
- Expand/collapse for progressive disclosure

### 👥 Community Engagement
- Upvote/downvote interface
- Wilson score ranking
- Real-time trending calculations

### 💥 Impact Simulations
- What-if impact scenarios
- Energy calculations (megatons, Hiroshima bombs)
- Crater size predictions
- Regional and global effects

### 🔥 Trending Asteroids
- Community-voted rankings
- Score-based sorting
- Configurable time windows

## API Client Methods

```typescript
// Gamification
gamificationAPI.getAsteroidLabels(asteroidId)
gamificationAPI.getAllLabels()

// Summaries
summariesAPI.getAsteroidSummary(asteroidId, forceRefresh?)
summariesAPI.getBatchSummaries(asteroidIds)

// Community Votes
crowdWatchAPI.addVote(asteroidId, userId, voteType)
crowdWatchAPI.getVoteCounts(asteroidId)
crowdWatchAPI.getTrendingAsteroids(limit, days)

// Simulations
simulationAPI.getImpactScenario(asteroidId)
simulationAPI.calculateEnergy(diameterKm, velocityKmS)
```

## Configuration

Set backend API URL in `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Default: `http://localhost:5000/api`

## Dependencies

- React 18+
- Next.js 14+
- TypeScript
- Tailwind CSS
- `react-markdown` (for AsteroidSummary component)

## Installation

```bash
# Install react-markdown for summary display
npm install react-markdown
```

## Usage Examples

### In Asteroid Detail Page

```tsx
import GameLabels from '@/app/novelty-features/GameLabels';
import AsteroidSummary from '@/app/novelty-features/AsteroidSummary';
import CrowdWatch from '@/app/novelty-features/CrowdWatch';
import ImpactSimulation from '@/app/novelty-features/ImpactSimulation';

export default function AsteroidDetail({ id }: { id: string }) {
  return (
    <div className="space-y-6">
      <GameLabels asteroidId={id} />
      <AsteroidSummary asteroidId={id} />
      <ImpactSimulation asteroidId={id} />
      <CrowdWatch asteroidId={id} userId="user_123" />
    </div>
  );
}
```

### In Dashboard

```tsx
import TrendingAsteroids from '@/app/novelty-features/TrendingAsteroids';

export default function Dashboard() {
  return (
    <div className="grid grid-cols-3 gap-6">
      {/* Existing widgets */}
      <TrendingAsteroids limit={5} days={7} />
    </div>
  );
}
```

### Using API Client Directly

```tsx
import { summariesAPI, crowdWatchAPI } from '@/app/novelty-features/api';

// Get summary
const summary = await summariesAPI.getAsteroidSummary('2023-BH120');

// Get trending
const trending = await crowdWatchAPI.getTrendingAsteroids(10, 7);
```

## Component States

All components handle:
- ✅ Loading states (spinner)
- ✅ Error states (error message)
- ✅ Empty states (fallback UI)
- ✅ Success states (data display)

## Styling

Components use **Tailwind CSS** and include:
- Responsive layouts (mobile, tablet, desktop)
- Color-coded content (green for good, red for bad, blue for info)
- Accessible contrast ratios
- Smooth transitions and interactions

## Backend API

Backend provides 30+ endpoints across 4 feature modules:
- **Gamification**: 6 endpoints
- **Summaries**: 6 endpoints
- **Community Votes**: 8 endpoints
- **Simulations**: 9 endpoints

See [NOVELTY_FEATURES_API.md](../../../docs/NOVELTY_FEATURES_API.md) for full API documentation.

## Demo Page

View all features at:
```
http://localhost:3000/novelty-features
```

Showcases all 5 components with demo asteroid data.

## Environment

Requires backend running:
```bash
cd backend
npm start
# Runs on http://localhost:5000
```

## TypeScript

All components and API methods are fully typed:

```typescript
interface GameLabelsProps {
  asteroidId: string;
  asteroidName?: string;
}

const data = await gamificationAPI.getAsteroidLabels('id');
// data is typed as GameLabelsResponse
```

## Performance

- API client caches with proper error handling
- Components use React.memo where appropriate
- Server-side summary cache (7 days)
- Efficient state management with hooks

## Accessibility

- Semantic HTML
- ARIA labels where needed
- Keyboard navigable buttons
- Color not sole indicator of information
- Sufficient contrast ratios

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Integration Checklist

- [ ] Install dependencies (`npm install react-markdown`)
- [ ] Set `NEXT_PUBLIC_API_URL` in `.env.local`
- [ ] Start backend server (`npm start` in backend/)
- [ ] Import components where needed
- [ ] Test each component with real asteroid data
- [ ] Customize styling if needed
- [ ] Deploy to production

## Common Issues

**"Failed to fetch" error**
- Ensure backend is running on port 5000
- Check `NEXT_PUBLIC_API_URL` is correct

**"react-markdown" not found**
- Run: `npm install react-markdown`

**Components show loading forever**
- Check browser DevTools Network tab for API errors
- Verify backend is responding to requests

## For Detailed Integration

See [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) for:
- Complete component API
- Integration examples
- Troubleshooting guide
- Customization options

## License

Same as main project

---

**Ready to explore asteroids with novelty features!** 🚀✨
