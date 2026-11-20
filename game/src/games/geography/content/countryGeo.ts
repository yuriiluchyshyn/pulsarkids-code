/**
 * What a child is told of a country's place in the world — non-text, so it lives here and not in a dictionary:
 * its land (`i` islands · `m` a country on a continent · `c` a whole continent) and its size among the countries
 * (`L` one of the largest · `S` one of the smallest · `E` the largest wholly in Europe · `-` neither).
 * The hints and facts of «Вгадай прапор» are made of it (PRD & Game Spec v2.5 §6–7).
 */
export type Land = 'i' | 'm' | 'c';
export type Size = 'L' | 'S' | 'E' | '-';

// prettier-ignore
const GEO: Record<string, string> = {
  ua: 'mE', us: 'mL', gb: 'i-', fr: 'm-', de: 'm-', it: 'm-', pl: 'm-', jp: 'i-', ca: 'mL', es: 'm-', cn: 'mL', br: 'mL',
  tr: 'm-', gr: 'm-', eg: 'm-', in: 'mL', au: 'cL', mx: 'mL', ar: 'mL', ch: 'm-', se: 'm-', no: 'm-', nl: 'm-', pt: 'm-',
  kr: 'm-', il: 'm-', at: 'm-', cz: 'm-', be: 'm-', dk: 'm-', fi: 'm-', ie: 'i-', hu: 'm-', ro: 'm-', bg: 'm-', hr: 'm-',
  sk: 'm-', lt: 'm-', lv: 'm-', ee: 'm-', md: 'm-', ge: 'm-', sa: 'mL', ae: 'm-', th: 'm-', vn: 'm-', za: 'm-', nz: 'i-',
  cu: 'i-', jm: 'i-', cl: 'm-', co: 'm-', pe: 'm-', is: 'i-', rs: 'm-', si: 'm-', cy: 'i-', mt: 'iS', lu: 'm-', mc: 'mS',
  kz: 'mL', am: 'm-', az: 'm-', uz: 'm-', mn: 'm-', pk: 'm-', id: 'i-', ph: 'i-', my: 'm-', sg: 'iS', np: 'm-', ir: 'm-',
  iq: 'm-', qa: 'm-', jo: 'm-', lb: 'm-', ma: 'm-', tn: 'm-', dz: 'mL', ke: 'm-', ng: 'm-', et: 'm-', gh: 'm-', tz: 'm-',
  ve: 'm-', uy: 'm-', py: 'm-', bo: 'm-', ec: 'm-', cr: 'm-', pa: 'm-', do: 'i-', ht: 'i-', bs: 'i-', gt: 'm-', hn: 'm-',
  me: 'm-', mk: 'm-', al: 'm-', ba: 'm-', ad: 'mS', li: 'mS', sm: 'mS', va: 'mS', kp: 'm-', af: 'm-', bd: 'm-', lk: 'i-',
  mm: 'm-', kh: 'm-', la: 'm-', bt: 'm-', mv: 'iS', kw: 'm-', bh: 'i-', om: 'm-', ye: 'm-', sy: 'm-', tj: 'm-', tm: 'm-',
  kg: 'm-', bn: 'i-', tl: 'i-', ly: 'm-', sd: 'm-', ss: 'm-', sn: 'm-', ci: 'm-', cm: 'm-', ug: 'm-', rw: 'm-', zw: 'm-',
  zm: 'm-', ao: 'm-', mz: 'm-', mg: 'i-', na: 'm-', bw: 'm-', ml: 'm-', ne: 'm-', td: 'm-', bf: 'm-', gn: 'm-', sl: 'm-',
  lr: 'm-', tg: 'm-', bj: 'm-', ga: 'm-', cg: 'm-', cd: 'mL', cf: 'm-', gq: 'm-', er: 'm-', dj: 'm-', so: 'm-', bi: 'm-',
  mw: 'm-', ls: 'm-', sz: 'm-', mr: 'm-', gm: 'm-', gw: 'm-', cv: 'i-', st: 'i-', km: 'i-', sc: 'iS', mu: 'i-', ni: 'm-',
  sv: 'm-', bz: 'm-', gy: 'm-', sr: 'm-', tt: 'i-', bb: 'iS', lc: 'iS', vc: 'iS', gd: 'iS', ag: 'iS', dm: 'i-', kn: 'iS',
  fj: 'i-', pg: 'i-', ws: 'i-', to: 'i-', vu: 'i-', sb: 'i-', ki: 'i-', tv: 'iS', nr: 'iS', pw: 'iS', fm: 'i-', mh: 'iS',
};

export const landOf = (id: string): Land => (GEO[id]?.[0] ?? 'm') as Land;
export const sizeOf = (id: string): Size => (GEO[id]?.[1] ?? '-') as Size;
