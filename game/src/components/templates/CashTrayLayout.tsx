import { ArtIcon } from '@/components/art/ArtIcon';
import { useT, type AppKey } from '@/core/translator';
import { AnimatePresence, motion } from 'framer-motion';
import { useState, type CSSProperties } from 'react';
import { useSound } from '@/core/audio/useSound';
import { useSayT } from '@/core/audio/useSpeech';
import type { CashTrayPayload } from '@/core/game/templates/types';
import { cn } from '@/core/utils/cn';
import { currencyOf } from '@/core/game/content/currency';
import { Bubble, CardFace, Glyphs, PULSE, type LayoutProps } from './parts';
import { useDragDrop } from './useDragDrop';
import styles from './Templates.module.css';

/** The colour (hue) of a paper note by its value — like real notes, each is its own. */
const NOTE_HUE: Record<number, number> = { 1: 30, 2: 185, 5: 205, 10: 350, 20: 140, 50: 275, 100: 75, 200: 325 };
/** How much of the cash bar is the price: the rest is room to see an overflow. */
const BAR_ROOM = 1.25;
/** A coin's metal and size by its value in small change (PRD v4.1 §2.2): copper, steel, brass, growing. */
const COIN: Record<number, { metal: 'copper' | 'steel' | 'brass'; size: number }> = {
  1: { metal: 'copper', size: 42 },
  2: { metal: 'copper', size: 46 },
  5: { metal: 'steel', size: 50 },
  10: { metal: 'steel', size: 54 },
  20: { metal: 'brass', size: 56 },
  25: { metal: 'brass', size: 58 },
  50: { metal: 'brass', size: 62 },
};

/** Can some of `values` (each used once) add up to exactly `sum`? */
function reachable(sum: number, values: readonly number[]): boolean {
  if (sum === 0) return true;
  let can = new Set([0]);
  for (const v of values) can = new Set([...can, ...[...can].map((c) => c + v).filter((c) => c <= sum)]);
  return can.has(sum);
}

/**
 * Cash tray (UI_DRAG_MATCH family) — a thing (or a basket of things) with a price tag; drag or tap coins and notes
 * onto the till tray until they add up exactly. Going over is not a failure: the till just asks to take a little back.
 * With `ask` what is laid is the change.
 *
 * The money (PRD v4.1 §2.2): whole money is ALWAYS a paper note (1, 2, 5 … 200), small change ALWAYS a round coin
 * (1, 2, 5, 10, 25, 50 — copper, steel, brass, bigger as they are worth more) — a child tells them apart by shape
 * alone, so there are no round wholes. One purse, no «notes» / «coins» headings, the money in it in order of value.
 *
 * The ladder of hints is drawn on the board (`hintRung`): first the Smart Cash Bar under the tray (§2.4) — one bar
 * filling up to the price's notch, blue below it, green on the dot, red past it — and the kind of money still
 * missing pulses in the purse (§2.5: coins when small change is missing, notes when whole money is); then the sum
 * taken apart the way it is paid («30 + 7»), those too big for what is left faded; at last the outlines of the coins
 * that make the sum on the tray, those coins blinking in the purse.
 */
export function CashTrayLayout({ payload, callbacks, hintActive, hintRung = -1 }: LayoutProps<CashTrayPayload>) {
  const t = useT();
  const { item, price, wallet, minor = false, basket, ask, parts, exact = [] } = payload;
  const money = currencyOf(payload.currency);
  /** The money in the words of the game's language: «грн» on a price tag, «5 гривень» for a screen reader. */
  const short = t(`currency.short.${money.id}` as AppKey);
  const small = t(`currency.minor.${money.id}` as AppKey);
  const isSmall = (value: number) => minor && value < 100;
  const whole = (value: number) => (minor ? value / 100 : value);
  const sumOf = (value: number) => (isSmall(value) ? `${value} ${small}` : t(`currency.count.${money.id}` as AppKey, { count: whole(value) }));
  /** A sum as written: «37 грн», or «10 грн 50 коп» in small change. */
  const written = (value: number) => {
    if (!minor) return `${value} ${short}`;
    const [w, c] = [Math.floor(value / 100), value % 100];
    return [w ? `${w} ${short}` : '', c ? `${c} ${small}` : ''].filter(Boolean).join(' ') || `0 ${short}`;
  };
  const isNote = (value: number) => !isSmall(value);
  const { playCode, chime } = useSound();
  const say = useSayT('hint');
  // Indices into `wallet` that currently sit on the tray.
  const [onTray, setOnTray] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);

  const sum = onTray.reduce((s, i) => s + wallet[i], 0);
  const over = sum > price;
  const left = Math.max(0, price - sum);
  const boxed = hintRung >= 0;
  const sorted = hintRung >= 1 && !solved;
  const traced = hintRung >= 2 && !solved;

  const settle = (next: number[]) => {
    const total = next.reduce((s, i) => s + wallet[i], 0);
    setOnTray(next);
    if (total === price) {
      setSolved(true);
      playCode('SND_DROP_SLOT');
      callbacks.onSuccess();
    } else if (total > price && sum <= price) {
      // Count the overshoot once, at the moment it happens.
      say('tpl.tooMuch');
      callbacks.onMistake();
    }
  };

  const add = (index: number) => {
    if (solved || onTray.includes(index)) return;
    chime(onTray.length);
    settle([...onTray, index]);
  };
  const remove = (index: number) => {
    if (solved) return;
    playCode('SND_DRAG_START');
    settle(onTray.filter((i) => i !== index));
  };
  const dnd = useDragDrop((id) => add(Number(id)), solved);

  const face = (value: number) =>
    isNote(value) ? (
      // A paper note: the value in two corners and in the middle, tinted by how much it is worth.
      <span className={cn(styles.money, styles.note)} style={{ '--note': NOTE_HUE[whole(value)] ?? 150 } as CSSProperties}>
        <i aria-hidden>{whole(value)}</i>
        {whole(value)}
        <small>{money.sign}</small>
        <i aria-hidden>{whole(value)}</i>
      </span>
    ) : (
      // A round metal coin of small change: its size and metal tell its value, the number is struck big.
      <span className={cn(styles.money, styles.coin, styles[`coin_${COIN[value]?.metal ?? 'brass'}`])} style={{ '--coin': `${COIN[value]?.size ?? 56}px` } as CSSProperties}>
        {value}
        <small>{small}</small>
      </span>
    );

  // The kind of money still missing pulses in the purse while the first rung is up (§2.5): small change when what
  // is left cannot be laid in notes (a part under a whole, or no notes left that make it), notes otherwise.
  const inPurse = wallet.map((_, i) => i).filter((i) => !onTray.includes(i));
  const notesLeft = inPurse.map((i) => wallet[i]).filter(isNote);
  const missing: 'notes' | 'coins' | null =
    !boxed || solved || traced || left === 0 ? null : !minor || (left % 100 === 0 && reachable(left, notesLeft)) ? 'notes' : 'coins';
  // The purse in order of value, the biggest first; on the second rung what is bigger than what is still missing fades.
  const order = wallet.map((_, i) => i).sort((a, b) => wallet[b] - wallet[a] || a - b);
  const outlines = traced ? exact.filter((i) => !onTray.includes(i)) : [];

  return (
    <div className="stack">
      <div className={styles.shopItem}>
        {basket ? (
          <div className={styles.basket}>
            {basket.map((line, i) => (
              <span key={i} className={styles.basketLine}>
                <CardFace card={line.item} speaker={false} />
                {line.count > 1 && <span className={styles.basketCount}>× {line.count}</span>}
                <span className={cn(styles.priceTag, styles.priceTagSmall)}>{line.tag}</span>
              </span>
            ))}
          </div>
        ) : (
          <button type="button" className={styles.shopToy} onClick={callbacks.speakPrompt}>
            <CardFace card={item} speaker={false} />
          </button>
        )}
        {!basket && !ask && <span className={cn(styles.priceTag, boxed && styles.priceTagBig)}>{payload.tag ?? written(price)}</span>}
      </div>
      {ask && (
        <button type="button" className={styles.shopAsk} onClick={callbacks.speakPrompt}>
          <Glyphs glyphs={ask} />
        </button>
      )}

      <motion.div
        className={cn(styles.till, solved && styles.correct, over && styles.tillOver)}
        animate={solved ? PULSE : { scale: 1 }}
        {...dnd.target('tray')}
      >
        {onTray.length === 0 && outlines.length === 0 && <span className={styles.tillEmpty}><ArtIcon id="receipt" /></span>}
        {onTray.map((index) => (
          <button key={index} type="button" className={styles.moneyBtn} onClick={() => remove(index)} aria-label={t('tpl.takeBack', { amount: sumOf(wallet[index]) })}>
            {face(wallet[index])}
          </button>
        ))}
        {outlines.map((index) => (
          <span key={`ghost-${index}`} className={styles.moneyGhost} aria-hidden>
            {face(wallet[index])}
          </span>
        ))}
        {(hintActive || over || solved) && <span className={styles.tillSum}>= {written(sum)}</span>}
      </motion.div>
      <AnimatePresence>{over && !solved && <Bubble>{t('tpl.tooMuch')}</Bubble>}</AnimatePresence>

      {/* The Smart Cash Bar (§2.4): the price is the notch; blue on the way, green on the dot, the part past it red. */}
      {boxed && (
        <div className={styles.cashBar} aria-label={t('tpl.shop.box', { have: written(sum), need: written(price) })}>
          <div className={cn(styles.cashTrack, sum === price && styles.cashExact)}>
            <span className={styles.cashFill} style={{ transform: `scaleX(${Math.min(sum, price) / (price * BAR_ROOM)})` }} />
            {over && (
              <span
                className={styles.cashOver}
                style={{ left: `${100 / BAR_ROOM}%`, transform: `scaleX(${Math.min(sum - price, price * (BAR_ROOM - 1)) / (price * (BAR_ROOM - 1))})` }}
              />
            )}
            <span className={styles.cashNotch} style={{ left: `${100 / BAR_ROOM}%` }} />
          </div>
          {/* What lies on the tray now, «12 грн 50 коп» — read aloud at a tap like any label. */}
          <span className={styles.cashSum}>{written(sum)}</span>
        </div>
      )}
      {sorted && parts && parts.length > 1 && (
        <div className={styles.parts} aria-hidden>
          {parts.map((part, i) => (
            <span key={i} className={styles.part}>
              {i > 0 && <b>+</b>}
              <span>{part}</span>
            </span>
          ))}
        </div>
      )}

      {/* ONE purse (§2.2): notes and coins together, in order of value — no headings; the shape tells which is which. */}
      <div className={styles.purse}>
        <div className={styles.tray} role="group">
          {order
            .filter((index) => !onTray.includes(index))
            .map((index) => {
              const value = wallet[index];
              const tooBig = sorted && value > left;
              const lit = traced && exact.includes(index);
              const pulse = missing !== null && (missing === 'notes') === isNote(value);
              return (
                <div
                  key={index}
                  className={cn(styles.moneyBtn, tooBig && styles.moneyFaded, lit && 'hint-blink', pulse && styles.moneyPulse)}
                  style={dnd.styleFor(String(index))}
                  {...dnd.bind(String(index))}
                  onClick={() => add(index)}
                  role="button"
                  aria-label={sumOf(value)}
                >
                  {face(value)}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
