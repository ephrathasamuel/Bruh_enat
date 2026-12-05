export interface Town {
  name: string;
  region: string;
  level2: string;
  lat: number;
  lon: number;
}

export const TOWNS: Town[] = [
  { name: 'Addis Ababa', region: 'addis-ababa', level2: 'Addis Ababa', lat: 8.9806, lon: 38.7578 },
  { name: 'Adama', region: 'oromia', level2: 'East Shewa', lat: 8.5410, lon: 39.2686 },
  { name: 'Bahir Dar', region: 'amhara', level2: 'Bahir Dar', lat: 11.5936, lon: 37.3908 },
  { name: 'Gondar', region: 'amhara', level2: 'North Gondar', lat: 12.6080, lon: 37.4570 },
  { name: 'Dese', region: 'amhara', level2: 'South Wollo', lat: 11.1333, lon: 39.6333 },
  { name: 'Debre Birhan', region: 'amhara', level2: 'North Shewa', lat: 9.6812, lon: 39.5321 },
  { name: 'Jimma', region: 'oromia', level2: 'Jimma', lat: 7.6712, lon: 36.8347 },
  { name: 'Bishoftu', region: 'oromia', level2: 'East Shewa', lat: 8.7537, lon: 38.9851 },
  { name: 'Hawassa', region: 'sidama', level2: 'Hawassa', lat: 7.0621, lon: 38.4763 },
  { name: 'Dire Dawa', region: 'dire-dawa', level2: 'Dire Dawa', lat: 9.5930, lon: 41.8661 },
  { name: 'Harar', region: 'harari', level2: 'Harar', lat: 9.3139, lon: 42.1189 },
  { name: 'Mekelle', region: 'tigray', level2: 'Mekelle', lat: 13.4967, lon: 39.4769 },
  { name: 'Gambella', region: 'gambella', level2: 'Gambella', lat: 8.2500, lon: 34.5833 },
  { name: 'Assosa', region: 'benishangul-gumuz', level2: 'Assosa', lat: 10.0667, lon: 34.5333 },
  { name: 'Semera', region: 'afar', level2: 'Zone 1', lat: 11.7938, lon: 41.0058 },
  { name: 'Jijiga', region: 'somali', level2: 'Fafan', lat: 9.3500, lon: 42.8000 },
  { name: 'Arba Minch', region: 'south-ethiopia', level2: 'Gamo', lat: 6.0323, lon: 37.5561 },
  { name: 'Bonga', region: 'south-west-ethiopia', level2: 'Keffa', lat: 7.2600, lon: 36.2400 },
  { name: 'Welkite', region: 'central-ethiopia', level2: 'Gurage', lat: 8.2910, lon: 37.7740 },
];

export function km(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const earthRadiusKm = 6371;
  const lat1 = aLat * Math.PI / 180;
  const lat2 = bLat * Math.PI / 180;
  const deltaLat = (bLat - aLat) * Math.PI / 180;
  const deltaLon = (bLon - aLon) * Math.PI / 180;
  const a = Math.sin(deltaLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2;
  return 2 * earthRadiusKm * Math.asin(Math.sqrt(a));
}

export function nearestTown(lat: number, lon: number): Town {
  let nearest = TOWNS[0];
  let distance = km(lat, lon, nearest.lat, nearest.lon);
  for (const town of TOWNS.slice(1)) {
    const candidate = km(lat, lon, town.lat, town.lon);
    if (candidate < distance) {
      nearest = town;
      distance = candidate;
    }
  }
  return nearest;
}

export function askPosition(): Promise<{ lat: number; lon: number } | null> {
  if (!navigator.geolocation) return Promise.resolve(null);
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({ lat: position.coords.latitude, lon: position.coords.longitude }),
      () => resolve(null),
      { maximumAge: 300000, timeout: 10000 },
    );
  });
}
