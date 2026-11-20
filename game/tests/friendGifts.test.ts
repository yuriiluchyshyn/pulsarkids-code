import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FRIEND_GIFTS, giftsOf } from '../src/core/child/world/friendGifts.ts';
import { PLANET_IDS } from '../src/core/child/world/planetWorlds.ts';

test('every planet has three gifts of its own, none standing on two planets, named in every language', () => {
  const seen = new Set<string>();
  PLANET_IDS.forEach((id, i) => {
    assert.equal(FRIEND_GIFTS[id].length, 3, id);
    for (const shape of FRIEND_GIFTS[id]) {
      assert.ok(!seen.has(shape), `${shape} stands on two planets`);
      seen.add(shape);
    }
    for (const lang of ['uk', 'en', 'pl'] as const) {
      const names = giftsOf(i + 1, lang).map((g) => g.name);
      assert.equal(names.length, 3);
      assert.ok(names.every((n) => typeof n === 'string' && n.length > 2), `${id} ${lang}`);
      assert.equal(new Set(names).size, 3, `${id} ${lang}: two gifts share a name`);
    }
  });
  assert.equal(seen.size, 24);
});
