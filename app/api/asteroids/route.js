const NASA_API_KEY = process.env.NASA_API_KEY || 'DEMO_KEY';
const NASA_API_URL = 'https://api.nasa.gov/neo/rest/v1/neo/browse';

// Mock data for demonstration when DEMO_KEY is used
const MOCK_ASTEROIDS = [
  {
    id: '2000433',
    name: '433 Eros',
    estimated_diameter: {
      kilometers: { estimated_diameter_min: 8.4, estimated_diameter_max: 18.8 },
    },
    close_approach_data: [
      {
        relative_velocity: { kilometers_per_second: 22.5 },
        miss_distance: { kilometers: '4200000' },
        close_approach_date: '2025-02-10',
      },
    ],
    is_potentially_hazardous_asteroid: true,
  },
  {
    id: '2000719',
    name: '719 Albert',
    estimated_diameter: {
      kilometers: { estimated_diameter_min: 1.9, estimated_diameter_max: 4.2 },
    },
    close_approach_data: [
      {
        relative_velocity: { kilometers_per_second: 18.3 },
        miss_distance: { kilometers: '7600000' },
        close_approach_date: '2025-03-15',
      },
    ],
    is_potentially_hazardous_asteroid: true,
  },
  {
    id: '2052768',
    name: 'Florence',
    estimated_diameter: {
      kilometers: { estimated_diameter_min: 3.3, estimated_diameter_max: 7.4 },
    },
    close_approach_data: [
      {
        relative_velocity: { kilometers_per_second: 14.2 },
        miss_distance: { kilometers: '6200000' },
        close_approach_date: '2025-04-22',
      },
    ],
    is_potentially_hazardous_asteroid: true,
  },
];

function calculateRiskScore(asteroid) {
  let riskScore = 0;
  const factors = {
    diameterFactor: 0,
    velocityFactor: 0,
    misDistanceFactor: 0,
    hazardousFactor: 0,
  };

  const estimatedDiameter = asteroid.estimated_diameter?.kilometers?.estimated_diameter_max || 0;
  if (estimatedDiameter > 10) factors.diameterFactor = 25;
  else if (estimatedDiameter > 5) factors.diameterFactor = 15;
  else if (estimatedDiameter > 1) factors.diameterFactor = 10;
  else if (estimatedDiameter > 0.1) factors.diameterFactor = 5;

  const velocity = asteroid.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || 0;
  if (velocity > 50) factors.velocityFactor = 25;
  else if (velocity > 30) factors.velocityFactor = 15;
  else if (velocity > 15) factors.velocityFactor = 10;
  else if (velocity > 5) factors.velocityFactor = 5;

  const missDistance = parseFloat(asteroid.close_approach_data?.[0]?.miss_distance?.kilometers || 'Infinity');
  const earthRadius = 6371;
  const distanceInEarthRadii = missDistance / earthRadius;

  if (distanceInEarthRadii < 5) factors.misDistanceFactor = 30;
  else if (distanceInEarthRadii < 10) factors.misDistanceFactor = 20;
  else if (distanceInEarthRadii < 20) factors.misDistanceFactor = 15;
  else if (distanceInEarthRadii < 50) factors.misDistanceFactor = 10;
  else if (distanceInEarthRadii < 100) factors.misDistanceFactor = 5;

  if (asteroid.is_potentially_hazardous_asteroid) factors.hazardousFactor = 20;

  riskScore = Object.values(factors).reduce((a, b) => a + b, 0);

  return {
    score: Math.min(riskScore, 100),
    factors,
  };
}

export async function GET(request) {
  try {
    let asteroids = [];

    if (NASA_API_KEY === 'DEMO_KEY' || !NASA_API_KEY) {
      asteroids = MOCK_ASTEROIDS;
    } else {
      try {
        const url = new URL(NASA_API_URL);
        url.searchParams.append('api_key', NASA_API_KEY);
        url.searchParams.append('page', '0');

        const response = await fetch(url.toString());
        if (!response.ok) throw new Error(`NASA API error: ${response.status}`);
        const data = await response.json();
        asteroids = data.near_earth_objects || [];
      } catch (apiError) {
        console.warn('[API] NASA API unavailable, using mock data');
        asteroids = MOCK_ASTEROIDS;
      }
    }

    const processedAsteroids = asteroids.map((asteroid) => {
      const riskData = calculateRiskScore(asteroid);
      return {
        id: asteroid.id,
        name: asteroid.name,
        estimated_diameter: asteroid.estimated_diameter,
        close_approach_data: asteroid.close_approach_data,
        is_potentially_hazardous_asteroid: asteroid.is_potentially_hazardous_asteroid,
        riskScore: riskData.score,
      };
    });

    return Response.json({
      success: true,
      asteroids: processedAsteroids,
    });
  } catch (error) {
    console.error('[API] Error:', error.message);
    return Response.json(
      {
        success: false,
        asteroids: MOCK_ASTEROIDS.map((asteroid) => ({
          ...asteroid,
          riskScore: calculateRiskScore(asteroid).score,
        })),
      },
      { status: 200 }
    );
  }
}
