/**
 * How every flag of the flag game is drawn, in a few letters — what the three-step help of «Вгадай прапор» (PRD v4.1
 * §3.2) says about it: the first step names its colours, the second its stripes and what stands on it.
 *
 * `layout:main:extra:symbol`
 *
 * - layout — `h` lying stripes (main = the stripes top to bottom), `v` standing stripes (left to right), `n` a cross
 *   pushed towards the pole (main = field, extra = cross), `c` a rectangle in the corner, `t` a triangle at the pole,
 *   `d` a slanting band, `p` mostly one colour, `q` anything else (nothing is said about its stripes).
 * - colours — `r` red, `w` white, `b` blue, `l` light blue, `y` yellow / gold, `g` green, `k` black, `o` orange,
 *   `m` maroon. `extra` — the colours of what is not a stripe (a triangle, a corner, a symbol).
 * - symbol — `s` a star or stars, `u` a sun, `c` a circle, `n` a crescent, `x` a cross, `l` a maple leaf, `e` a coat of
 *   arms or another picture, empty — none.
 *
 * Pure data, no words: the words are the language's (`flags.design` of `geography.json`).
 */
export type FlagLayout = 'h' | 'v' | 'n' | 'c' | 't' | 'd' | 'p' | 'q';
export type FlagColour = 'r' | 'w' | 'b' | 'l' | 'y' | 'g' | 'k' | 'o' | 'm';
export type FlagSymbol = 's' | 'u' | 'c' | 'n' | 'x' | 'l' | 'e';

export interface FlagDesign {
  layout: FlagLayout;
  /** The stripes in order (`h`, `v`), or the field's colours. */
  main: FlagColour[];
  /** Colours that are not stripes. */
  extra: FlagColour[];
  symbol?: FlagSymbol;
}

// prettier-ignore
const DESIGNS: Record<string, string> = {
  UA: 'h:by::', US: 'c:rw:b:s', GB: 'q:b:rw:x', FR: 'v:bwr::', DE: 'h:kry::', IT: 'v:gwr::', PL: 'h:wr::', JP: 'p:w:r:c',
  CA: 'v:rwr::l', ES: 'h:ryr::e', CN: 'p:r:y:s', BR: 'q:g:ybw:c', TR: 'p:r:w:n', GR: 'c:bw::x', EG: 'h:rwk:y:e', IN: 'h:owg:b:c',
  AU: 'c:b:wr:s', MX: 'v:gwr::e', AR: 'h:lwl:y:u', CH: 'p:r:w:x', SE: 'n:b:y:', NO: 'n:r:wb:', NL: 'h:rwb::', PT: 'v:gr:y:e',
  KR: 'p:w:rbk:c', IL: 'p:w:b:s', AT: 'h:rwr::', CZ: 't:wr:b:', BE: 'v:kyr::', DK: 'n:r:w:', FI: 'n:w:b:', IE: 'v:gwo::',
  HU: 'h:rwg::', RO: 'v:byr::', BG: 'h:wgr::', HR: 'h:rwb::e', SK: 'h:wbr::e', LT: 'h:ygr::', LV: 'h:mwm::', EE: 'h:bkw::',
  MD: 'v:byr::e', GE: 'p:w:r:x', SA: 'p:g:w:e', AE: 'h:gwk:r:', TH: 'h:rwbwr::', VN: 'p:r:y:s', ZA: 'q:rgb:kyw:', NZ: 'c:b:wr:s',
  CU: 't:bwbwb:rw:s', JM: 'q:gyk::x', CL: 'c:wr:b:s', CO: 'h:ybr::', PE: 'v:rwr::', IS: 'n:b:wr:', RS: 'h:rbw::e', SI: 'h:wbr::e',
  CY: 'p:w:yg:e', MT: 'v:wr::x', LU: 'h:rwl::', MC: 'h:rw::', KZ: 'p:l:y:u', AM: 'h:rbo::', AZ: 'h:lrg:w:n', UZ: 'h:lwg:w:n',
  MN: 'v:rbr:y:e', PK: 'v:wg::n', ID: 'h:rw::', PH: 't:br:wy:u', MY: 'c:rw:by:n', SG: 'h:rw::n', NP: 'q:rb:w:u', IR: 'h:gwr::e',
  IQ: 'h:rwk:g:e', QA: 'v:wm::', JO: 't:kwg:r:s', LB: 'h:rwr:g:e', MA: 'p:r:g:s', TN: 'p:r:w:n', DZ: 'v:gw:r:n', KE: 'h:krg:w:e',
  NG: 'v:gwg::', ET: 'h:gyr:b:s', GH: 'h:ryg:k:s', TZ: 'd:gb:yk:', VE: 'h:ybr:w:s', UY: 'h:wl:y:u', PY: 'h:rwb::e', BO: 'h:ryg::e',
  EC: 'h:ybr::e', CR: 'h:bwrwb::', PA: 'q:wrb::s', DO: 'q:brw::x', HT: 'h:br::e', BS: 't:lyl:k:', GT: 'v:lwl::e', HN: 'h:lwl::s',
  ME: 'p:r:y:e', MK: 'p:r:y:u', AL: 'p:r:k:e', BA: 'q:b:yw:s', AD: 'v:byr::e', LI: 'h:br:y:e', SM: 'h:wl::e', VA: 'v:yw::e',
  KP: 'h:brb:w:s', AF: 'v:krg::e', BD: 'p:g:r:c', LK: 'q:yom:g:e', MM: 'h:ygr:w:s', KH: 'h:brb:w:e', LA: 'h:rbr:w:c', BT: 'd:yo:w:e',
  MV: 'p:r:gw:n', KW: 't:gwr:k:', BH: 'v:wr::', OM: 'q:rwg::e', YE: 'h:rwk::', SY: 'q:rwkg::s', TJ: 'h:rwg:y:e', TM: 'p:g:rw:n',
  KG: 'p:r:y:u', BN: 'd:y:wkr:e', TL: 't:r:yk:s', LY: 'h:rkg:w:n', SD: 't:rwk:g:', SS: 't:krg:wby:s', SN: 'v:gyr::s', CI: 'v:owg::',
  CM: 'v:gry::s', UG: 'h:kyr:w:e', RW: 'h:lyg::u', ZW: 'h:gykr:w:e', ZM: 'p:g:rkoy:e', AO: 'h:rk:y:e', MZ: 't:gky:rw:e', MG: 'q:wrg::',
  NA: 'd:brg:wy:u', BW: 'h:lkl:w:', ML: 'v:gyr::', NE: 'h:owg::c', TD: 'v:byr::', BF: 'h:rg:y:s', GN: 'v:ryg::', SL: 'h:gwb::',
  LR: 'c:rw:bw:s', TG: 'c:gy:rw:s', BJ: 'q:gyr::', GA: 'h:gyb::', CG: 'd:gyr::', CD: 'd:lyr::s', CF: 'q:bwgyr::s', GQ: 'h:gwr:b:e',
  ER: 't:grb:y:e', DJ: 't:lg:wr:s', SO: 'p:l:w:s', BI: 'q:rgw::s', MW: 'h:krg::u', LS: 'h:bwg:k:e', SZ: 'h:bry:kw:e', MR: 'p:g:yr:n',
  GM: 'h:rbg:w:', GW: 't:yg:rk:s', CV: 'p:b:wry:s', ST: 'h:gyg:rk:s', KM: 'q:ywrb:gw:n', SC: 'q:byrwg::', MU: 'h:rbyg::', NI: 'h:lwl::e',
  SV: 'h:bwb::e', BZ: 'p:b:rw:e', GY: 't:g:wyrk:', SR: 'h:gwrwg:y:s', TT: 'd:r:wk:', BB: 'v:lyl:k:e', LC: 'p:l:ywk:e', VC: 'v:byg::e',
  GD: 'q:ryg::s', AG: 'q:krbwy::u', DM: 'p:g:ykwr:x', KN: 'd:gyr:kw:s', FJ: 'c:l:wrb:e', PG: 'd:rk:yw:e', WS: 'c:r:bw:s', TO: 'c:r:w:x',
  VU: 'q:rgky::e', SB: 'd:bgy:w:s', KI: 'q:rbwy::u', TV: 'c:l:wrby:s', NR: 'p:b:yw:s', PW: 'p:l:y:c', FM: 'p:l:w:s', MH: 'd:b:ow:s',
};

const letters = <T extends string>(s: string): T[] => [...s] as T[];

/** The design of a country's flag by its id (`ua`), or undefined when it is not listed. */
export function flagDesign(id: string): FlagDesign | undefined {
  const raw = DESIGNS[id.toUpperCase()];
  if (!raw) return undefined;
  const [layout, main, extra, symbol] = raw.split(':');
  return {
    layout: layout as FlagLayout,
    main: letters<FlagColour>(main),
    extra: letters<FlagColour>(extra),
    ...(symbol ? { symbol: symbol as FlagSymbol } : {}),
  };
}

/** Every colour on the flag once, in the order met. */
export const coloursOf = (d: FlagDesign): FlagColour[] => [...new Set([...d.main, ...d.extra])];

/** Every flag that has a design (for tests). */
export const DESIGNED: readonly string[] = Object.keys(DESIGNS).map((code) => code.toLowerCase());
