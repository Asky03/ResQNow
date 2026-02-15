/**
 * Calculate distance between two coordinates using Haversine formula
 * @param lat1 Latitude of point 1
 * @param lng1 Longitude of point 1
 * @param lat2 Latitude of point 2
 * @param lng2 Longitude of point 2
 * @returns Distance in meters
 */
export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lng2 - lng1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/**
 * Find nearby incidents within a given radius and time window
 */
export async function findNearbyIncidents(
  prisma: any,
  lat: number,
  lng: number,
  radiusMeters: number = 300,
  timeWindowMinutes: number = 30
) {
  const timeThreshold = new Date(Date.now() - timeWindowMinutes * 60 * 1000);

  // Get recent incidents that are not resolved
  const recentIncidents = await prisma.incident.findMany({
    where: {
      createdAt: {
        gte: timeThreshold,
      },
      status: {
        not: 'resolved',
      },
    },
  });

  // Filter by distance
  const nearbyIncidents = recentIncidents.filter((incident: any) => {
    const distance = haversineDistance(lat, lng, incident.lat, incident.lng);
    return distance <= radiusMeters;
  });

  return nearbyIncidents;
}
