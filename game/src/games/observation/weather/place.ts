/**
 * Where the child is — near enough to tell when the Sun rises there — WITHOUT asking for
 * their location. The game's pages switch geolocation off (`Permissions-Policy`), and a
 * child's precise whereabouts are not ours to keep: the device's time zone names a city
 * (Europe/Kyiv, America/Chicago), and the Sun rises over a whole time zone within half an
 * hour or so. Nothing of it leaves the device.
 */

export interface Place {
  lat: number;
  lon: number;
}

/** The city of a time zone, for the zones our families live in. */
const ZONES: Record<string, Place> = {
  'Europe/Kyiv': { lat: 50.45, lon: 30.52 },
  'Europe/Kiev': { lat: 50.45, lon: 30.52 },
  'Europe/Uzhgorod': { lat: 48.62, lon: 22.3 },
  'Europe/Zaporozhye': { lat: 47.84, lon: 35.14 },
  'Europe/Simferopol': { lat: 44.95, lon: 34.1 },
  'Europe/Chisinau': { lat: 47.01, lon: 28.86 },
  'Europe/Warsaw': { lat: 52.23, lon: 21.01 },
  'Europe/Vilnius': { lat: 54.69, lon: 25.28 },
  'Europe/Riga': { lat: 56.95, lon: 24.11 },
  'Europe/Tallinn': { lat: 59.44, lon: 24.75 },
  'Europe/Helsinki': { lat: 60.17, lon: 24.94 },
  'Europe/Stockholm': { lat: 59.33, lon: 18.07 },
  'Europe/Oslo': { lat: 59.91, lon: 10.75 },
  'Europe/Copenhagen': { lat: 55.68, lon: 12.57 },
  'Europe/Berlin': { lat: 52.52, lon: 13.4 },
  'Europe/Prague': { lat: 50.08, lon: 14.44 },
  'Europe/Bratislava': { lat: 48.15, lon: 17.11 },
  'Europe/Vienna': { lat: 48.21, lon: 16.37 },
  'Europe/Budapest': { lat: 47.5, lon: 19.04 },
  'Europe/Bucharest': { lat: 44.43, lon: 26.1 },
  'Europe/Sofia': { lat: 42.7, lon: 23.32 },
  'Europe/Athens': { lat: 37.98, lon: 23.73 },
  'Europe/Istanbul': { lat: 41.01, lon: 28.98 },
  'Europe/Rome': { lat: 41.9, lon: 12.5 },
  'Europe/Zurich': { lat: 47.38, lon: 8.54 },
  'Europe/Paris': { lat: 48.86, lon: 2.35 },
  'Europe/Brussels': { lat: 50.85, lon: 4.35 },
  'Europe/Amsterdam': { lat: 52.37, lon: 4.9 },
  'Europe/London': { lat: 51.51, lon: -0.13 },
  'Europe/Dublin': { lat: 53.35, lon: -6.26 },
  'Europe/Madrid': { lat: 40.42, lon: -3.7 },
  'Europe/Lisbon': { lat: 38.72, lon: -9.14 },
  'America/New_York': { lat: 40.71, lon: -74.01 },
  'America/Detroit': { lat: 42.33, lon: -83.05 },
  'America/Chicago': { lat: 41.88, lon: -87.63 },
  'America/Denver': { lat: 39.74, lon: -104.99 },
  'America/Phoenix': { lat: 33.45, lon: -112.07 },
  'America/Los_Angeles': { lat: 34.05, lon: -118.24 },
  'America/Anchorage': { lat: 61.22, lon: -149.9 },
  'Pacific/Honolulu': { lat: 21.31, lon: -157.86 },
  'America/Toronto': { lat: 43.65, lon: -79.38 },
  'America/Montreal': { lat: 45.5, lon: -73.57 },
  'America/Halifax': { lat: 44.65, lon: -63.57 },
  'America/St_Johns': { lat: 47.56, lon: -52.71 },
  'America/Winnipeg': { lat: 49.9, lon: -97.14 },
  'America/Regina': { lat: 50.45, lon: -104.61 },
  'America/Edmonton': { lat: 53.55, lon: -113.49 },
  'America/Vancouver': { lat: 49.28, lon: -123.12 },
};

/** Latitude where a time zone is not one we know: the middle of Europe and of Canada and the US. */
const SOME_LATITUDE = 48;

/**
 * The place of a time zone. A zone not listed is placed at its offset's meridian
 * (15° for every hour from UTC), at a middle latitude.
 */
export function placeOfZone(zone: string | undefined, offsetMin: number): Place {
  const known = zone ? ZONES[zone] : undefined;
  return known ?? { lat: SOME_LATITUDE, lon: (-offsetMin / 60) * 15 };
}

/** The device's place, by its time zone. */
export function devicePlace(day: Date = new Date()): Place {
  let zone: string | undefined;
  try {
    zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    zone = undefined;
  }
  return placeOfZone(zone, day.getTimezoneOffset());
}
