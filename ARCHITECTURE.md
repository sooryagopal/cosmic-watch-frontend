# Cosmic Watch - System Architecture

## Overview

Cosmic Watch is a production-ready Near-Earth Object (NEO) monitoring platform built with Next.js 16, React 19, and Three.js. The application features real-time NASA data integration, explainable AI-powered risk scoring (X-Risk Index™), and interactive 3D orbital visualizations.

## Technology Stack

### Frontend
- **Next.js 16** - React framework with App Router
- **React 19** - UI library with Suspense and new hooks
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - High-quality React components
- **Three.js** - 3D graphics rendering
- **React Three Fiber** - React renderer for Three.js
- **SWR** - Client-side data fetching and caching
- **Zod** - Schema validation

### Backend
- **Next.js API Routes** - Serverless functions for backend logic
- **Axios** - HTTP client for NASA API integration
- **jsonwebtoken** - JWT-based authentication
- **bcryptjs** - Password hashing for auth

### Deployment
- **Vercel** - Primary deployment platform
- **Docker** - Containerization (optional)
- **Environment Variables** - Secure configuration management

## Core Features

### 1. X-Risk Index™ - Explainable Risk Scoring
The X-Risk Index calculates asteroid risk based on:
- **Size Factor** (30%) - Asteroid diameter in kilometers
- **Velocity Factor** (25%) - Speed relative to Earth (km/s)
- **Proximity Factor** (25%) - Distance from Earth at closest approach
- **Hazard Classification** (20%) - NASA's potentially hazardous designation

Risk levels: CRITICAL (75+), HIGH (50-74), MODERATE (25-49), LOW (0-24)

**Location**: `/lib/asteroid-utils.ts` - `calculateXRiskIndex()`

### 2. 3D Orbital Playground
Interactive Three.js visualization featuring:
- Earth representation with rotation
- Asteroid orbital path visualization
- Real-time asteroid position tracking
- Time-scale manipulation for orbit simulation
- Educational impact scenario simulation

**Location**: `/components/orbital-playground.tsx`

### 3. AI-Generated Asteroid Summaries
Human-friendly asteroid descriptions including:
- Personality profile generation (Speed Demon, Silent Drifter, etc.)
- Scientific characteristics explanation
- Orbital data interpretation
- Monitoring status updates

**Location**: `/lib/asteroid-utils.ts` - `generateAsteroidSummary()`
**Component**: `/components/ai-asteroid-summary.tsx`

### 4. Asteroid Personality Cards
Fun, memorable personality profiles based on:
- Speed characteristics (velocity-based)
- Size classification (diameter-based)
- Combined personality name and emoji

**Location**: `/lib/asteroid-utils.ts` - `generateAsteroidPersonality()`

### 5. Crowd Risk Watch (Community Watchlist)
User-curated watchlist featuring:
- Personal asteroid tracking
- Risk score ranking
- Real-time monitoring status
- Community engagement metrics

**Location**: `/components/community-watchlist.tsx`

### 6. What-If Impact Simulator
Educational tool for understanding asteroid impact scenarios:
- Energy calculation in megatons of TNT
- Scenario-based consequence modeling
- Configurable impact multiplier for "what-if" analysis

**Location**: `/lib/asteroid-utils.ts` - `generateImpactScenario()`
**Component**: `/components/impact-simulator.tsx`

## Data Flow

### NASA NeoWs API Integration
```
NASA NeoWs API
    ↓
/api/asteroids (Route Handler)
    ↓
calculateXRiskIndex() (Server-side risk calculation)
    ↓
Frontend (SWR client-side caching)
    ↓
Component Rendering (with personality + risk data)
```

### State Management
- **Global State**: `useState` in page.tsx for selected asteroid and watchlist
- **Client-side Caching**: SWR for asteroid data fetching
- **Real-time Updates**: Auto-refresh every 5 minutes

## API Routes

### `/api/asteroids` (GET)
Fetches near-Earth objects from NASA NeoWs API with:
- Date range filtering (configurable)
- Calculated X-Risk scores
- Personality profiles
- Close approach data

**Query Parameters**:
- `startDate` - ISO date string
- `endDate` - ISO date string

**Response**:
```json
{
  "asteroids": [
    {
      "id": "2000433",
      "name": "Eros",
      "estimated_diameter": {...},
      "is_potentially_hazardous_asteroid": false,
      "close_approach_data": [...]
    }
  ]
}
```

## Component Architecture

### Page Hierarchy
```
app/page.tsx (Main Dashboard)
├── Header
├── RiskOverview
├── AsteroidGrid
│   └── AsteroidCard (with X-Risk™ display)
├── OrbitalPlayground
├── AISummary
├── ImpactSimulator
└── CommunityWatchlist
```

### Component Responsibilities
- **Header**: Branding and navigation
- **RiskOverview**: Dashboard statistics with critical/moderate/low risk counts
- **AsteroidGrid**: List view with filtering and selection
- **AsteroidCard**: Individual asteroid card with risk scoring
- **OrbitalPlayground**: 3D visualization with animation controls
- **AISummary**: AI-generated profile and personality
- **ImpactSimulator**: What-if scenario calculator
- **CommunityWatchlist**: User's saved asteroids

## Styling System

### Theme Colors (Dark Mode)
- **Background**: Deep space (`#021318` - 200 40% 4%)
- **Primary**: Cyan accent (`#00d9ff` - 190 100% 50%)
- **Secondary**: Deep blue (`#0f3a47` - 200 25% 20%)
- **Accent**: Bright cyan (`#1ff7ff` - 190 90% 55%)
- **Destructive**: Red alerts for critical risks

### Tailwind Configuration
- Custom design tokens in `globals.css`
- Dark mode enabled by default
- Responsive breakpoints (mobile-first)
- Backdrop blur effects for glassmorphism

## Environment Variables

Required for deployment:
```
NASA_API_KEY=<your_api_key_from_https://api.nasa.gov>
```

Optional:
- `NODE_ENV` - Set to 'production' for Vercel
- `VERCEL_ENV` - Automatically set by Vercel

## Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Connect to Vercel project
3. Add `NASA_API_KEY` environment variable
4. Deploy automatically on push

### Docker
```bash
docker-compose up --build
```

### Local Development
```bash
npm install
npm run dev
# Open http://localhost:3000
```

## Performance Optimizations

1. **Image Optimization**: Unoptimized for Three.js compatibility
2. **Code Splitting**: Next.js automatic route splitting
3. **API Caching**: SWR with 5-minute refresh interval
4. **Bundle Size**: Lazy-loaded Three.js modules
5. **React Compiler**: Enabled in Next.js 16 (experimental)

## Security Considerations

1. **API Keys**: Stored only in environment variables
2. **CORS**: API routes act as proxy to NASA API
3. **Input Validation**: Zod schemas for validation
4. **Type Safety**: Full TypeScript coverage

## Future Enhancements

1. **User Authentication**: JWT-based login system
2. **Database Integration**: Supabase for user preferences
3. **Real-time Alerts**: WebSocket notifications for close approaches
4. **Mobile App**: React Native version
5. **ML Predictions**: Machine learning risk model improvements
6. **Community Features**: User comments and ratings on asteroids

## File Structure

```
cosmic-watch/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   └── api/
│       └── asteroids/
│           └── route.js
├── components/
│   ├── header.tsx
│   ├── risk-overview.tsx
│   ├── asteroid-grid.tsx
│   ├── asteroid-card.tsx
│   ├── orbital-playground.tsx
│   ├── ai-asteroid-summary.tsx
│   ├── impact-simulator.tsx
│   ├── community-watchlist.tsx
│   └── ui/ (shadcn components)
├── lib/
│   ├── asteroid-utils.ts (Core business logic)
│   └── utils.ts
├── public/
├── scripts/
├── Dockerfile
├── docker-compose.yml
├── vercel.json
├── next.config.mjs
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## Monitoring & Debugging

### Development Console
Use `console.log("[v0] message")` for debugging in development:
```typescript
console.log("[v0] Calculated risk score:", riskData.score);
console.log("[v0] API response received:", asteroidsData);
```

### Error Handling
- API errors are caught and logged
- User-friendly error messages in UI
- Fallback states for loading and empty states

## Contributing

1. Follow TypeScript best practices
2. Add types for all props and returns
3. Use semantic HTML and ARIA attributes
4. Test responsive design (mobile, tablet, desktop)
5. Update documentation for new features

## License

MIT License - See LICENSE file for details
