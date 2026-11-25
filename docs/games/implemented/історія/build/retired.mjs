// Картки, зняті з шляху як надто маловідомі для дитини 6–10 років (рішення власника 2026-11-25). Дані лишаються у
// файлах даних (історія), а генератори паків їх пропускають. Повернути картку — прибрати її id звідси.
export const RETIRED = {
  world_figures: new Set(['barents', 'tasman', 'dias', 'pfeiffer', 'xuanzang', 'piccard', 'jacques_piccard', 'mary_kingsley', 'david_neel', 'slocum', 'alhazen', 'erasmus', 'justinian']),
  inventions: new Set(['fresnel_lens', 'chronometer', 'astrolabe', 'spinning_jenny', 'movable_type', 'seismograph', 'pendulum_clock']),
  home_figures: {
    ua: new Set(['krymsky', 'ostrogradsky', 'zabolotny', 'glushkov']),
    pl: new Set(['smoluchowski', 'wroblewski', 'boznanska', 'domeyko', 'staszic', 'strzelecki']),
    us: new Set(['banneker']),
    ca: new Set(['elsie_macgill', 'pauline_johnson', 'gabrielle_roy', 'gesner', 'agnes_macphail', 'simon_fraser', 'penfield', 'mowat', 'strickland']),
  },
  home_inventions: {
    ua: new Set(['kinetoscope', 'kondratyuk_route', 'tissue_welding', 'diamonds', 'lyulka', 'cholera_vaccine']),
    pl: new Set(['kar65', 'aeroscope', 'nagra', 'liquid_air', 'telectroscope', 'xyz_computer']),
    us: new Set([]),
    ca: new Set(['robertson_screw', 'wheelchair']),
  },
};
/** A list without the retired ids of `set`. */
export const kept = (ids, set) => ids.filter((id) => !set.has(id));
