/**
 * This device, as the API knows it: an id made once by the browser and kept in
 * `localStorage`. It says nothing about the family — it only tells one phone
 * from another, so what is true on one (quick access added to its home screen)
 * is not taken for true on the others. Like the language choice, it survives a
 * sign-out (`wipe.ts`): it is the device's, not the account's.
 */
export const DEVICE_STORAGE_KEY = 'pulsar-device-v1';
/** What this device answered about quick access (`quickAccess.ts`). */
export const QUICK_STORAGE_KEY = 'pulsar-quick-access-v1';

let cached: string | null = null;

export function deviceId(): string {
  if (cached) return cached;
  try {
    cached = localStorage.getItem(DEVICE_STORAGE_KEY);
    if (!cached) {
      cached = crypto.randomUUID();
      localStorage.setItem(DEVICE_STORAGE_KEY, cached);
    }
  } catch {
    // Storage blocked: an id for this visit only.
    cached ??= crypto.randomUUID();
  }
  return cached;
}
