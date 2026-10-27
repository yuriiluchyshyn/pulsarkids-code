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
const NOTE_HUE: Record<number, number> = { 5: 205, 10: 350, 20: 140, 50: 275, 100: 75, 200: 325 };
/** How much of the money box is the price: the rest is room to see an overflow. */
const BOX_ROOM = 1.25;

/**
 * Cash tray (UI_DRAG_MATCH family) — a thing (or a basket of things) with a price tag; drag or tap coins and notes
 * onto the till tray until they add up exactly. Going over is not a failure: the till just asks to take a little back.
 * Small change is round metal coins; everything bigger is a paper note in the colour of its value. With `minor` the
 * sums are in kopecks / cents, and the little coins are labelled in them. With `ask` what is laid is the change.
 *
 * The ladder of hints is drawn on the board (`hintRung`): first a money box under the tray, filling with every coin
 * up to the price's mark (two boxes, wholes and small change, for a price with kopecks); then the sum taken apart the
 * way it is paid («30 + 7») and the purse lined up from the biggest coin, those too big for what is left faded; at last
 * the outlines of the coins that make the sum on the tray, those coins blinking in the purse.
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
  const isNote = (value: number) => !isSmall(value) && !money.coins.includes(whole(value));
  const { playCode, chime } = useSound();
  const say = useSayT('hint');
  // Indices into `wallet` that currently sit on the tray.
  const [onTray, setOnTray] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);

  const sum = onTray.reduce((s, i) => s + wallet[i], 0);
  const over = sum > price;
  const left = Math.max(0, price - sum);
  const boxed = hintRung >= 0 && !solved;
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
      <span className={cn(styles.money, styles.coin, (isSmall(value) ? value >= 10 : whole(value) >= 5) && styles.coinGold)}>
        {isSmall(value) ? value : whole(value)}
        <small>{isSmall(value) ? small : money.sign}</small>
      </span>
    );

  // The money box: one for the whole sum, or two — wholes and small change — for a price with kopecks.
  const boxes =
    minor && price % 100 && price >= 100
      ? [
          { need: price - (price % 100), have: onTray.filter((i) => !isSmall(wallet[i])).reduce((s, i) => s + wallet[i], 0) },
          { need: price % 100, have: onTray.filter((i) => isSmall(wallet[i])).reduce((s, i) => s + wallet[i], 0) },
        ]
      : [{ need: price, have: sum }];
  // The purse, lined up from the biggest on the second rung; what is bigger than what is still missing fades.
  const order = wallet.map((_, i) => i);
  if (sorted) order.sort((a, b) => wallet[b] - wallet[a]);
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
        {onTray.length === 0 && outlines.length === 0 && <span className={styles.tillEmpty}>🧾</span>}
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

      {boxed && (
        <div className={styles.boxes}>
          {boxes.map((box, i) => (
            <div key={i} className={styles.box} aria-label={t('tpl.shop.box', { have: written(box.have), need: written(box.need) })}>
              <div className={styles.boxTrack}>
                <span className={cn(styles.boxFill, box.have > box.need && styles.boxOver)} style={{ transform: `scaleX(${Math.min(1, box.have / (box.need * BOX_ROOM))})` }} />
                <span className={styles.boxMark} style={{ left: `${100 / BOX_ROOM}%` }} />
              </div>
              <span className={styles.boxNeed}>{written(box.need)}</span>
            </div>
          ))}
          {left > 0 && sum > 0 && <span className={styles.boxLeft}>{t('tpl.shop.left', { left: written(left) })}</span>}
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

      {/* The purse in two parts (TRS 2.6): paper notes in one, coins in the other — each kind of money in its own place. */}
      <div className={styles.purse}>
        {(['notes', 'coins'] as const).map((zone) => {
          const here = order.filter((index) => !onTray.includes(index) && isNote(wallet[index]) === (zone === 'notes'));
          if (here.length === 0) return null;
          return (
            <div key={zone} className={cn(styles.purseZone, zone === 'notes' ? styles.purseNotes : styles.purseCoins)} role="group" aria-label={t(`tpl.shop.${zone}`)}>
              <span className={styles.purseLabel} aria-hidden>
                {t(`tpl.shop.${zone}`)}
              </span>
              <div className={styles.tray}>
                {here.map((index) => {
                  const value = wallet[index];
                  const tooBig = sorted && value > left;
                  const lit = traced && exact.includes(index);
                  return (
                    <div
                      key={index}
                      className={cn(styles.moneyBtn, tooBig && styles.moneyFaded, lit && 'hint-blink')}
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
          );
        })}
      </div>
    </div>
  );
}
