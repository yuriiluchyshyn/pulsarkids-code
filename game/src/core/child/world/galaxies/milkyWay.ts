/**
 * The Milky Way: the child's first galaxy, eight planets travelled from the
 * outermost inwards — the goal is the Sun. EVERYTHING the child earns a place
 * for on a planet is listed here: every building, decoration and station of
 * knowledge with how it looks (`shape`) and what it costs (`cost` — artifacts
 * for buildings and decorations, keys of knowledge for stations), how the
 * residents look, and what the planet asks for before the child may fly on.
 * The shape of this file: `types.ts`. Names: `locales/app/<lang>/world.json`
 * by the same ids.
 *
 * Adding a reward: a new id (never one used before) + its names in the three
 * `world.json`. Taking one out: the child gets its price back. A new price
 * counts for what is already built or open too; after changing station prices
 * bump `KEY_RULES_VERSION` in `world.ts` (the key credit covers any debt).
 *
 * 26 November 2026: decorations +15 %, stations +50 %, residents +50 %,
 * treasures 16 a theme (were 8, so the same shares ask for twice as many).
 */
import type { GalaxyConfig } from './types.ts';

export const MILKY_WAY = {
  id: 'milkyWay',
  sellRefund: 0.8,
  planets: [
    {
      id: 'neptune',
      buildings: [
        { id: 'b0', shape: 'house', cost: 30 }, // Будиночок першопрохідців
        { id: 'b1', shape: 'windmill', cost: 48 }, // Вітряк бур
        { id: 'b2', shape: 'lighthouse', cost: 77 }, // Блакитний маяк
        { id: 'b3', shape: 'greenhouse', cost: 122 }, // Водоростева ферма
        { id: 'b4', shape: 'dome', cost: 196 }, // Підводний купол
        { id: 'b5', shape: 'tower', cost: 313 }, // Вежа вітрів
        { id: 'b6', shape: 'bridge', cost: 500 }, // Міст над хвилями
      ],
      spaceport: 650,
      grand: { shape: 'palace', cost: 800 }, // Палац Тритона
      decor: [
        { id: 'd0', shape: 'crystal', cost: 12 }, // Синій кристал
        { id: 'd1', shape: 'lamp', cost: 16 }, // Ліхтарик
        { id: 'd2', shape: 'flag', cost: 24 }, // Прапорець
        { id: 'd3', shape: 'shell', cost: 34 }, // Мушля
        { id: 'd4', shape: 'pinwheel', cost: 48 }, // Вітрячок
        { id: 'd5', shape: 'geyser', cost: 69 }, // Гейзер
      ],
      stations: [
        { id: 'k0', shape: 'telescope', cost: 2 }, // Обсерваторія
        { id: 'k1', shape: 'book', cost: 2 }, // Бібліотека
        { id: 'k2', shape: 'abacus', cost: 2 }, // Лабораторія чисел
        { id: 'k3', shape: 'compass', cost: 3 }, // Зала мандрівників
        { id: 'k4', shape: 'leaf', cost: 3 }, // Оранжерея
        { id: 'k5', shape: 'vase', cost: 3 }, // Музей часу
        { id: 'k6', shape: 'puzzle', cost: 5 }, // Клуб головоломок
        { id: 'k7', shape: 'brush', cost: 5 }, // Майстерня художників
        { id: 'k8', shape: 'flask', cost: 6 }, // Лабораторія дослідів
        { id: 'k9', shape: 'note', cost: 6 }, // Музична зала
      ],
      residents: {
        num: { body: 'drop', color: '#3b82f6', belly: '#bfdbfe', eyes: 2, top: 'fins', mark: 'none' },
        word: { body: 'round', color: '#14b8a6', belly: '#ccfbf1', eyes: 2, top: 'none', mark: 'spots' },
        nature: { body: 'bean', color: '#a78bfa', belly: '#ede9fe', eyes: 2, top: 'antenna', mark: 'stripes' },
        star: { body: 'blob', color: '#38bdf8', belly: '#e0f2fe', eyes: 1, top: 'ring', mark: 'none' },
      },
      folk: [
        { id: 'r5', look: { body: 'round', color: '#a5b4fc', belly: '#eef2ff', eyes: 2, top: 'crystal', mark: 'freckles' } },
      ],
      needs: { stations: 6, residents: 5, treasures: 6 / 16 },
    },
    {
      id: 'uranus',
      buildings: [
        { id: 'b0', shape: 'igloo', cost: 38 }, // Іглу
        { id: 'b1', shape: 'house', cost: 66 }, // Крижана хатинка
        { id: 'b2', shape: 'hut', cost: 115 }, // Санна станція
        { id: 'b3', shape: 'tower', cost: 203 }, // Вежа з бурульками
        { id: 'b4', shape: 'bridge', cost: 356 }, // Крижаний міст
        { id: 'b5', shape: 'observatory', cost: 625 }, // Обсерваторія сяйва
      ],
      spaceport: 813,
      grand: { shape: 'palace', cost: 1000 }, // Палац Оберона
      decor: [
        { id: 'd0', shape: 'snowman', cost: 15 }, // Сніговик
        { id: 'd1', shape: 'crystal', cost: 20 }, // Бурулька
        { id: 'd2', shape: 'fir', cost: 26 }, // Ялинка
        { id: 'd3', shape: 'lamp', cost: 35 }, // Ліхтар
        { id: 'd4', shape: 'flag', cost: 48 }, // Прапорець
        { id: 'd5', shape: 'rock', cost: 64 }, // Крижана брила
        { id: 'd6', shape: 'arch', cost: 86 }, // Крижана арка
      ],
      stations: [
        { id: 'k0', shape: 'snowflake', cost: 2 }, // Крижана лабораторія
        { id: 'k1', shape: 'mask', cost: 2 }, // Театр Шекспіра
        { id: 'k2', shape: 'balance', cost: 2 }, // Школа рівноваги
        { id: 'k3', shape: 'wind', cost: 4 }, // Вітрова вежа
        { id: 'k4', shape: 'gem', cost: 4 }, // Скарбниця кристалів
        { id: 'k5', shape: 'thermometer', cost: 4 }, // Станція погоди
        { id: 'k6', shape: 'sled', cost: 6 }, // Школа полярників
        { id: 'k7', shape: 'scroll', cost: 6 }, // Читальня казок
        { id: 'k8', shape: 'notes', cost: 8 }, // Крижана філармонія
        { id: 'k9', shape: 'microscope', cost: 8 }, // Кабінет мікроскопів
      ],
      residents: {
        num: { body: 'round', color: '#e0f2fe', belly: '#ffffff', eyes: 2, top: 'ears', mark: 'none' },
        word: { body: 'tall', color: '#67e8f9', belly: '#ecfeff', eyes: 2, top: 'crystal', mark: 'none' },
        nature: { body: 'blob', color: '#f8fafc', belly: '#cbd5e1', eyes: 2, top: 'ears', mark: 'freckles', tail: true },
        star: { body: 'star', color: '#5eead4', belly: '#f0fdfa', eyes: 2, top: 'antenna', mark: 'none' },
      },
      folk: [
        { id: 'r5', look: { body: 'star', color: '#bae6fd', belly: '#f0f9ff', eyes: 2, top: 'none', mark: 'none' } },
        { id: 'r6', look: { body: 'round', color: '#e2e8f0', belly: '#ffffff', eyes: 2, top: 'ears', mark: 'spots', tail: true } },
      ],
      needs: { stations: 6, residents: 6, treasures: 10 / 16 },
    },
    {
      id: 'saturn',
      buildings: [
        { id: 'b0', shape: 'ringhouse', cost: 45 }, // Будинок із кільцем
        { id: 'b1', shape: 'tower', cost: 68 }, // Вежа кілець
        { id: 'b2', shape: 'balloon', cost: 101 }, // Готель-куля
        { id: 'b3', shape: 'windmill', cost: 150 }, // Золотий млин
        { id: 'b4', shape: 'dome', cost: 225 }, // Золотий купол
        { id: 'b5', shape: 'barn', cost: 336 }, // Комора врожаю
        { id: 'b6', shape: 'clocktower', cost: 503 }, // Годинникова вежа
        { id: 'b7', shape: 'wheel', cost: 750 }, // Колесо огляду
      ],
      spaceport: 975,
      grand: { shape: 'palace', cost: 1200 }, // Палац Титана
      decor: [
        { id: 'd0', shape: 'arch', cost: 18 }, // Арка-кільце
        { id: 'd1', shape: 'wheat', cost: 24 }, // Сніп
        { id: 'd2', shape: 'lamp', cost: 36 }, // Ліхтар
        { id: 'd3', shape: 'flag', cost: 51 }, // Флюгер
        { id: 'd4', shape: 'crystal', cost: 72 }, // Бурштин
        { id: 'd5', shape: 'fountain', cost: 104 }, // Фонтан
      ],
      stations: [
        { id: 'k0', shape: 'ring', cost: 2 }, // Музей кілець
        { id: 'k1', shape: 'satellite', cost: 2 }, // Станція супутників
        { id: 'k2', shape: 'balloon', cost: 2 }, // Майстерня повітряних куль
        { id: 'k3', shape: 'hourglass', cost: 5 }, // Вежа часу
        { id: 'k4', shape: 'wheat', cost: 5 }, // Школа хліборобів
        { id: 'k5', shape: 'magnet', cost: 5 }, // Лабораторія магнітів
        { id: 'k6', shape: 'ruler', cost: 7 }, // Креслярня
        { id: 'k7', shape: 'wheel', cost: 7 }, // Колесо відкриттів
        { id: 'k8', shape: 'notes', cost: 9 }, // Зала мелодій
        { id: 'k9', shape: 'key', cost: 9 }, // Кімната таємниць
      ],
      residents: {
        num: { body: 'round', color: '#facc15', belly: '#fef9c3', eyes: 2, top: 'ring', mark: 'none' },
        word: { body: 'bean', color: '#d6a35c', belly: '#fdf2d6', eyes: 2, top: 'none', mark: 'freckles' },
        nature: { body: 'tall', color: '#a3a33a', belly: '#f7f7d0', eyes: 2, top: 'leaf', mark: 'none' },
        star: { body: 'blob', color: '#fb923c', belly: '#ffedd5', eyes: 3, top: 'antenna', mark: 'spots' },
      },
      folk: [
        { id: 'r5', look: { body: 'bean', color: '#eab308', belly: '#fef9c3', eyes: 2, top: 'leaf', mark: 'none' } },
        { id: 'r6', look: { body: 'round', color: '#fcd34d', belly: '#fffbeb', eyes: 2, top: 'ring', mark: 'stripes' } },
        { id: 'r7', look: { body: 'blob', color: '#f59e0b', belly: '#fef3c7', eyes: 2, top: 'antenna', mark: 'spots' } },
        { id: 'r8', look: { body: 'star', color: '#fde047', belly: '#fefce8', eyes: 2, top: 'petals', mark: 'none' } },
      ],
      needs: { stations: 6, residents: 8, treasures: 12 / 16 },
    },
    {
      id: 'jupiter',
      buildings: [
        { id: 'b0', shape: 'tower', cost: 53 }, // Вежа бур
        { id: 'b1', shape: 'dome', cost: 84 }, // Купол блискавок
        { id: 'b2', shape: 'antenna', cost: 135 }, // Громовідвід
        { id: 'b3', shape: 'factory', cost: 214 }, // Фабрика смужок
        { id: 'b4', shape: 'arena', cost: 343 }, // Арена силачів
        { id: 'b5', shape: 'lighthouse', cost: 548 }, // Маяк Червоної Плями
        { id: 'b6', shape: 'observatory', cost: 875 }, // Обсерваторія Галілея
      ],
      spaceport: 1138,
      grand: { shape: 'castle', cost: 1400 }, // Червона Цитадель
      decor: [
        { id: 'd0', shape: 'lamp', cost: 21 }, // Стовп блискавки
        { id: 'd1', shape: 'whirl', cost: 26 }, // Вихор
        { id: 'd2', shape: 'rock', cost: 33 }, // Метеорит
        { id: 'd3', shape: 'flag', cost: 44 }, // Прапор
        { id: 'd4', shape: 'crystal', cost: 56 }, // Помаранчевий кристал
        { id: 'd5', shape: 'kite', cost: 72 }, // Повітряний змій
        { id: 'd6', shape: 'statue', cost: 93 }, // Статуя Юпітера
        { id: 'd7', shape: 'fountain', cost: 121 }, // Фонтан
      ],
      stations: [
        { id: 'k0', shape: 'swirl', cost: 3 }, // Школа бурезнавців
        { id: 'k1', shape: 'trophy', cost: 3 }, // Зала рекордів
        { id: 'k2', shape: 'bolt', cost: 3 }, // Станція блискавок
        { id: 'k3', shape: 'moon', cost: 5 }, // Музей супутників Галілея
        { id: 'k4', shape: 'dumbbell', cost: 5 }, // Спортзал силачів
        { id: 'k5', shape: 'abacus', cost: 5 }, // Обчислювальний центр
        { id: 'k6', shape: 'antenna', cost: 8 }, // Антена далекого зв’язку
        { id: 'k7', shape: 'rainbow', cost: 8 }, // Лабораторія світла
        { id: 'k8', shape: 'compass', cost: 11 }, // Школа штурманів
        { id: 'k9', shape: 'brush', cost: 11 }, // Майстерня смужок
      ],
      residents: {
        num: { body: 'blob', color: '#f97316', belly: '#fed7aa', eyes: 2, top: 'flame', mark: 'stripes' },
        word: { body: 'round', color: '#d97706', belly: '#fde68a', eyes: 2, top: 'none', mark: 'stripes' },
        nature: { body: 'tall', color: '#facc15', belly: '#fef3c7', eyes: 2, top: 'antenna', mark: 'none' },
        star: { body: 'bean', color: '#dc2626', belly: '#fecaca', eyes: 1, top: 'horns', mark: 'spots' },
      },
      folk: [
        { id: 'r5', look: { body: 'drop', color: '#fb923c', belly: '#ffedd5', eyes: 2, top: 'antenna', mark: 'stripes' } },
        { id: 'r6', look: { body: 'tall', color: '#fbbf24', belly: '#fef3c7', eyes: 2, top: 'flame', mark: 'none' } },
        { id: 'r7', look: { body: 'blob', color: '#fdba74', belly: '#fff7ed', eyes: 3, top: 'ears', mark: 'stripes' } },
        { id: 'r8', look: { body: 'round', color: '#ea580c', belly: '#fed7aa', eyes: 2, top: 'none', mark: 'spots' } },
        { id: 'r9', look: { body: 'bean', color: '#c2410c', belly: '#ffedd5', eyes: 2, top: 'horns', mark: 'stripes' } },
      ],
      needs: { stations: 6, residents: 9, treasures: 14 / 16 },
    },
    {
      id: 'mars',
      buildings: [
        { id: 'b0', shape: 'dome', cost: 60 }, // Житловий модуль
        { id: 'b1', shape: 'greenhouse', cost: 86 }, // Теплиця
        { id: 'b2', shape: 'hangar', cost: 122 }, // Гараж марсоходів
        { id: 'b3', shape: 'mine', cost: 172 }, // Шахта
        { id: 'b4', shape: 'solar', cost: 244 }, // Сонячна ферма
        { id: 'b5', shape: 'antenna', cost: 348 }, // Антена до Землі
        { id: 'b6', shape: 'tower', cost: 494 }, // Вежа Олімпу
        { id: 'b7', shape: 'factory', cost: 704 }, // Майстерня
        { id: 'b8', shape: 'observatory', cost: 1000 }, // Обсерваторія Фобоса
      ],
      spaceport: 1300,
      grand: { shape: 'citydome', cost: 1600 }, // Місто під куполом
      decor: [
        { id: 'd0', shape: 'rover', cost: 24 }, // Марсохід
        { id: 'd1', shape: 'rock', cost: 36 }, // Червоний камінь
        { id: 'd2', shape: 'flag', cost: 56 }, // Прапор
        { id: 'd3', shape: 'panel', cost: 88 }, // Сонячна панель
        { id: 'd4', shape: 'crystal', cost: 138 }, // Кристал льоду
      ],
      stations: [
        { id: 'k0', shape: 'robot', cost: 3 }, // Майстерня марсоходів
        { id: 'k1', shape: 'volcano', cost: 3 }, // Школа вулканологів
        { id: 'k2', shape: 'dune', cost: 3 }, // Станція пустель
        { id: 'k3', shape: 'helmet', cost: 6 }, // База перших поселенців
        { id: 'k4', shape: 'sprout', cost: 6 }, // Марсіанська теплиця
        { id: 'k5', shape: 'drop', cost: 6 }, // Лабораторія води
        { id: 'k6', shape: 'rock', cost: 9 }, // Музей каміння
        { id: 'k7', shape: 'propeller', cost: 9 }, // Ангар гелікоптерів
        { id: 'k8', shape: 'map', cost: 12 }, // Картографічна зала
        { id: 'k9', shape: 'hammer', cost: 12 }, // Кузня винахідників
      ],
      residents: {
        num: { body: 'bean', color: '#c2410c', belly: '#fed7aa', eyes: 2, top: 'antenna', mark: 'none' },
        word: { body: 'round', color: '#b45309', belly: '#fde68a', eyes: 3, top: 'none', mark: 'spots' },
        nature: { body: 'blob', color: '#e7a07a', belly: '#fff1e6', eyes: 2, top: 'ears', mark: 'freckles' },
        star: { body: 'drop', color: '#9f1239', belly: '#fecdd3', eyes: 2, top: 'horns', mark: 'none' },
      },
      folk: [
        { id: 'r5', look: { body: 'round', color: '#b91c1c', belly: '#fecaca', eyes: 2, top: 'none', mark: 'freckles' } },
        { id: 'r6', look: { body: 'tall', color: '#ea580c', belly: '#ffedd5', eyes: 2, top: 'antenna', mark: 'stripes' } },
        { id: 'r7', look: { body: 'blob', color: '#f97316', belly: '#ffedd5', eyes: 2, top: 'ears', mark: 'none', tail: true } },
        { id: 'r8', look: { body: 'drop', color: '#dc2626', belly: '#fecaca', eyes: 2, top: 'flame', mark: 'spots' } },
        { id: 'r9', look: { body: 'bean', color: '#9a3412', belly: '#fed7aa', eyes: 1, top: 'horns', mark: 'none' } },
        { id: 'r10', look: { body: 'tall', color: '#a16207', belly: '#fef3c7', eyes: 2, top: 'crystal', mark: 'freckles' } },
        { id: 'r11', look: { body: 'star', color: '#f87171', belly: '#fee2e2', eyes: 2, top: 'none', mark: 'none' } },
      ],
      needs: { stations: 6, residents: 11, treasures: 1 },
    },
    {
      id: 'earth',
      buildings: [
        { id: 'b0', shape: 'house', cost: 68 }, // Хатинка
        { id: 'b1', shape: 'windmill', cost: 108 }, // Вітряк
        { id: 'b2', shape: 'lighthouse', cost: 173 }, // Маяк
        { id: 'b3', shape: 'barn', cost: 275 }, // Ферма
        { id: 'b4', shape: 'bridge', cost: 441 }, // Міст через річку
        { id: 'b5', shape: 'observatory', cost: 704 }, // Обсерваторія
        { id: 'b6', shape: 'tower', cost: 1125 }, // Дзвіниця
      ],
      spaceport: 1463,
      grand: { shape: 'palace', cost: 1800 }, // Місто-сад
      decor: [
        { id: 'd0', shape: 'tree', cost: 27 }, // Дерево
        { id: 'd1', shape: 'flower', cost: 34 }, // Квіти
        { id: 'd2', shape: 'fountain', cost: 43 }, // Фонтан
        { id: 'd3', shape: 'lamp', cost: 56 }, // Ліхтар
        { id: 'd4', shape: 'rock', cost: 72 }, // Камінь
        { id: 'd5', shape: 'flag', cost: 92 }, // Прапорець
        { id: 'd6', shape: 'mushroom', cost: 119 }, // Гриб
        { id: 'd7', shape: 'beehive', cost: 155 }, // Вулик
      ],
      stations: [
        { id: 'k0', shape: 'globe', cost: 3 }, // Музей Землі
        { id: 'k1', shape: 'wave', cost: 3 }, // Океанаріум
        { id: 'k2', shape: 'tree', cost: 3 }, // Лісова школа
        { id: 'k3', shape: 'column', cost: 7 }, // Музей історії
        { id: 'k4', shape: 'speech', cost: 7 }, // Школа мов
        { id: 'k5', shape: 'violin', cost: 7 }, // Консерваторія
        { id: 'k6', shape: 'heart', cost: 10 }, // Школа лікарів
        { id: 'k7', shape: 'recycle', cost: 10 }, // Еко-центр
        { id: 'k8', shape: 'train', cost: 14 }, // Музей транспорту
        { id: 'k9', shape: 'stadium', cost: 14 }, // Стадіон
      ],
      residents: {
        num: { body: 'round', color: '#22c55e', belly: '#dcfce7', eyes: 2, top: 'leaf', mark: 'none' },
        word: { body: 'drop', color: '#0ea5e9', belly: '#e0f2fe', eyes: 2, top: 'none', mark: 'none' },
        nature: { body: 'bean', color: '#f59e0b', belly: '#fef3c7', eyes: 2, top: 'ears', mark: 'spots', tail: true },
        star: { body: 'blob', color: '#cbd5e1', belly: '#f8fafc', eyes: 2, top: 'antenna', mark: 'freckles' },
      },
      folk: [
        { id: 'r5', look: { body: 'round', color: '#4ade80', belly: '#dcfce7', eyes: 2, top: 'none', mark: 'spots' } },
        { id: 'r6', look: { body: 'drop', color: '#38bdf8', belly: '#e0f2fe', eyes: 2, top: 'fins', mark: 'none' } },
        { id: 'r7', look: { body: 'blob', color: '#a16207', belly: '#fef3c7', eyes: 2, top: 'ears', mark: 'none' } },
        { id: 'r8', look: { body: 'bean', color: '#ef4444', belly: '#fee2e2', eyes: 2, top: 'none', mark: 'spots' } },
        { id: 'r9', look: { body: 'round', color: '#60a5fa', belly: '#dbeafe', eyes: 2, top: 'none', mark: 'freckles' } },
        { id: 'r10', look: { body: 'bean', color: '#92400e', belly: '#fde68a', eyes: 2, top: 'horns', mark: 'freckles' } },
        { id: 'r11', look: { body: 'star', color: '#c084fc', belly: '#f3e8ff', eyes: 2, top: 'antenna', mark: 'spots' } },
        { id: 'r12', look: { body: 'round', color: '#16a34a', belly: '#bbf7d0', eyes: 2, top: 'none', mark: 'stripes', tail: true } },
      ],
      needs: { stations: 6, residents: 12, treasures: 1 },
    },
    {
      id: 'venus',
      buildings: [
        { id: 'b0', shape: 'cloudhouse', cost: 75 }, // Хмарний будиночок
        { id: 'b1', shape: 'balloon', cost: 133 }, // Дирижабль
        { id: 'b2', shape: 'tower', cost: 230 }, // Вежа-парасолька
        { id: 'b3', shape: 'factory', cost: 405 }, // Теплова станція
        { id: 'b4', shape: 'dome', cost: 713 }, // Дзеркальний купол
        { id: 'b5', shape: 'greenhouse', cost: 1250 }, // Сад-оранжерея
      ],
      spaceport: 1625,
      grand: { shape: 'cloudpalace', cost: 2000 }, // Палац Ранкової Зорі
      decor: [
        { id: 'd0', shape: 'flower', cost: 30 }, // Квітка
        { id: 'd1', shape: 'volcano', cost: 40 }, // Вулканчик
        { id: 'd2', shape: 'lamp', cost: 60 }, // Ліхтар
        { id: 'd3', shape: 'crystal', cost: 85 }, // Жовтий кристал
        { id: 'd4', shape: 'flag', cost: 120 }, // Прапорець
        { id: 'd5', shape: 'cloud', cost: 173 }, // Хмаринка
      ],
      stations: [
        { id: 'k0', shape: 'flame', cost: 4 }, // Лабораторія тепла
        { id: 'k1', shape: 'cloud', cost: 4 }, // Хмарна станція
        { id: 'k2', shape: 'frame', cost: 4 }, // Галерея краси
        { id: 'k3', shape: 'sunrise', cost: 8 }, // Вежа ранкової зорі
        { id: 'k4', shape: 'mirror', cost: 8 }, // Зала дзеркал
        { id: 'k5', shape: 'flask', cost: 8 }, // Хімічна лабораторія
        { id: 'k6', shape: 'volcano', cost: 11 }, // Музей вулканів
        { id: 'k7', shape: 'clock', cost: 11 }, // Зала повільного часу
        { id: 'k8', shape: 'star', cost: 15 }, // Школа танцю
        { id: 'k9', shape: 'flower', cost: 15 }, // Сад ароматів
      ],
      residents: {
        num: { body: 'blob', color: '#fde68a', belly: '#fffbeb', eyes: 2, top: 'none', mark: 'none' },
        word: { body: 'drop', color: '#f97316', belly: '#ffedd5', eyes: 2, top: 'flame', mark: 'none' },
        nature: { body: 'star', color: '#fbbf24', belly: '#fef9c3', eyes: 2, top: 'none', mark: 'freckles' },
        star: { body: 'round', color: '#f472b6', belly: '#fce7f3', eyes: 2, top: 'petals', mark: 'none' },
      },
      folk: [
        { id: 'r5', look: { body: 'round', color: '#f9a8d4', belly: '#fdf2f8', eyes: 2, top: 'petals', mark: 'freckles' } },
        { id: 'r6', look: { body: 'drop', color: '#fb7185', belly: '#ffe4e6', eyes: 2, top: 'flame', mark: 'none' } },
        { id: 'r7', look: { body: 'blob', color: '#fef3c7', belly: '#ffffff', eyes: 2, top: 'ears', mark: 'none' } },
        { id: 'r8', look: { body: 'bean', color: '#ec4899', belly: '#fce7f3', eyes: 2, top: 'petals', mark: 'spots' } },
        { id: 'r9', look: { body: 'star', color: '#fcd34d', belly: '#fffbeb', eyes: 2, top: 'antenna', mark: 'none' } },
        { id: 'r10', look: { body: 'round', color: '#fdba74', belly: '#fff7ed', eyes: 2, top: 'flame', mark: 'freckles' } },
        { id: 'r11', look: { body: 'tall', color: '#f472b6', belly: '#fce7f3', eyes: 2, top: 'leaf', mark: 'none' } },
        { id: 'r12', look: { body: 'blob', color: '#fb7185', belly: '#ffe4e6', eyes: 2, top: 'crystal', mark: 'spots' } },
        { id: 'r13', look: { body: 'drop', color: '#facc15', belly: '#fef9c3', eyes: 2, top: 'ring', mark: 'none' } },
        { id: 'r14', look: { body: 'round', color: '#fbcfe8', belly: '#ffffff', eyes: 2, top: 'ears', mark: 'freckles', tail: true } },
      ],
      needs: { stations: 6, residents: 14, treasures: 1 },
    },
    {
      id: 'mercury',
      buildings: [
        { id: 'b0', shape: 'dome', cost: 83 }, // Тіньовий бункер
        { id: 'b1', shape: 'tower', cost: 124 }, // Сонячна вежа
        { id: 'b2', shape: 'solar', cost: 184 }, // Сонячна ферма
        { id: 'b3', shape: 'hut', cost: 275 }, // Кратерна база
        { id: 'b4', shape: 'house', cost: 413 }, // Пошта вісників
        { id: 'b5', shape: 'factory', cost: 616 }, // Механічна майстерня
        { id: 'b6', shape: 'lighthouse', cost: 921 }, // Мідний маяк
        { id: 'b7', shape: 'clocktower', cost: 1375 }, // Вежа-годинник
      ],
      spaceport: 1788,
      grand: { shape: 'crown', cost: 2200 }, // Сонячна Корона
      decor: [
        { id: 'd0', shape: 'panel', cost: 33 }, // Сонячна панель
        { id: 'd1', shape: 'rock', cost: 50 }, // Камінь
        { id: 'd2', shape: 'flag', cost: 77 }, // Прапор
        { id: 'd3', shape: 'lamp', cost: 121 }, // Ліхтар
        { id: 'd4', shape: 'crystal', cost: 190 }, // Мідний кристал
      ],
      stations: [
        { id: 'k0', shape: 'sun', cost: 4 }, // Сонячна обсерваторія
        { id: 'k1', shape: 'arrow', cost: 4 }, // Школа бігунів
        { id: 'k2', shape: 'envelope', cost: 4 }, // Пошта вісників
        { id: 'k3', shape: 'battery', cost: 8 }, // Сонячна електростанція
        { id: 'k4', shape: 'crater', cost: 8 }, // Музей кратерів
        { id: 'k5', shape: 'gear', cost: 8 }, // Майстерня механіків
        { id: 'k6', shape: 'snowflake', cost: 12 }, // Льодова печера
        { id: 'k7', shape: 'rocket', cost: 12 }, // Космічна академія
        { id: 'k8', shape: 'eye', cost: 17 }, // Лабораторія тіней
        { id: 'k9', shape: 'flag', cost: 17 }, // Фінішна вежа
      ],
      residents: {
        num: { body: 'tall', color: '#94a3b8', belly: '#e2e8f0', eyes: 2, top: 'antenna', mark: 'stripes' },
        word: { body: 'bean', color: '#64748b', belly: '#cbd5e1', eyes: 1, top: 'none', mark: 'none' },
        nature: { body: 'round', color: '#c2783c', belly: '#fde4cf', eyes: 2, top: 'horns', mark: 'spots' },
        star: { body: 'star', color: '#fbbf24', belly: '#fffbeb', eyes: 2, top: 'none', mark: 'none' },
      },
      folk: [
        { id: 'r5', look: { body: 'drop', color: '#94a3b8', belly: '#f1f5f9', eyes: 2, top: 'flame', mark: 'stripes' } },
        { id: 'r6', look: { body: 'round', color: '#78716c', belly: '#e7e5e4', eyes: 2, top: 'none', mark: 'spots' } },
        { id: 'r7', look: { body: 'bean', color: '#b45309', belly: '#fde68a', eyes: 2, top: 'antenna', mark: 'none' } },
        { id: 'r8', look: { body: 'star', color: '#cbd5e1', belly: '#f8fafc', eyes: 2, top: 'none', mark: 'freckles' } },
        { id: 'r9', look: { body: 'tall', color: '#fcd34d', belly: '#fffbeb', eyes: 2, top: 'ring', mark: 'none' } },
        { id: 'r10', look: { body: 'blob', color: '#64748b', belly: '#e2e8f0', eyes: 2, top: 'horns', mark: 'stripes' } },
        { id: 'r11', look: { body: 'round', color: '#f59e0b', belly: '#fef3c7', eyes: 2, top: 'flame', mark: 'none' } },
        { id: 'r12', look: { body: 'bean', color: '#a16207', belly: '#fef08a', eyes: 2, top: 'ears', mark: 'spots', tail: true } },
        { id: 'r13', look: { body: 'drop', color: '#7dd3fc', belly: '#f0f9ff', eyes: 2, top: 'crystal', mark: 'none' } },
        { id: 'r14', look: { body: 'star', color: '#fde047', belly: '#fefce8', eyes: 3, top: 'antenna', mark: 'none' } },
        { id: 'r15', look: { body: 'blob', color: '#e2e8f0', belly: '#ffffff', eyes: 2, top: 'antenna', mark: 'freckles', tail: true } },
      ],
      needs: { stations: 6, residents: 15, treasures: 1 },
    },
  ],
} as const satisfies GalaxyConfig;
