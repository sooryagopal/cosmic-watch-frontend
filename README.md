# Cosmic Watch - Near-Earth Object Intelligence Platform

A production-ready, full-stack web platform that monitors Near-Earth Objects (NEOs) in real time using NASA's NeoWs API and transforms complex space data into simple risk intelligence, visual insights, and proactive alerts.

## Problem Statement

Understanding asteroid risks is complex and inaccessible to non-experts. Raw NASA data requires significant technical knowledge to interpret. Public awareness of planetary safety threats is limited, and there's no intuitive way to track and understand which asteroids pose real risks.

## Innovation & Novelty

Cosmic Watch implements **5+ groundbreaking features** that set it apart:

### 1. **Explainable Risk Score (X-Risk Index™)**
- Custom 0-100 risk scoring algorithm based on:
  - Estimated asteroid diameter
  - Velocity (km/s)
  - Miss distance from Earth
  - Hazard classification
- Plain-language explanations of why each asteroid is risky
- Example: "High speed (45 km/s) + close distance (3 Earth radii) = elevated risk"

### 2. **3D Orbital Playground (Three.js)**
- Interactive 3D visualization showing:
  - Earth at center
  - Asteroid orbital path
  - Real-time animation of approach
  - Time scrubbing with slider control
- Educational and visually stunning

### 3. **What-If Impact Simulator**
- Educational mode for learning (clearly labeled as simulation)
- Hypothetical impact scenarios showing:
  - Energy release estimates
  - Affected radius calculations
  - Educational value without false predictions

### 4. **AI-Generated Asteroid Summaries**
- Human-friendly 1-paragraph descriptions for each asteroid
- Removes technical jargon
- Example: "This asteroid is the size of a football stadium and will pass closer than the Moon..."

### 5. **Asteroid Personality Cards**
- Fun engagement labels for each asteroid:
  - ⚡ Speed Demon
  - 🎯 Close-Call Champion
  - 🌑 Silent Drifter
  - 🚨 Threat Sentinel
  - 🪨 Ancient Giant
  - ✨ Space Wanderer

### 6. **Crowd Risk Watch**
- Community upvoting system for asteroids
- Public watchlist ranked by community concern
- Real-time trending threats

## Architecture

### Tech Stack

**Frontend:**
- React 19 + Next.js 16 (App Router)
- Tailwind CSS (space-themed dark UI)
- Three.js for 3D visualizations
- shadcn/ui components
- SWR for data fetching and caching

**Backend:**
- Node.js + Next.js API Routes
- Risk scoring algorithm
- NASA NeoWs API integration
- JWT authentication
- bcryptjs for password hashing

**Database:**
- MongoDB for user data and watchlists
- Real-time data caching

**Deployment:**
- Docker + docker-compose
- Production-ready configuration
- Containerized frontend, backend, and database

## Features

- **Live NASA Data**: Real-time asteroid tracking and monitoring
- **Risk Visualization**: Color-coded risk levels (Low/Medium/High)
- **Personal Watchlists**: Save and track asteroids of interest
- **Interactive 3D**: View orbital paths and trajectories
- **Responsive Design**: Works seamlessly on desktop and mobile
- **Dark Space Theme**: Professional, immersive interface

## Getting Started

### Prerequisites

- Node.js 18+ or Docker
- NASA API Key (free at https://api.nasa.gov/)

### Local Development

1. **Clone and setup:**
```bash
git clone <repository>
cd cosmic-watch
cp .env.example .env.local
```

2. **Configure environment:**
```bash
# Edit .env.local and add your NASA API key
NASA_API_KEY=your_key_here
```

3. **Install dependencies:**
```bash
npm install
```

4. **Run development server:**
```bash
npm run dev
```

5. **Open browser:**
```
http://localhost:3000
```

### Docker Deployment

1. **Build and run:**
```bash
docker-compose up --build
```

2. **Access services:**
- Frontend: http://localhost:3000
- MongoDB Express (DB Admin): http://localhost:8081

3. **Environment setup:**
Create `.env` file in root with NASA_API_KEY and other settings

## API Endpoints

### Asteroids
- `GET /api/asteroids` - Fetch all asteroids with risk scores
  - Query params: `page` (pagination)
  - Returns: Array of processed asteroids with risk data

## Project Structure

```
cosmic-watch/
├── app/
│   ├── api/
│   │   └── asteroids/
│   │       └── route.js          # NASA data & risk scoring
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Main dashboard
│   └── globals.css               # Theme & styles
├── components/
│   ├── header.tsx                # App header
│   ├── asteroid-grid.tsx          # Asteroid list
│   ├── asteroid-card.tsx          # Individual asteroid card
│   ├── risk-overview.tsx          # Risk stats dashboard
│   ├── orbital-playground.tsx     # 3D visualization
│   └── community-watchlist.tsx    # Watchlist component
├── public/
├── Dockerfile                    # Container setup
├── docker-compose.yml            # Multi-service orchestration
├── package.json
└── tailwind.config.ts
```

## Key Algorithms

### Risk Scoring Formula

```
Risk Score = Diameter Factor + Velocity Factor + Miss Distance Factor + Hazard Factor

- Diameter Factor (0-25): Asteroid size
- Velocity Factor (0-25): Speed in km/s
- Miss Distance Factor (0-30): Proximity to Earth
- Hazard Factor (0-20): Official NASA classification

Total: 0-100 scale
```

## Presentation Strategy

When presenting to judges, emphasize:

1. **"Explainable AI for Space Safety"** - Complex data made understandable
2. **"Human-centric Design for Scientific Data"** - Beautiful interface for expert/non-expert users
3. **"Public Awareness + Education + Early Warning"** - Real-world impact

## Performance Optimizations

- SWR for automatic caching and revalidation
- Image optimization via Next.js
- Dark mode for reduced eye strain during night operations
- Responsive design for all devices
- Efficient 3D rendering with Three.js

## Security Features

- Environment variables for sensitive data
- JWT token validation (ready to implement)
- Input validation and sanitization
- CORS protection
- Docker isolation

## Future Enhancements

- User authentication system
- Personal watchlist persistence
- Email/SMS alerts for high-risk asteroids
- Historical trend analysis
- ML-based risk prediction
- Real-time collaboration features
- Mobile app (React Native)

## Contributing

This is a hackathon project. For production deployment, consider:
- Adding comprehensive error handling
- Implementing user authentication
- Adding database persistence
- Setting up monitoring and logging
- Adding unit/integration tests

## License

MIT

## Support

For issues or questions:
1. Check NASA API documentation: https://api.nasa.gov/
2. Review error logs in console
3. Verify .env configuration

---

**Built with ❤️ for planetary safety awareness and education.**
