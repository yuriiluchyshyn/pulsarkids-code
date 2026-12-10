import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type WheelEvent } from 'react';
import { adminApi, type MailTimelineData, type MailTimelineItem } from '@/core/account/api/client';
import { InfoTip } from '@/components/ui/InfoTip';
import { MAIL_SCENARIOS } from './mailScenarios';
import { START_PX_PER_DAY, rowsOf, spanOf, stamp, ticksOf, widthOf, xOf, zoomAround } from './mailTimelineLayout';
import { errorText } from './shared';
import styles from './Admin.module.css';
import detail from './AccountDetail.module.css';
import css from './MailTimeline.module.css';

/**
 * The card «Листи» of an unfolded account (docs/specs/features/admin-mail-timeline.feature): every letter of the family
 * on a strip of time — sent (green), failed (red), planned for 90 days (blue, dashed), and the marks of its
 * subscriptions — scrolled sideways by drag, wheel or the scrollbar, zoomed by the buttons or Ctrl/⌘ + wheel, its height
 * pulled by the corner; a tap opens the letter in Brevo in a new tab. Under it every family template of Brevo with its
 * state (the ones that only follow an event too) and the mailings, shown only: Brevo is where they change.
 */
export function MailTimeline({ adminKey, parentId }: { adminKey: string; parentId: number }) {
  const [data, setData] = useState<MailTimelineData | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    adminApi
      .mailTimeline(adminKey, parentId)
      .then((answer) => alive && setData(answer.timeline))
      .catch((err: unknown) => alive && setError(errorText(err)));
    return () => {
      alive = false;
    };
  }, [adminKey, parentId]);

  return (
    <section className={`${detail.card} ${detail.wide}`} data-testid="mail-timeline">
      <div className={css.head}>
        <h3 className={detail.title}>
          Листи{' '}
          <InfoTip
            label="Листи"
            text="Що родина отримала й що отримає: надіслані й не доставлені — з журналу Brevo (90 днів), заплановані — за тими самими правилами, що надсилають (на 90 днів наперед). Час — ваш, браузера. Пограла дитина — заплановані листи програм зсуваються. «≈» — орієнтовно: сценарії Brevo рахують від входу в список."
          />
        </h3>
        <Legend />
      </div>
      {error ? (
        <p className={styles.noteErr}>{error}</p>
      ) : !data ? (
        <p className={styles.meta}>Читаю листи з Brevo…</p>
      ) : (
        <>
          <Strip data={data} />
          <Templates data={data} />
          <Mailings data={data} />
        </>
      )}
    </section>
  );
}

function Legend() {
  return (
    <ul className={css.legend} aria-label="Позначення">
      <li><span className={`${css.swatch} ${css.sent}`} /> надіслано</li>
      <li><span className={`${css.swatch} ${css.failed}`} /> не доставлено</li>
      <li><span className={`${css.swatch} ${css.planned}`} /> заплановано</li>
      <li><span className={`${css.swatch} ${css.mark}`} /> підписка</li>
    </ul>
  );
}

const STATUS_CLASS: Record<MailTimelineItem['status'], string> = { SENT: css.sent, FAILED: css.failed, PLANNED: css.planned, MARK: css.mark };
const STATUS_NAME: Record<MailTimelineItem['status'], string> = { SENT: 'надіслано', FAILED: 'не доставлено', PLANNED: 'заплановано', MARK: 'підписка' };
const MARK_NAME: Record<NonNullable<MailTimelineItem['note']>, string> = {
  UNSUBSCRIBED: 'Відписка від усіх розсилок',
  UNSUBSCRIBED_BY_ADMIN: 'Відписано в Brevo',
  SPAM: 'Скарга на спам',
  SUBSCRIPTIONS_CHANGED: 'Зміна підписок',
  RANDOM_TOPIC: 'Випадковий із ще не надісланих',
  IF_PLAYING: 'Якщо діти гратимуть, — про те, чого ще не пробували',
  IF_QUIET: 'Якщо діти не гратимуть, — про гру, у яку ще не грали',
};
const scenarioTitle = (key: string) => (key === 'BREVO' ? 'Лист Brevo' : MAIL_SCENARIOS.find((s) => s.key === key)?.title ?? key);

/** What a point is called on the strip. */
function titleOf(item: MailTimelineItem): string {
  if (item.status === 'MARK') return item.note ? MARK_NAME[item.note] : 'Підписка';
  if (item.note === 'RANDOM_TOPIC' || item.note === 'IF_PLAYING' || item.note === 'IF_QUIET') return `${item.name} · ${MARK_NAME[item.note].toLowerCase()}`;
  return item.name;
}

const ROW_PX = 58;
const AXIS_PX = 34;
const ZOOM_STEP = 1.6;

function Strip({ data }: { data: MailTimelineData }) {
  const now = Date.parse(data.now);
  const items = data.items;
  const span = useMemo(() => spanOf(now, Date.parse(data.until), items.map((i) => Date.parse(i.at))), [now, data.until, items]);
  const [pxPerDay, setPxPerDay] = useState(START_PX_PER_DAY);
  const view = useRef<HTMLDivElement>(null);
  const pendingScroll = useRef<number | null>(null);

  const xs = items.map((i) => xOf(Date.parse(i.at), span, pxPerDay));
  const rows = rowsOf(xs);
  const rowCount = Math.max(1, ...rows.map((r) => r + 1));
  const ticks = useMemo(() => ticksOf(span, pxPerDay), [span, pxPerDay]);
  const width = widthOf(span, pxPerDay);
  const nowX = xOf(now, span, pxPerDay);

  // First look: «now» a third from the left, the past to its left and the plan to its right.
  useLayoutEffect(() => {
    const el = view.current;
    if (el) el.scrollLeft = Math.max(0, nowX - el.clientWidth / 3);
  }, []);
  // After a zoom the moment under the anchor stays where it was.
  useLayoutEffect(() => {
    if (view.current && pendingScroll.current !== null) {
      view.current.scrollLeft = pendingScroll.current;
      pendingScroll.current = null;
    }
  }, [pxPerDay]);

  const zoom = useCallback(
    (factor: number, anchor?: number) => {
      const el = view.current;
      if (!el) return;
      const z = zoomAround(pxPerDay, factor, el.scrollLeft, anchor ?? el.clientWidth / 2);
      pendingScroll.current = z.scrollLeft;
      setPxPerDay(z.pxPerDay);
    },
    [pxPerDay],
  );
  const toNow = () => {
    const el = view.current;
    if (el) el.scrollTo({ left: Math.max(0, nowX - el.clientWidth / 3), behavior: 'smooth' });
  };

  const onWheel = (e: WheelEvent<HTMLDivElement>) => {
    const el = view.current;
    if (!el) return;
    if (e.ctrlKey || e.metaKey) {
      zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - el.getBoundingClientRect().left);
    } else if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      el.scrollLeft += e.deltaY;
    }
  };
  // A page wheel would scroll the page under a Ctrl-zoom: React's wheel listener is passive, so this one is not.
  useEffect(() => {
    const el = view.current;
    if (!el) return;
    const stop = (e: globalThis.WheelEvent) => {
      if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) > Math.abs(e.deltaX)) e.preventDefault();
    };
    el.addEventListener('wheel', stop, { passive: false });
    return () => el.removeEventListener('wheel', stop);
  }, []);

  // Dragging the strip scrolls it; a drag never opens a letter.
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !view.current) return;
    drag.current = { x: e.clientX, left: view.current.scrollLeft, moved: false };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || !view.current) return;
    if (Math.abs(e.clientX - d.x) > 4) d.moved = true;
    if (d.moved) view.current.scrollLeft = d.left - (e.clientX - d.x);
  };
  const endDrag = () => {
    setTimeout(() => (drag.current = null), 0);
  };

  return (
    <div className={css.stripBox}>
      <div className={css.tools}>
        <span className={styles.meta}>
          {items.filter((i) => i.status === 'SENT').length} надіслано · {items.filter((i) => i.status === 'FAILED').length} не доставлено ·{' '}
          {items.filter((i) => i.status === 'PLANNED').length} заплановано
        </span>
        <span className={css.toolButtons}>
          <button type="button" className={styles.btn} onClick={() => zoom(1 / ZOOM_STEP)} aria-label="Зменшити масштаб" data-testid="zoom-out">−</button>
          <button type="button" className={styles.btn} onClick={() => zoom(ZOOM_STEP)} aria-label="Збільшити масштаб" data-testid="zoom-in">+</button>
          <button type="button" className={styles.btn} onClick={toNow}>Зараз</button>
          {data.contactUrl && (
            <a className={styles.btn} href={data.contactUrl} target="_blank" rel="noreferrer">Контакт у Brevo</a>
          )}
        </span>
      </div>
      <div
        ref={view}
        className={css.view}
        style={{ height: AXIS_PX + rowCount * ROW_PX + 24 }}
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        data-testid="mail-strip"
        data-px-per-day={pxPerDay}
      >
        <div className={css.canvas} style={{ width, minHeight: AXIS_PX + rowCount * ROW_PX }}>
          <div className={css.axis}>
            {ticks.map((t) => (
              <span key={t.at} className={`${css.tick} ${t.major ? css.major : ''}`} style={{ transform: `translateX(${xOf(t.at, span, pxPerDay)}px)` }}>
                {t.label}
              </span>
            ))}
          </div>
          {ticks.map((t) => (
            <span key={`g${t.at}`} className={`${css.grid} ${t.major ? css.major : ''}`} style={{ transform: `translateX(${xOf(t.at, span, pxPerDay)}px)` }} />
          ))}
          <span className={css.now} style={{ transform: `translateX(${nowX}px)` }} data-testid="now-line">
            <span>зараз</span>
          </span>
          {items.map((item, i) => {
            const at = Date.parse(item.at);
            const label = (
              <>
                <span className={css.when}>
                  {item.approximate ? '≈ ' : ''}
                  {stamp(at)}
                </span>
                <span className={css.name}>{titleOf(item)}</span>
                <span className={css.scenario}>{item.status === 'MARK' ? item.detail ?? '' : scenarioTitle(item.scenario)}</span>
              </>
            );
            const tip = [stamp(at), STATUS_NAME[item.status], titleOf(item), item.status === 'MARK' ? null : scenarioTitle(item.scenario), item.detail]
              .filter(Boolean)
              .join(' · ');
            const style = { transform: `translate(${xs[i]}px, ${AXIS_PX + rows[i] * ROW_PX}px)` };
            const cls = `${css.item} ${STATUS_CLASS[item.status]}`;
            return item.url ? (
              <a
                key={item.id}
                className={cls}
                style={style}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                title={tip}
                data-status={item.status}
                onClick={(e) => drag.current?.moved && e.preventDefault()}
              >
                {label}
              </a>
            ) : (
              <span key={item.id} className={cls} style={style} title={tip} data-status={item.status}>
                {label}
              </span>
            );
          })}
        </div>
      </div>
      {items.length === 0 && <p className={styles.meta}>Листів не було й не заплановано.</p>}
    </div>
  );
}

/** Every family template of Brevo, by scenario, with its newest state; a scenario that follows an event says when. */
function Templates({ data }: { data: MailTimelineData }) {
  const byScenario = new Map<string, MailTimelineData['templates']>();
  for (const one of data.templates) byScenario.set(one.scenario, [...(byScenario.get(one.scenario) ?? []), one]);
  if (byScenario.size === 0) return null;
  return (
    <div className={css.section}>
      <h4 className={css.subtitle}>
        Усі листи родині{' '}
        <InfoTip label="Усі листи родині" text="Кожен активний шаблон Brevo, що може прийти цій родині, за сценаріями. Колір — його останній стан на стрічці; сірий — ще не надсилався й не запланований. Натисніть — шаблон відкриється в Brevo." />
      </h4>
      <div className={css.scenarios}>
        {[...byScenario.entries()].map(([key, templates]) => {
          const scenario = MAIL_SCENARIOS.find((s) => s.key === key);
          const next = data.next[key];
          return (
            <div key={key} className={css.scenarioRow}>
              <div className={css.scenarioHead}>
                <strong>{scenarioTitle(key)}</strong>
                {scenario && <InfoTip label={scenario.title} text={`${scenario.when}. ${scenario.who}.`} />}
                {next && <span className={styles.meta}>наступний: {stamp(Date.parse(next))}</span>}
              </div>
              <div className={css.chips}>
                {templates.map((t) => (
                  <a
                    key={t.name}
                    className={`${css.chip} ${t.state ? STATUS_CLASS[t.state] : ''}`}
                    href={t.url}
                    target="_blank"
                    rel="noreferrer"
                    title={t.state && t.at ? `${STATUS_NAME[t.state]} ${stamp(Date.parse(t.at))}` : 'ще не надсилався'}
                  >
                    {t.name}
                  </a>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** The mailings and whether the family is in each: shown, never changed here (Brevo's lists are the truth). */
function Mailings({ data }: { data: MailTimelineData }) {
  return (
    <div className={css.section}>
      <h4 className={css.subtitle}>
        Розсилки{' '}
        <InfoTip label="Розсилки" text="На що підписаний акаунт — списки Brevo. Тут лише показ: змінює родина в кабінеті чи за посиланням у листі, або ви — у Brevo." />
      </h4>
      <ul className={css.mailings} data-testid="mailings">
        {data.subscriptions.map((one) => (
          <li key={one.mailing}>
            <label>
              <input type="checkbox" checked={one.on} disabled readOnly /> {one.title}
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
