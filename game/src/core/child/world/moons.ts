/**
 * The real moons of the planets of «Мій світ»: each goes round its planet in
 * the planet's window, and a tap names it and tells one of its facts (a new
 * one each time). Venus and Mercury have none. Names and facts in the three
 * languages; the facts are true and told simply, for children of 4–10.
 *
 * Pure data (no React, no `@/` imports): the world is counted under `node --test`.
 */
import type { LangCode } from '../../language/types.ts';
import type { PlanetId } from './planetWorlds.ts';

export type MoonId =
  | 'triton' | 'nereid'
  | 'titania' | 'oberon' | 'miranda'
  | 'titan' | 'enceladus' | 'mimas' | 'rhea'
  | 'io' | 'europa' | 'ganymede' | 'callisto'
  | 'phobos' | 'deimos'
  | 'moon';

interface MoonWords {
  name: string;
  /** «a moon of Neptune» — said after the name. */
  of: string;
  facts: readonly string[];
}

export interface Moon {
  id: MoonId;
  planet: PlanetId;
  /** How big it is drawn beside the others (Ganymede and Titan are the giants, Deimos the baby). */
  size: number;
  /** Its colour, for the drawn picture until it has a painted one. */
  color: string;
  words: Record<LangCode, MoonWords>;
}

const UK_OF: Record<string, string> = { neptune: 'супутник Нептуна', uranus: 'супутник Урана', saturn: 'супутник Сатурна', jupiter: 'супутник Юпітера', mars: 'супутник Марса', earth: 'супутник Землі' };
const EN_OF: Record<string, string> = { neptune: 'a moon of Neptune', uranus: 'a moon of Uranus', saturn: 'a moon of Saturn', jupiter: 'a moon of Jupiter', mars: 'a moon of Mars', earth: 'the moon of the Earth' };
const PL_OF: Record<string, string> = { neptune: 'księżyc Neptuna', uranus: 'księżyc Urana', saturn: 'księżyc Saturna', jupiter: 'księżyc Jowisza', mars: 'księżyc Marsa', earth: 'księżyc Ziemi' };

const moon = (id: MoonId, planet: PlanetId, size: number, color: string, uk: [string, string[]], en: [string, string[]], pl: [string, string[]]): Moon => ({
  id,
  planet,
  size,
  color,
  words: {
    uk: { name: uk[0], of: UK_OF[planet], facts: uk[1] },
    en: { name: en[0], of: EN_OF[planet], facts: en[1] },
    pl: { name: pl[0], of: PL_OF[planet], facts: pl[1] },
  },
});

export const MOONS: readonly Moon[] = [
  moon('triton', 'neptune', 0.9, '#cfdde6',
    ['Тритон', ['Тритон — найбільший супутник Нептуна.', 'Тритон летить навколо Нептуна в інший бік, ніж крутиться сама планета.', 'На Тритоні б’ють крижані гейзери — фонтани холодного газу.']],
    ['Triton', ['Triton is the biggest moon of Neptune.', 'Triton goes round Neptune the opposite way to the way the planet spins.', 'Icy geysers shoot up on Triton — fountains of cold gas.']],
    ['Tryton', ['Tryton to największy księżyc Neptuna.', 'Tryton krąży wokół Neptuna w przeciwną stronę, niż kręci się planeta.', 'Na Trytonie tryskają lodowe gejzery — fontanny zimnego gazu.']]),
  moon('nereid', 'neptune', 0.45, '#a8a39c',
    ['Нереїда', ['Нереїда то підлітає до Нептуна ближче, то відлітає дуже далеко.', 'Один оберт навколо Нептуна займає в Нереїди майже рік.']],
    ['Nereid', ['Nereid flies close to Neptune, then very far away, then close again.', 'One trip round Neptune takes Nereid almost a whole year.']],
    ['Nereida', ['Nereida raz podlatuje blisko Neptuna, a raz odlatuje bardzo daleko.', 'Jedno okrążenie Neptuna zajmuje Nereidzie prawie rok.']]),
  moon('titania', 'uranus', 0.8, '#b9b4ad',
    ['Титанія', ['Титанія — найбільший супутник Урана.', 'Титанію назвали на честь королеви фей з п’єси Шекспіра.']],
    ['Titania', ['Titania is the biggest moon of Uranus.', 'Titania is named after the fairy queen in a play by Shakespeare.']],
    ['Tytania', ['Tytania to największy księżyc Urana.', 'Tytania nosi imię królowej wróżek ze sztuki Szekspira.']]),
  moon('oberon', 'uranus', 0.78, '#9c9187',
    ['Оберон', ['Оберона назвали на честь короля фей — чоловіка Титанії.', 'Оберон увесь укритий кратерами від давніх ударів каменів.']],
    ['Oberon', ['Oberon is named after the fairy king, Titania’s husband.', 'Oberon is covered with craters from rocks that hit it long ago.']],
    ['Oberon', ['Oberon nosi imię króla wróżek, męża Tytanii.', 'Oberon jest cały pokryty kraterami po dawnych uderzeniach skał.']]),
  moon('miranda', 'uranus', 0.55, '#b3b0ab',
    ['Міранда', ['На Міранді є найвища скеля в Сонячній системі — у кілька разів вища за найвищу гору Землі.', 'Міранда схожа на зшиту з різних шматочків ковдру.']],
    ['Miranda', ['Miranda has the tallest cliff in the Solar System — several times taller than Earth’s highest mountain.', 'Miranda looks like a quilt sewn from different patches.']],
    ['Miranda', ['Na Mirandzie jest najwyższe urwisko w Układzie Słonecznym — kilka razy wyższe niż najwyższa góra Ziemi.', 'Miranda wygląda jak kołdra zszyta z różnych kawałków.']]),
  moon('titan', 'saturn', 1.15, '#e3a95b',
    ['Титан', ['Титан — найбільший супутник Сатурна, він більший за планету Меркурій.', 'Титан загорнутий у густе помаранчеве повітря.', 'На Титані є озера з рідкого газу — метану.']],
    ['Titan', ['Titan is the biggest moon of Saturn — it is bigger than the planet Mercury.', 'Titan is wrapped in thick orange air.', 'Titan has lakes of a liquid gas called methane.']],
    ['Tytan', ['Tytan to największy księżyc Saturna — jest większy od planety Merkury.', 'Tytan jest otulony gęstym pomarańczowym powietrzem.', 'Na Tytanie są jeziora z płynnego gazu — metanu.']]),
  moon('enceladus', 'saturn', 0.55, '#f2f6fa',
    ['Енцелад', ['Енцелад — один із найбіліших і найблискучіших у Сонячній системі.', 'З Енцелада б’ють фонтани води, і під його льодом ховається океан.']],
    ['Enceladus', ['Enceladus is one of the whitest, shiniest things in the Solar System.', 'Fountains of water shoot out of Enceladus, and an ocean hides under its ice.']],
    ['Enceladus', ['Enceladus to jeden z najbielszych i najjaśniejszych obiektów w Układzie Słonecznym.', 'Z Enceladusa tryskają fontanny wody, a pod jego lodem kryje się ocean.']]),
  moon('mimas', 'saturn', 0.5, '#c4c1bb',
    ['Мімас', ['На Мімасі є величезний кратер, через який він схожий на велике око.', 'Мімас такий холодний, що весь зроблений майже з самого льоду.']],
    ['Mimas', ['Mimas has a giant crater that makes it look like a big eye.', 'Mimas is so cold that it is made almost all of ice.']],
    ['Mimas', ['Mimas ma ogromny krater, przez który wygląda jak wielkie oko.', 'Mimas jest tak zimny, że składa się prawie z samego lodu.']]),
  moon('rhea', 'saturn', 0.7, '#cfccc6',
    ['Рея', ['Рея — другий за розміром супутник Сатурна.', 'Рея крижана й укрита кратерами.']],
    ['Rhea', ['Rhea is the second biggest moon of Saturn.', 'Rhea is icy and covered with craters.']],
    ['Rea', ['Rea to drugi co do wielkości księżyc Saturna.', 'Rea jest lodowa i pokryta kraterami.']]),
  moon('io', 'jupiter', 0.85, '#f2c94c',
    ['Іо', ['Іо — місце з найбільшою кількістю вулканів у Сонячній системі.', 'Іо жовто-помаранчевий, як піца, через сірку з вулканів.']],
    ['Io', ['Io has more volcanoes than any other place in the Solar System.', 'Io is yellow and orange like a pizza, because of the sulphur from its volcanoes.']],
    ['Io', ['Io ma więcej wulkanów niż jakiekolwiek inne miejsce w Układzie Słonecznym.', 'Io jest żółto-pomarańczowe jak pizza — przez siarkę z wulkanów.']]),
  moon('europa', 'jupiter', 0.8, '#efe3cf',
    ['Європа', ['Європа вкрита льодом, а під ним — солоний океан.', 'Уся Європа в тріщинах, наче розбита яєчна шкаралупа.']],
    ['Europa', ['Europa is covered with ice, and under it there is a salty ocean.', 'Europa is full of cracks, like a broken eggshell.']],
    ['Europa', ['Europa jest pokryta lodem, a pod nim jest słony ocean.', 'Cała Europa jest w pęknięciach, jak stłuczona skorupka jajka.']]),
  moon('ganymede', 'jupiter', 1.2, '#a89a8a',
    ['Ганімед', ['Ганімед — найбільший супутник у всій Сонячній системі.', 'Ганімед більший за планету Меркурій.']],
    ['Ganymede', ['Ganymede is the biggest moon in the whole Solar System.', 'Ganymede is bigger than the planet Mercury.']],
    ['Ganimedes', ['Ganimedes to największy księżyc w całym Układzie Słonecznym.', 'Ganimedes jest większy od planety Merkury.']]),
  moon('callisto', 'jupiter', 1.05, '#6f6258',
    ['Каллісто', ['Каллісто вкрита кратерами густіше, ніж майже будь-що в Сонячній системі.', 'Каллісто темна, а кратери на ній світлі, як цяточки.']],
    ['Callisto', ['Callisto is covered with more craters than almost anything in the Solar System.', 'Callisto is dark, with light craters like little spots.']],
    ['Kallisto', ['Kallisto jest pokryta kraterami gęściej niż prawie wszystko w Układzie Słonecznym.', 'Kallisto jest ciemna, a jej kratery są jasne jak kropki.']]),
  moon('phobos', 'mars', 0.45, '#8c7a6b',
    ['Фобос', ['Фобос облітає Марс тричі за один день.', 'Фобос схожий на картоплину.']],
    ['Phobos', ['Phobos goes round Mars three times in one day.', 'Phobos looks like a potato.']],
    ['Fobos', ['Fobos okrąża Marsa trzy razy w ciągu jednego dnia.', 'Fobos wygląda jak ziemniak.']]),
  moon('deimos', 'mars', 0.35, '#9d8f82',
    ['Деймос', ['Деймос — один із найменших супутників: його можна обійти пішки за один день.', 'Деймос, як і Фобос, схожий на картоплину.']],
    ['Deimos', ['Deimos is one of the smallest moons: you could walk all the way round it in one day.', 'Deimos, like Phobos, looks like a potato.']],
    ['Deimos', ['Deimos to jeden z najmniejszych księżyców: można by go obejść pieszo w jeden dzień.', 'Deimos, tak jak Fobos, wygląda jak ziemniak.']]),
  moon('moon', 'earth', 0.9, '#c9c6c0',
    ['Місяць', ['Місяць завжди показує Землі той самий бік.', 'Люди вже ходили по Місяцю, і їхні сліди там досі є.', 'Місяць світить відбитим світлом Сонця, як дзеркальце.']],
    ['The Moon', ['The Moon always shows the Earth the same side.', 'People have walked on the Moon, and their footprints are still there.', 'The Moon shines with the light of the Sun, like a little mirror.']],
    ['Księżyc', ['Księżyc zawsze pokazuje Ziemi tę samą stronę.', 'Ludzie chodzili już po Księżycu i ich ślady wciąż tam są.', 'Księżyc świeci światłem Słońca, jak lusterko.']]),
];

/** The moons of planet `planet`, in order of size (biggest first). */
export const moonsOf = (planet: PlanetId): readonly Moon[] => MOONS.filter((m) => m.planet === planet).sort((a, b) => b.size - a.size);
