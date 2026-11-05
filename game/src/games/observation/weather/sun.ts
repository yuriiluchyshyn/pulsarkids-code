/**
 * When the Sun rises and sets on a day, at a place — NOAA's general solar position
 * (the equation of time and the declination by Spencer's series, the sunrise hour angle
 * with refraction, 90.833°). Good to a minute or two, which is far more than a child's
 * morning needs. Pure: no clock, no device.
 */

const RAD = Math.PI / 180;

export interface SunDay {
  /** Minutes from local midnight; null — the Sun does not rise or set that day. */
  sunrise: number | null;
  sunset: number | null;
  /** The Sun stays down all day (polar night) or up all day (polar day). */
  polar?: 'night' | 'day';
}

function dayOfYear(d: Date): number {
  const start = new Date(d.getFullYear(), 0, 1);
  return Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - start.getTime()) / 86_400_000) + 1;
}

/**
 * Sunrise and sunset on `day` (its local date) at `lat`, `lon` (degrees, east positive).
 * `offsetMin` is the local time's offset from UTC that day, as `Date#getTimezoneOffset`
 * gives it (minutes, west positive) — by default the device's own for that date.
 */
export function sunDay(day: Date, lat: number, lon: number, offsetMin: number = day.getTimezoneOffset()): SunDay {
  const n = dayOfYear(day);
  const gamma = ((2 * Math.PI) / 365) * (n - 1);
  const eqTime =
    229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);
  const cosHa = Math.cos(90.833 * RAD) / (Math.cos(lat * RAD) * Math.cos(decl)) - Math.tan(lat * RAD) * Math.tan(decl);
  if (cosHa > 1) return { sunrise: null, sunset: null, polar: 'night' };
  if (cosHa < -1) return { sunrise: null, sunset: null, polar: 'day' };
  const ha = Math.acos(cosHa) / RAD;
  const local = (utc: number) => Math.round(utc - offsetMin);
  return { sunrise: local(720 - 4 * (lon + ha) - eqTime), sunset: local(720 - 4 * (lon - ha) - eqTime) };
}
