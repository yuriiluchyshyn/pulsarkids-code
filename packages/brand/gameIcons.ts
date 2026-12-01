/**
 * The drawn icons of the games (and of their sets) in place of emoji, which look different on every phone: plain pictures
 * in the colours of the night sky, a game's own emoji in the catalogue naming its drawing. Transparent, clear from 20 px up.
 */

interface Drawing {
  from: string;
  to: string;
  /** `%` — the gradient of the two colours, `$` — the deep one. */
  art: string;
  /** The drawing in a flag's colours, where the plain one would hide the flag or be lost on it. */
  flagArt?: string;
}

const W = '#ffffff';
const SUN = '#fde047';
const EDGE = '#f59e0b';
/** A round coin of the gradient, for what is a sign rather than a thing. */
const COIN = '<circle cx="50" cy="50" r="42" fill="%"/>';
const sign = (path: string) => `${COIN}<path d="${path}" stroke="${W}" stroke-width="12" stroke-linecap="round" fill="none"/>`;
const STAR = 'M50 14l10.6 21.6 23.8 3.4-17.2 16.8 4 23.7L50 68.3 28.8 79.5l4-23.7L15.6 39l23.8-3.4Z';

const DRAWINGS: Record<string, Drawing> = {
  // Math
  '➕': { from: '#67e8f9', to: '#2563eb', art: sign('M50 28v44M28 50h44') },
  '➖': { from: '#f9a8d4', to: '#db2777', art: sign('M28 50h44') },
  '✖': { from: '#fdba74', to: '#ea580c', art: sign('M34 34l32 32M66 34L34 66') },
  '➗': { from: '#86efac', to: '#16a34a', art: `${sign('M28 50h44')}<circle cx="50" cy="30" r="7" fill="${W}"/><circle cx="50" cy="70" r="7" fill="${W}"/>` },
  '🧮': { from: '#fdba74', to: '#9a3412', art: `<rect x="10" y="12" width="80" height="76" rx="10" fill="none" stroke="%" stroke-width="9"/><path d="M14 36h72M14 62h72" stroke="${W}" stroke-width="4"/><g fill="#f87171"><circle cx="32" cy="36" r="8"/><circle cx="50" cy="36" r="8"/><circle cx="68" cy="62" r="8"/></g><circle cx="36" cy="62" r="8" fill="${SUN}"/><circle cx="72" cy="36" r="8" fill="${SUN}"/>` },
  '🍕': { from: '#fde68a', to: '#f59e0b', art: `<path d="M50 92L12 24c22-14 54-14 76 0Z" fill="%"/><path d="M12 24c22-14 54-14 76 0" stroke="#b45309" stroke-width="11" stroke-linecap="round" fill="none"/><g fill="#dc2626"><circle cx="38" cy="40" r="8"/><circle cx="62" cy="42" r="8"/><circle cx="50" cy="63" r="7"/></g>` },
  '⚖': { from: '#c4b5fd', to: '#6d28d9', art: `<path d="M50 14v66M28 84h44M16 30h68" stroke="${W}" stroke-width="7" stroke-linecap="round"/><path d="M4 56h30a15 15 0 0 1-30 0ZM66 56h30a15 15 0 0 1-30 0Z" fill="%"/><path d="M19 32L6 56M19 32l13 24M81 32L68 56M81 32l13 24" stroke="${W}" stroke-width="3"/><circle cx="50" cy="16" r="7" fill="${SUN}"/>` },
  '📐': { from: '#67e8f9', to: '#0e7490', art: `<path d="M14 14v72h72Z" fill="%"/><path d="M30 50v20h20Z" fill="#0b1026" opacity="0.55"/><path d="M14 30h8M14 46h8M14 62h8M30 86v-8M46 86v-8M62 86v-8" stroke="${W}" stroke-width="4" stroke-linecap="round"/>` },
  '🧭': { from: '#93c5fd', to: '#1d4ed8', art: `${COIN}<circle cx="50" cy="50" r="31" fill="${W}"/><path d="M66 34L56 56 34 66l10-22Z" fill="#dc2626"/><path d="M34 66l10-22 12 12Z" fill="$"/><circle cx="50" cy="50" r="4" fill="${SUN}"/>` },
  '✨': { from: '#fef08a', to: '#f59e0b', art: `<path d="M44 12l8 24 24 8-24 8-8 24-8-24-24-8 24-8Z" fill="%"/><path d="M76 56l4.5 13 13 4.5-13 4.5-4.5 13-4.5-13-13-4.5 13-4.5Z" fill="${W}"/>` },
  '🛒': { from: '#86efac', to: '#15803d', art: `<path d="M8 16h14l12 48h44" stroke="${W}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M26 28h66l-9 30H34Z" fill="%"/><circle cx="42" cy="80" r="9" fill="${SUN}"/><circle cx="72" cy="80" r="9" fill="${SUN}"/>` },
  '🐥': { from: '#fef08a', to: '#facc15', art: `<circle cx="50" cy="54" r="36" fill="%"/><circle cx="38" cy="44" r="5" fill="#1f2937"/><circle cx="62" cy="44" r="5" fill="#1f2937"/><path d="M42 56h16l-8 11Z" fill="#f97316"/><path d="M16 58c-8 2-10 12-4 18M84 58c8 2 10 12 4 18" stroke="${EDGE}" stroke-width="7" stroke-linecap="round" fill="none"/>` },
  '📖': { from: '#a5b4fc', to: '#4338ca', art: `<path d="M8 22c16-6 30-4 42 6 12-10 26-12 42-6v56c-16-6-30-4-42 6-12-10-26-12-42-6Z" fill="%"/><path d="M14 28c13-4 25-2 33 5v40c-9-6-21-8-33-4ZM86 28c-13-4-25-2-33 5v40c9-6 21-8 33-4Z" fill="${W}"/><path d="M22 42h16M22 54h16M62 42h16M62 54h16" stroke="$" stroke-width="4" stroke-linecap="round"/>` },
  // Geography
  '🚩': { from: '#fca5a5', to: '#dc2626', art: `<path d="M24 10v80" stroke="${W}" stroke-width="8" stroke-linecap="round"/><path d="M28 14c18-8 32 10 54 0v38c-22 10-36-8-54 0Z" fill="%"/>` },
  '🗺': { from: '#86efac', to: '#0d9488', art: `<path d="M8 24l28-10 28 10 28-10v62L64 86 36 76 8 86Z" fill="%"/><path d="M36 14v62M64 24v62" stroke="${W}" stroke-width="4"/><path d="M50 34a11 11 0 0 1 11 11c0 9-11 19-11 19S39 54 39 45a11 11 0 0 1 11-11Z" fill="#ef4444"/><circle cx="50" cy="45" r="4" fill="${W}"/>` },
  '🐧': { from: '#94a3b8', to: '#1e293b', art: `<ellipse cx="50" cy="52" rx="32" ry="40" fill="%"/><ellipse cx="50" cy="60" rx="20" ry="28" fill="${W}"/><circle cx="41" cy="36" r="5" fill="${W}"/><circle cx="59" cy="36" r="5" fill="${W}"/><circle cx="41" cy="36" r="2.5" fill="#0f172a"/><circle cx="59" cy="36" r="2.5" fill="#0f172a"/><path d="M43 44h14l-7 9Z" fill="#f97316"/><path d="M34 92h12M54 92h12" stroke="#f97316" stroke-width="8" stroke-linecap="round"/>` },
  '⛵': { from: '#93c5fd', to: '#2563eb', art: `<path d="M52 10v54H18Z" fill="${W}"/><path d="M58 26l24 38H58Z" fill="${SUN}"/><path d="M10 68h80l-12 20H22Z" fill="%"/>` },
  '🏛': { from: '#fde68a', to: '#b45309', art: `<path d="M50 10L90 34H10Z" fill="%"/><path d="M14 78h72v10H14Z" fill="%"/><path d="M24 40v34M42 40v34M58 40v34M76 40v34" stroke="${W}" stroke-width="9"/>` },
  // Ecology, nature
  '♻': { from: '#86efac', to: '#15803d', art: `<path d="M84 50A34 34 0 1 1 62 18" stroke="%" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M58 4l20 14-20 14Z" fill="$"/><path d="M50 36c12 4 16 14 8 26-12-2-16-12-8-26Z" fill="${W}"/>` },
  '🌍': { from: '#67e8f9', to: '#2563eb', art: `${COIN}<path d="M30 20c10 4 18 2 20 12s-12 12-16 22-16 4-20-2 4-26 16-32ZM60 46c10-4 24 0 26 8s-10 26-20 28-4-12-10-18-4-14 4-18Z" fill="#4ade80"/>` },
  '🍂': { from: '#fdba74', to: '#c2410c', art: `<path d="M18 82c0-40 22-62 64-64 2 40-18 66-56 62" fill="%"/><path d="M14 88C30 64 46 48 66 34M36 64V46M50 50h18" stroke="${W}" stroke-width="5" stroke-linecap="round" fill="none"/>` },
  '🌦': { from: '#93c5fd', to: '#3b82f6', art: `<circle cx="66" cy="32" r="20" fill="${SUN}"/><path d="M26 70a18 18 0 0 1 2-36 24 24 0 0 1 45 8 15 15 0 0 1 0 28Z" fill="${W}"/><path d="M34 78l-5 12M52 78l-5 12M70 78l-5 12" stroke="%" stroke-width="7" stroke-linecap="round"/>` },
  // History
  '🦖': { from: '#86efac', to: '#15803d', art: `<path d="M44 12h34a10 10 0 0 1 10 10v16H62v8h14v8H62c-2 16-10 22-10 34H38l-2-14-8 14H16c2-30 6-40-8-46 16-2 24-8 30-18Z" fill="%"/><circle cx="68" cy="24" r="4.5" fill="${W}"/><path d="M66 38l4 6 4-6 4 6 4-6" fill="${W}"/>` },
  '⏳': { from: '#fdba74', to: '#c2410c', art: `<path d="M30 18c0 16 14 22 14 32S30 66 30 82h40c0-16-14-22-14-32s14-16 14-32Z" fill="${W}"/><path d="M38 26h24c-2 8-8 12-12 17-4-5-10-9-12-17ZM37 78c2-8 9-12 13-18 4 6 11 10 13 18Z" fill="${EDGE}"/><path d="M22 14h56M22 86h56" stroke="%" stroke-width="10" stroke-linecap="round"/>` },
  '🌟': { from: '#fef08a', to: '#f59e0b', art: `<path d="${STAR}" fill="%" stroke="${W}" stroke-width="4" stroke-linejoin="round"/>` },
  '💡': { from: '#fef08a', to: '#f59e0b', art: `<path d="M50 8a30 30 0 0 0-17 54c4 3 6 6 6 10h22c0-4 2-7 6-10A30 30 0 0 0 50 8Z" fill="%"/><path d="M40 80h20M44 90h12" stroke="${W}" stroke-width="6" stroke-linecap="round"/><path d="M36 30a18 18 0 0 1 12-8" stroke="${W}" stroke-width="5" stroke-linecap="round" fill="none"/>` },
  '🏠': { from: '#fda4af', to: '#be123c', art: `<path d="M20 46h60v42H20Z" fill="${W}"/><path d="M50 10L92 48H8Z" fill="%"/><rect x="42" y="60" width="16" height="28" rx="3" fill="$"/><rect x="26" y="56" width="11" height="11" fill="#93c5fd"/><rect x="63" y="56" width="11" height="11" fill="#93c5fd"/>` },
  '🛠': { from: '#cbd5e1', to: '#64748b', art: `<path d="M22 84L68 38" stroke="#b45309" stroke-width="11" stroke-linecap="round"/><path d="M54 20l14-8 22 22-8 14-12-4-12-12Z" fill="%"/><path d="M80 84L40 44" stroke="${W}" stroke-width="9" stroke-linecap="round"/><path d="M14 22a18 18 0 0 0 22 24l10-10A18 18 0 0 0 22 14l12 12-8 8Z" fill="${W}"/>` },
  // Language
  '🔠': { from: '#f9a8d4', to: '#be185d', art: `<rect x="10" y="10" width="80" height="80" rx="18" fill="%"/><path d="M30 72l20-46 20 46M38 56h24" stroke="${W}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`, flagArt: `<rect x="8" y="8" width="84" height="84" rx="18" fill="%" stroke="${W}" stroke-width="4"/><g stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M30 72l20-46 20 46M38 56h24" stroke="${W}" stroke-width="19"/><path d="M30 72l20-46 20 46M38 56h24" stroke="#312e81" stroke-width="10"/></g>` },
  '🫧': { from: '#a5f3fc', to: '#22d3ee', art: `<g fill="%" fill-opacity="0.55" stroke="${W}" stroke-width="3"><circle cx="38" cy="56" r="28"/><circle cx="74" cy="32" r="17"/><circle cx="76" cy="76" r="11"/></g><path d="M22 48a18 18 0 0 1 12-11M64 26a11 11 0 0 1 7-5" stroke="${W}" stroke-width="5" stroke-linecap="round" fill="none"/>`, flagArt: `<g fill="%" stroke="${W}" stroke-width="3"><circle cx="38" cy="56" r="28"/><circle cx="74" cy="32" r="17"/><circle cx="76" cy="76" r="11"/></g><path d="M22 48a18 18 0 0 1 12-11M64 26a11 11 0 0 1 7-5" stroke="${W}" stroke-width="5" stroke-linecap="round" fill="none"/>` },
  '🔗': { from: '#c4b5fd', to: '#6d28d9', art: `<g fill="none" stroke-width="11" stroke-linecap="round"><path d="M44 56L30 70a15 15 0 0 1-21-21l18-18a15 15 0 0 1 21 0" transform="translate(6 2)" stroke="%"/><path d="M56 44l14-14a15 15 0 0 1 21 21L73 69a15 15 0 0 1-21 0" transform="translate(-6 -2)" stroke="${W}"/></g>`, flagArt: `<g fill="%" stroke="${W}" stroke-width="3" fill-rule="evenodd"><path d="M22 34h24a20 20 0 0 1 0 40H22a20 20 0 0 1 0-40Zm2 13a7 7 0 0 0 0 14h20a7 7 0 0 0 0-14Z" transform="rotate(-45 34 54) translate(-2 4)"/><path d="M54 26h24a20 20 0 0 1 0 40H54a20 20 0 0 1 0-40Zm2 13a7 7 0 0 0 0 14h20a7 7 0 0 0 0-14Z" transform="rotate(-45 66 46) translate(2 -4)"/></g>` },
  '🎶': { from: '#f9a8d4', to: '#db2777', art: `<path d="M38 74V24l42-10v50" stroke="${W}" stroke-width="7" stroke-linejoin="round" fill="none"/><path d="M38 36l42-10" stroke="${W}" stroke-width="7"/><ellipse cx="28" cy="76" rx="14" ry="11" fill="%"/><ellipse cx="70" cy="66" rx="14" ry="11" fill="%"/>`, flagArt: `<path d="M40 70V26l42-10v46" stroke="${W}" stroke-width="7" stroke-linejoin="round" fill="none"/><path d="M40 38l42-10" stroke="${W}" stroke-width="7"/><g fill="%" stroke="${W}" stroke-width="3"><ellipse cx="26" cy="74" rx="21" ry="17"/><ellipse cx="68" cy="66" rx="21" ry="17"/></g>` },
  '🧱': { from: '#fdba74', to: '#c2410c', art: `<g fill="%"><rect x="8" y="20" width="38" height="18" rx="4"/><rect x="50" y="20" width="42" height="18" rx="4"/><rect x="8" y="42" width="24" height="18" rx="4"/><rect x="36" y="42" width="34" height="18" rx="4"/><rect x="74" y="42" width="18" height="18" rx="4"/><rect x="8" y="64" width="38" height="18" rx="4"/><rect x="50" y="64" width="42" height="18" rx="4"/></g>` },
  '🔎': { from: '#67e8f9', to: '#0e7490', art: `<path d="M62 62l26 26" stroke="$" stroke-width="13" stroke-linecap="round"/><circle cx="42" cy="42" r="30" fill="%"/><circle cx="42" cy="42" r="21" fill="${W}" opacity="0.92"/><path d="M32 50l10-22 10 22M36 43h12" stroke="$" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`, flagArt: `<path d="M62 62l26 26" stroke="$" stroke-width="13" stroke-linecap="round"/><circle cx="42" cy="42" r="33" fill="$"/><circle cx="42" cy="42" r="27" fill="%" stroke="${W}" stroke-width="3"/>` },
  '🎙': { from: '#93c5fd', to: '#1d4ed8', art: `<rect x="35" y="8" width="30" height="50" rx="15" fill="%"/><path d="M22 46a28 28 0 0 0 56 0M50 74v16M34 92h32" stroke="${W}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M42 24h16M42 36h16" stroke="${W}" stroke-width="4" stroke-linecap="round" opacity="0.8"/>`, flagArt: `<rect x="30" y="6" width="40" height="56" rx="20" fill="%" stroke="${W}" stroke-width="3"/><path d="M20 46a30 30 0 0 0 60 0M50 76v14M34 92h32" stroke="${W}" stroke-width="7" stroke-linecap="round" fill="none"/>` },
  // Logic
  '🔁': { from: '#c4b5fd', to: '#7c3aed', art: `<path d="M18 46c0-14 8-20 20-20h40M82 54c0 14-8 20-20 20H22" stroke="%" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M72 10l18 16-18 16ZM28 58L10 74l18 16Z" fill="${W}"/>` },
  '👤': { from: '#94a3b8', to: '#334155', art: `<circle cx="50" cy="32" r="20" fill="%"/><path d="M12 92c0-24 16-38 38-38s38 14 38 38Z" fill="%"/><path d="M62 20a20 20 0 0 1 2 24" stroke="${W}" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.6"/>` },
  '🪞': { from: '#a5f3fc', to: '#0891b2', art: `<ellipse cx="50" cy="42" rx="30" ry="36" fill="%"/><ellipse cx="50" cy="42" rx="22" ry="28" fill="${W}" opacity="0.9"/><path d="M50 78v14M34 92h32" stroke="%" stroke-width="9" stroke-linecap="round"/><path d="M38 48l16-18M50 56l12-14" stroke="$" stroke-width="4" stroke-linecap="round"/>` },
  '🧠': { from: '#f9a8d4', to: '#db2777', art: `<path d="M48 14c-14-4-24 6-22 16-12 2-16 16-8 24-6 12 2 24 14 24 2 12 14 14 18 8V20ZM52 14c14-4 24 6 22 16 12 2 16 16 8 24 6 12-2 24-14 24-2 12-14 14-18 8V20Z" fill="%"/><path d="M34 36c6 0 8 4 8 8M66 36c-6 0-8 4-8 8M32 62c6 0 10-4 10-8M68 62c-6 0-10-4-10-8" stroke="${W}" stroke-width="4" stroke-linecap="round" fill="none"/>` },
  '🕰': { from: '#fdba74', to: '#9a3412', art: `${COIN}<circle cx="50" cy="50" r="32" fill="${W}"/><path d="M50 30v20l14 9" stroke="$" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="50" cy="50" r="4" fill="${EDGE}"/>` },
  // Astronomy, art
  '🪐': { from: '#fde68a', to: '#d97706', art: `<circle cx="50" cy="50" r="28" fill="%"/><path d="M14 66c-12 14 2 18 36 2s58-40 46-48c-4-3-12-1-22 4" stroke="${W}" stroke-width="6" stroke-linecap="round" fill="none"/>` },
  '🎨': { from: '#fde68a', to: '#d97706', art: `<path d="M50 10c-26 0-42 18-42 40s18 40 42 40c10 0 12-8 8-14s0-14 10-14h10c8 0 14-6 14-16C92 24 72 10 50 10Z" fill="%"/><circle cx="32" cy="40" r="8" fill="#ef4444"/><circle cx="52" cy="28" r="8" fill="#3b82f6"/><circle cx="72" cy="40" r="8" fill="#22c55e"/><circle cx="30" cy="62" r="8" fill="#a855f7"/>` },
  '🌈': { from: '#f87171', to: '#dc2626', art: `<g fill="none" stroke-width="10"><path d="M10 78a40 40 0 0 1 80 0" stroke="#ef4444"/><path d="M20 78a30 30 0 0 1 60 0" stroke="${SUN}"/><path d="M30 78a20 20 0 0 1 40 0" stroke="#22c55e"/><path d="M40 78a10 10 0 0 1 20 0" stroke="#3b82f6"/></g><ellipse cx="22" cy="80" rx="16" ry="9" fill="${W}"/><ellipse cx="78" cy="80" rx="16" ry="9" fill="${W}"/>` },
};

/** The flags a game's drawing may wear (60 × 40), by the emoji of its set: a language game is told by its country. */
const FLAGS: Record<string, string> = {
  '🇺🇦': '<path d="M0 0h60v40H0Z" fill="#1d6fe0"/><path d="M0 20h60v20H0Z" fill="#ffd500"/>',
  '🇵🇱': '<path d="M0 0h60v40H0Z" fill="#ffffff"/><path d="M0 20h60v20H0Z" fill="#dc143c"/>',
  '🇬🇧': '<path d="M0 0h60v40H0Z" fill="#1c3f94"/><path d="M0 0l60 40M60 0L0 40" stroke="#ffffff" stroke-width="8"/><path d="M0 0l60 40M60 0L0 40" stroke="#d8112c" stroke-width="3"/><path d="M30 0v40M0 20h60" stroke="#ffffff" stroke-width="14"/><path d="M30 0v40M0 20h60" stroke="#d8112c" stroke-width="8"/>',
};

/** An emoji without its variation mark: `🗺️` and `🗺` are the same thing. */
const bare = (emoji: string): string => emoji.replace(/️/g, '');

/**
 * The drawing of a game's emoji as SVG markup; null — none drawn, the emoji is shown. `flag` — the emoji of the game's set:
 * when it is a flag we draw, every painted part of the drawing wears it.
 */
export function gameIconSvg(emoji: string, flag?: string): string | null {
  const key = bare(emoji);
  const d = DRAWINGS[key];
  if (!d) return null;
  // The same icon may stand on a page many times: its gradient is the same wherever the id is found first.
  const fill = `game-${[...key].map((c) => c.codePointAt(0)!.toString(16)).join('-')}`;
  const flagArt = flag && FLAGS[flag];
  if (flagArt) {
    const id = `flag-${[...flag].map((c) => c.codePointAt(0)!.toString(16)).join('-')}`;
    // The pattern is laid over each part by itself, so every brick and bubble is a whole flag.
    const painted = (d.flagArt ?? d.art).split('%').join(`url(#${id})`).split('$').join(d.to);
    return `<svg class="icon-game" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="1em" height="1em" aria-hidden="true" focusable="false"><defs><pattern id="${id}" width="1" height="1" viewBox="0 0 60 40" preserveAspectRatio="xMidYMid slice">${flagArt}</pattern></defs>${painted}</svg>`;
  }
  const art = d.art.split('%').join(`url(#${fill})`).split('$').join(d.to);
  return `<svg class="icon-game" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="1em" height="1em" aria-hidden="true" focusable="false"><defs><linearGradient id="${fill}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${d.from}"/><stop offset="1" stop-color="${d.to}"/></linearGradient></defs>${art}</svg>`;
}

export const GAME_ICON_EMOJIS = Object.keys(DRAWINGS);
