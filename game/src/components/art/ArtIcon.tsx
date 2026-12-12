import { gameFile } from '@/core/app/portal';
import type { ArtIconId } from '@/core/theme/theme.types';
import styles from './ArtIcon.module.css';

/** Drawn icons in the card-art style (`public/icons/<id>.webp`, skill `card-art`) that replace emoji. */
const FILES: Record<ArtIconId, string> = {
  ufo: 'icons/ufo.webp',
  key: 'icons/key.webp',
  star: 'icons/star.webp',
  resident: 'icons/resident.webp',
  'sky-cloud': 'icons/sky-cloud.webp',
  'sky-cloud-ice': 'icons/sky-cloud-ice.webp',
  'sky-cloud-storm': 'icons/sky-cloud-storm.webp',
  'sky-cloud-dust': 'icons/sky-cloud-dust.webp',
  'sky-cloud-gold': 'icons/sky-cloud-gold.webp',
  'sky-wind': 'icons/sky-wind.webp',
  'sky-ship': 'icons/sky-ship.webp',
  'sky-ufo': 'icons/sky-ufo.webp',
  'sky-balloon': 'icons/sky-balloon.webp',
  'sky-comet': 'icons/sky-comet.webp',
  'sky-bolt': 'icons/sky-bolt.webp',
  'sky-snow': 'icons/sky-snow.webp',
  'cottage': 'icons/cottage.webp',
  'tulip': 'icons/tulip.webp',
  'gift': 'icons/gift.webp',
  'satellite': 'icons/satellite.webp',
  'crane': 'icons/crane.webp',
  'lock': 'icons/lock.webp',
  'unlock': 'icons/unlock.webp',
  'gem': 'icons/gem.webp',
  'earth': 'icons/earth.webp',
  'rocket': 'icons/rocket.webp',
  'sparkles': 'icons/sparkles.webp',
  'moon': 'icons/moon.webp',
  'sun': 'icons/sun.webp',
  'sunrise': 'icons/sunrise.webp',
  'galaxy': 'icons/galaxy.webp',
  'ringed-planet': 'icons/ringed-planet.webp',
  'telescope': 'icons/telescope.webp',
  'fog': 'icons/fog.webp',
  'trophy': 'icons/trophy.webp',
  'party': 'icons/party.webp',
  'shooting-star': 'icons/shooting-star.webp',
  'bow': 'icons/bow.webp',
  'target': 'icons/target.webp',
  'bulb': 'icons/bulb.webp',
  'thumbs-up': 'icons/thumbs-up.webp',
  'speaker': 'icons/speaker.webp',
  'question': 'icons/question.webp',
  'plus': 'icons/plus.webp',
  'play': 'icons/play.webp',
  'check': 'icons/check.webp',
  'refresh': 'icons/refresh.webp',
  'repeat': 'icons/repeat.webp',
  'point-up': 'icons/point-up.webp',
  'puzzle': 'icons/puzzle.webp',
  'mic': 'icons/mic.webp',
  'journal': 'icons/journal.webp',
  'basket': 'icons/basket.webp',
  'fuel': 'icons/fuel.webp',
  'battery': 'icons/battery.webp',
  'flame': 'icons/flame.webp',
  'envelope': 'icons/envelope.webp',
  'letter': 'icons/letter.webp',
  'phone': 'icons/phone.webp',
  'link': 'icons/link.webp',
  'trash': 'icons/trash.webp',
  'calendar': 'icons/calendar.webp',
  'clock': 'icons/clock.webp',
  'crystal-ball': 'icons/crystal-ball.webp',
  'egg': 'icons/egg.webp',
  'bubbles': 'icons/bubbles.webp',
  'mushroom': 'icons/mushroom.webp',
  'clapper': 'icons/clapper.webp',
  'receipt': 'icons/receipt.webp',
  'log': 'icons/log.webp',
  'pencil': 'icons/pencil.webp',
  'door': 'icons/door.webp',
  'home': 'icons/home.webp',
  'warning': 'icons/warning.webp',
  'runner': 'icons/runner.webp',
  'sleep': 'icons/sleep.webp',
  'dove': 'icons/dove.webp',
  'racecar': 'icons/racecar.webp',
  'unicorn': 'icons/unicorn.webp',
  'lamb': 'icons/lamb.webp',
  'chick': 'icons/chick.webp',
  'hug': 'icons/hug.webp',
  'monkey': 'icons/monkey.webp',
  'sad-cat': 'icons/sad-cat.webp',
  'rainbow': 'icons/rainbow.webp',
};

/** Icons with a breathing glow behind them. */
const GLOWS: ReadonlySet<ArtIconId> = new Set<ArtIconId>(['star']);

/** One drawn icon, sized by the text around it (1em) unless `size` says otherwise; decorative. */
export function ArtIcon({ id, className, size }: { id: ArtIconId; className?: string; size?: string }) {
  const img = (
    <img
      src={gameFile(FILES[id])}
      alt=""
      aria-hidden
      draggable={false}
      className={className ? `${styles.icon} ${className}` : styles.icon}
      style={size ? { width: size, height: size } : undefined}
    />
  );
  // The star's glow is CSS, not part of the picture: it breathes.
  return GLOWS.has(id) ? <span className={styles.glow}>{img}</span> : img;
}

/** The theme's artifact: its drawn picture when the theme has one, else its emoji. */
export function ArtifactIcon({ artifact, className }: { artifact: { emoji: string; icon?: ArtIconId }; className?: string }) {
  return artifact.icon ? <ArtIcon id={artifact.icon} className={className} /> : <>{artifact.emoji}</>;
}
