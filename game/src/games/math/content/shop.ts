/**
 * The goods of «Магазин»: the pictogram, its animated picture (`public/shop/<art>.webp`, Noto Animated Emoji,
 * CC BY 4.0 — see the folder's `CREDITS.md`) and the range of whole prices it is sold at. Their names, in the forms a
 * sentence needs, are the language's (`shop.items.<id>` of `math.json`).
 */
export interface ShopItem {
  id: string;
  emoji: string;
  /** The codepoint the animated picture is named by. */
  art: string;
  /** The cheapest and the dearest whole price it is sold at. */
  min: number;
  max: number;
  /** Not bought by the piece in every language (Polish «skrzypce»): never two of it in one basket. */
  countable?: false;
}

export const SHOP_ITEMS: readonly ShopItem[] = [
  { id: 'car', emoji: '🚗', art: '1f697', min: 2, max: 40 },
  { id: 'train', emoji: '🚂', art: '1f682', min: 10, max: 120 },
  { id: 'bus', emoji: '🚌', art: '1f68c', min: 8, max: 90 },
  { id: 'tractor', emoji: '🚜', art: '1f69c', min: 8, max: 90 },
  { id: 'bicycle', emoji: '🚲', art: '1f6b2', min: 60, max: 199 },
  { id: 'skateboard', emoji: '🛹', art: '1f6f9', min: 30, max: 150 },
  { id: 'skates', emoji: '🛼', art: '1f6fc', min: 40, max: 160 },
  { id: 'rocket', emoji: '🚀', art: '1f680', min: 10, max: 120 },
  { id: 'ufo', emoji: '🛸', art: '1f6f8', min: 10, max: 90 },
  { id: 'boat', emoji: '⛵', art: '26f5', min: 6, max: 70 },
  { id: 'balloon', emoji: '🎈', art: '1f388', min: 2, max: 15 },
  { id: 'gift', emoji: '🎁', art: '1f381', min: 10, max: 150 },
  { id: 'pinata', emoji: '🪅', art: '1fa85', min: 20, max: 120 },
  { id: 'cake', emoji: '🎂', art: '1f382', min: 30, max: 150 },
  { id: 'donut', emoji: '🍩', art: '1f369', min: 3, max: 25 },
  { id: 'cookie', emoji: '🍪', art: '1f36a', min: 2, max: 15 },
  { id: 'sundae', emoji: '🍨', art: '1f368', min: 5, max: 40 },
  { id: 'popcorn', emoji: '🍿', art: '1f37f', min: 4, max: 30 },
  { id: 'pizza', emoji: '🍕', art: '1f355', min: 8, max: 60 },
  { id: 'hotdog', emoji: '🌭', art: '1f32d', min: 5, max: 40 },
  { id: 'juice', emoji: '🧃', art: '1f9c3', min: 3, max: 20 },
  { id: 'bubbletea', emoji: '🧋', art: '1f9cb', min: 6, max: 45 },
  { id: 'strawberry', emoji: '🍓', art: '1f353', min: 2, max: 30 },
  { id: 'watermelon', emoji: '🍉', art: '1f349', min: 8, max: 50 },
  { id: 'apple', emoji: '🍎', art: '1f34e', min: 2, max: 15 },
  { id: 'cherries', emoji: '🍒', art: '1f352', min: 3, max: 30 },
  { id: 'grapes', emoji: '🍇', art: '1f347', min: 4, max: 35 },
  { id: 'tangerine', emoji: '🍊', art: '1f34a', min: 2, max: 15 },
  { id: 'pineapple', emoji: '🍍', art: '1f34d', min: 8, max: 50 },
  { id: 'carrot', emoji: '🥕', art: '1f955', min: 2, max: 12 },
  { id: 'corn', emoji: '🌽', art: '1f33d', min: 2, max: 20 },
  { id: 'guitar', emoji: '🎸', art: '1f3b8', min: 40, max: 199 },
  { id: 'drum', emoji: '🥁', art: '1f941', min: 30, max: 150 },
  { id: 'trumpet', emoji: '🎺', art: '1f3ba', min: 30, max: 150 },
  { id: 'violin', emoji: '🎻', art: '1f3bb', min: 50, max: 199, countable: false },
  { id: 'maracas', emoji: '🪇', art: '1fa87', min: 15, max: 70 },
  { id: 'saxophone', emoji: '🎷', art: '1f3b7', min: 60, max: 199 },
  { id: 'camera', emoji: '📷', art: '1f4f7', min: 60, max: 199 },
  { id: 'books', emoji: '📚', art: '1f4da', min: 10, max: 90 },
  { id: 'socks', emoji: '🧦', art: '1f9e6', min: 5, max: 40 },
  { id: 'sneakers', emoji: '👟', art: '1f45f', min: 40, max: 199 },
  { id: 'crown', emoji: '👑', art: '1f451', min: 15, max: 120 },
  { id: 'crystal', emoji: '💎', art: '1f48e', min: 20, max: 150 },
  { id: 'crystalball', emoji: '🔮', art: '1f52e', min: 15, max: 120 },
  { id: 'wand', emoji: '🪄', art: '1fa84', min: 8, max: 70 },
  { id: 'clock', emoji: '⏰', art: '23f0', min: 15, max: 90 },
  { id: 'bell', emoji: '🔔', art: '1f514', min: 5, max: 40 },
  { id: 'darts', emoji: '🎯', art: '1f3af', min: 15, max: 90 },
  { id: 'boomerang', emoji: '🪃', art: '1fa83', min: 8, max: 60 },
  { id: 'frisbee', emoji: '🥏', art: '1f94f', min: 6, max: 50 },
  { id: 'pointe', emoji: '🩰', art: '1fa70', min: 30, max: 150 },
  { id: 'kite', emoji: '🪁', art: '1fa81', min: 10, max: 80 },
  { id: 'football', emoji: '⚽', art: '26bd', min: 10, max: 90 },
  { id: 'racket', emoji: '🎾', art: '1f3be', min: 20, max: 120 },
  { id: 'pingpong', emoji: '🏓', art: '1f3d3', min: 8, max: 60 },
  { id: 'bowling', emoji: '🎳', art: '1f3b3', min: 20, max: 120 },
  { id: 'die', emoji: '🎲', art: '1f3b2', min: 2, max: 15 },
  { id: 'unicorn', emoji: '🦄', art: '1f984', min: 20, max: 120 },
  { id: 'trex', emoji: '🦖', art: '1f996', min: 15, max: 110 },
  { id: 'dino', emoji: '🦕', art: '1f995', min: 15, max: 110 },
  { id: 'turtle', emoji: '🐢', art: '1f422', min: 10, max: 90 },
  { id: 'octopus', emoji: '🐙', art: '1f419', min: 10, max: 90 },
  { id: 'penguin', emoji: '🐧', art: '1f427', min: 10, max: 90 },
  { id: 'owl', emoji: '🦉', art: '1f989', min: 10, max: 90 },
  { id: 'fox', emoji: '🦊', art: '1f98a', min: 10, max: 100 },
  { id: 'panda', emoji: '🐼', art: '1f43c', min: 15, max: 120 },
];
