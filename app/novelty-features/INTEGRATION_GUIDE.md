# Frontend Integration Guide - Novelty Features

## Overview

The novelty features are now available as React components that can be easily integrated into your existing dashboard. This guide shows you how to use them.

## Components Available

### 1. **GameLabels Component** 
Location: `app/novelty-features/GameLabels.tsx`

Displays gamified labels for an asteroid.

```tsx
import GameLabels from '@/app/novelty-features/GameLabels';

export default function AsteroidDetail() {
  return (
    <div>
      <GameLabels 
        asteroidId="2023-BH120" 
        asteroidName="Test Asteroid" 
      />
    </div>
  );
}
```

**Props:**
- `asteroidId` (required): String - Asteroid identifier
- `asteroidName` (optional): String - Display name for the asteroid

**Features:**
- Color-coded emoji badges
- Hover tooltips with descriptions
- Loading state animation
- Error handling

---

### 2. **AsteroidSummary Component**
Location: `app/novelty-features/AsteroidSummary.tsx`

Displays AI-generated markdown summaries (7-day cache).

```tsx
import AsteroidSummary from '@/app/novelty-features/AsteroidSummary';

export default function AsteroidDetail() {
  return (
    <div>
      <AsteroidSummary 
        asteroidId="2023-BH120" 
        asteroidName="Test Asteroid" 
      />
    </div>
  );
}
```

**Props:**
- `asteroidId` (required): String - Asteroid identifier
- `asteroidName` (optional): String - Display name

**Features:**
- Markdown rendering with react-markdown
- Expand/collapse toggle for progressive disclosure
- 7-day server-side cache
- Professional styling

**Required Dependency:**
```bash
npm install react-markdown
```

---

### 3. **CrowdWatch Component**
Location: `app/novelty-features/CrowdWatch.tsx`

Community voting interface with upvote/downvote buttons.

```tsx
import CrowdWatch from '@/app/novelty-features/CrowdWatch';

export default function AsteroidDetail() {
  const userId = 'user_123'; // From auth context/session
  
  return (
    <div>
      <CrowdWatch 
        asteroidId="2023-BH120" 
        userId={userId}
        asteroidName="Test Asteroid" 
      />
    </div>
  );
}
```

**Props:**
- `asteroidId` (required): String - Asteroid identifier
- `userId` (optional): String - User identifier (default: 'demo_user')
- `asteroidName` (optional): String - Display name

**Features:**
- Upvote/downvote buttons with counts
- Real-time score updates (Wilson score)
- User vote tracking
- Toggle voting (click same button to remove)
- Community score display

---

### 4. **ImpactSimulation Component**
Location: `app/novelty-features/ImpactSimulation.tsx`

Educational what-if impact scenario calculations.

```tsx
import ImpactSimulation from '@/app/novelty-features/ImpactSimulation';

export default function AsteroidDetail({ asteroidData }) {
  return (
    <div>
      <ImpactSimulation 
        asteroidId="2023-BH120" 
        asteroidName="Test Asteroid"
        diameter={asteroidData.estimatedDiameter} 
      />
    </div>
  );
}
```

**Props:**
- `asteroidId` (required): String - Asteroid identifier
- `asteroidName` (optional): String - Display name
- `diameter` (optional): Number - Estimated diameter in km

**Features:**
- Energy calculation (megatons, Hiroshima bombs)
- Crater size predictions
- Regional and global effects
- Impact probability
- Expand/collapse details
- Historical comparisons

---

### 5. **TrendingAsteroids Component**
Location: `app/novelty-features/TrendingAsteroids.tsx`

Shows community-voted trending asteroids.

```tsx
import TrendingAsteroids from '@/app/novelty-features/TrendingAsteroids';

export default function Dashboard() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <TrendingAsteroids limit={5} days={7} showTrend={true} />
    </div>
  );
}
```

**Props:**
- `limit` (optional): Number - Number of asteroids to show (default: 5)
- `days` (optional): Number - Time window in days (default: 7)
- `showTrend` (optional): Boolean - Show trend indicators (default: true)

**Features:**
- Top trending asteroids by community score
- Upvote/downvote counts
- Trend indicators (📈 up, 📉 down)
- Responsive grid layout

---

## API Client

### Location: `app/novelty-features/api.ts`

Centralized TypeScript API client with 4 modules:

```tsx
import { 
  gamificationAPI,
  summariesAPI,
  crowdWatchAPI,
  simulationAPI 
} from '@/app/novelty-features/api';

// Get asteroid labels
const labels = await gamificationAPI.getAsteroidLabels('2023-BH120');

// Get summary
const summary = await summariesAPI.getAsteroidSummary('2023-BH120');

// Vote on asteroid
await crowdWatchAPI.addVote('2023-BH120', 'user_123', 'UPVOTE');

// Get impact scenario
const scenario = await simulationAPI.getImpactScenario('2023-BH120');
```

### Configuration

Set the backend API URL in your Next.js environment:

```env
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

If not set, defaults to `http://localhost:5000/api`.

---

## Integration Examples

### Example 1: Add to Asteroid Detail Page

File: `app/dashboard/asteroid/[id]/page.tsx`

```tsx
'use client';

import GameLabels from '@/app/novelty-features/GameLabels';
import AsteroidSummary from '@/app/novelty-features/AsteroidSummary';
import CrowdWatch from '@/app/novelty-features/CrowdWatch';
import ImpactSimulation from '@/app/novelty-features/ImpactSimulation';

export default function AsteroidDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-8">Asteroid Detail</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          <GameLabels asteroidId={id} />
          <AsteroidSummary asteroidId={id} />
          <ImpactSimulation asteroidId={id} />
        </div>

        {/* Sidebar */}
        <div>
          <CrowdWatch asteroidId={id} userId="current_user" />
        </div>
      </div>
    </div>
  );
}
```

### Example 2: Add Trending to Dashboard

File: `app/dashboard/page.tsx`

```tsx
'use client';

import TrendingAsteroids from '@/app/novelty-features/TrendingAsteroids';

export default function Dashboard() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Existing widgets... */}
        
        {/* Add trending section */}
        <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow">
          <TrendingAsteroids limit={5} days={7} />
        </div>
      </div>
    </div>
  );
}
```

### Example 3: Custom Component Using API

```tsx
'use client';

import { useState, useEffect } from 'react';
import { summariesAPI } from '@/app/novelty-features/api';

export default function CustomSummary({ asteroidId }: { asteroidId: string }) {
  const [summary, setSummary] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await summariesAPI.getAsteroidSummary(asteroidId);
        setSummary(data.summary);
      } finally {
        setLoading(false);
      }
    };

    fetch();
  }, [asteroidId]);

  if (loading) return <div>Loading...</div>;
  return <div>{summary}</div>;
}
```

---

## Setup Instructions

### 1. Install Dependencies

```bash
cd frontend
npm install
npm install react-markdown  # Required for AsteroidSummary component
```

### 2. Start Backend Server

```bash
cd backend
npm start
# Server runs on http://localhost:5000
```

### 3. Configure Frontend Environment

Create `.env.local` in frontend directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 4. Start Frontend

```bash
cd frontend
npm run dev
# Frontend runs on http://localhost:3000
```

### 5. Access Features

**Integrated page with all features:**
```
http://localhost:3000/novelty-features
```

---

## Styling

All components use **Tailwind CSS** classes. They're designed to fit seamlessly into your existing Next.js dashboard.

### Customization

To customize colors, spacing, or styling:

1. Edit the component's className attributes
2. Components use standard Tailwind classes:
   - `bg-blue-50`, `bg-red-50`, etc. for backgrounds
   - `text-gray-700`, `text-green-600`, etc. for text colors
   - `p-4`, `rounded-lg`, `border`, etc. for layout

---

## Error Handling

All components include built-in error handling:

```tsx
- Loading states show spinner/skeleton
- Network errors display error message
- Missing data shows fallback UI
- No component crashes on API failure
```

---

## Types & TypeScript

All components are fully typed with TypeScript:

```tsx
interface GameLabelsProps {
  asteroidId: string;
  asteroidName?: string;
}

interface CrowdWatchProps {
  asteroidId: string;
  userId?: string;
  asteroidName?: string;
}

// API client methods are also fully typed
const data: SummaryResponse = await summariesAPI.getAsteroidSummary('id');
```

---

## API Endpoints

All components communicate with these backend endpoints:

### Gamification
- `GET /api/novelty/gamification/:id` - Get labels for asteroid
- `GET /api/novelty/gamification/all` - Get all label types

### Summaries
- `GET /api/novelty/summaries/:id` - Get cached summary
- `POST /api/novelty/summaries/batch` - Get multiple summaries
- `POST /api/novelty/summaries/:id/regenerate` - Force regenerate

### Community Votes
- `POST /api/novelty/votes` - Add or update vote
- `GET /api/novelty/votes/:id` - Get vote counts
- `GET /api/novelty/trending` - Get trending asteroids
- `GET /api/novelty/votes/user/:userId` - Get user's votes

### Simulations
- `GET /api/novelty/simulation/:id` - Get impact scenario
- `POST /api/novelty/simulation/energy` - Calculate energy
- `POST /api/novelty/simulation/crater` - Calculate crater size

---

## Testing

See the novelty features at:
- http://localhost:3000/novelty-features - Full showcase
- Integrate into existing pages as shown in examples above

---

## Troubleshooting

### Components show "Error: Failed to fetch"
1. Ensure backend is running on port 5000
2. Check `NEXT_PUBLIC_API_URL` is correct in `.env.local`
3. Check browser console for CORS errors

### "react-markdown" import error
```bash
npm install react-markdown
```

### No data showing
1. Check backend logs for errors
2. Verify asteroid IDs exist in MongoDB
3. Check API responses in browser DevTools Network tab

---

## Next Steps

1. ✅ Add components to asteroid detail pages
2. ✅ Add trending widget to dashboard
3. ✅ Install `react-markdown` dependency
4. ✅ Test all features end-to-end
5. ✅ Deploy to production

---

**Need help?** Check the component source code in `app/novelty-features/` or review `NOVELTY_FEATURES_API.md` for detailed API documentation.
