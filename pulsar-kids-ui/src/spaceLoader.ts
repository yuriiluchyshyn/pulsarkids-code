/**
 * The loading scene of Pulsar Kids: the Sun and the eight planets going round
 * it, the nearer the faster — as on the site's front page. One picture for
 * every wait, on the site and in the game; its look is `space-loader.css`.
 *
 * Each planet: its distance (a share of the box), the time of one lap and
 * where on the lap it starts. The laps are four times quicker than on the
 * front page — a loading scene has to visibly move.
 */
export const PLANETS = [
  { name: 'mercury', d: '25%', t: '3s', from: '-0.75s' },
  { name: 'venus', d: '33%', t: '4.25s', from: '-5.25s' },
  { name: 'earth', d: '42%', t: '5.75s', from: '-2.25s' },
  { name: 'mars', d: '50%', t: '7.5s', from: '-10s' },
  { name: 'jupiter', d: '63%', t: '12s', from: '-17.5s' },
  { name: 'saturn', d: '78%', t: '17s', from: '-6.25s' },
  { name: 'uranus', d: '88%', t: '23.25s', from: '-30s' },
  { name: 'neptune', d: '96%', t: '30s', from: '-15s' },
] as const;

/** `big` — a whole screen waits (the game's start); `small` — a part of a page or a window waits. */
export type SpaceLoaderSize = 'big' | 'small';

/** The words under the scene, without a «…» of their own: the scene's label draws its own dots, filling and emptying. */
export const loaderLabel = (label: string): string => label.replace(/\s*(…|\.{3})\s*$/, '');

const esc = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The scene as HTML, for pages with no framework (the site). The game draws the same markup in `SpaceLoader`. */
export function spaceLoaderHtml(label?: string, size: SpaceLoaderSize = 'small'): string {
  const orbits = PLANETS.map((p) => `<span class="space-loader-orbit" style="--d:${p.d};--t:${p.t};--from:${p.from}"><i class="space-loader-${p.name}"></i></span>`).join('');
  return `<div class="space-loader" data-size="${size}" role="status" aria-live="polite" data-round><div class="space-loader-system" aria-hidden="true"><span class="space-loader-sun"></span>${orbits}</div>${label ? `<p class="space-loader-label">${esc(loaderLabel(label))}</p>` : ''}</div>`;
}
