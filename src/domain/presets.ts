import type { CastId } from './options';

/**
 * 완성 장면 (2026-12-22 사용자 승인: 사계절 컴퓨터 배경화면 "다 맘에 들어요").
 * 한 번에 고르는 장면 묶음. 비율은 나중에 골라도 되도록, 글에는 왼쪽·오른쪽 같은 자리를 적지 않는다.
 * 자리 비우기(PC 아이콘, 폰 시계)는 buildPrompt가 비율에 맞춰 따로 적는다.
 */
export type ScenePreset = {
  id: string;
  season: string;
  ko: string;
  hint: string;
  cast: CastId;
  /** 처음에 골라 둘 주민 (바꿀 수 있음) */
  villagerIds: string[];
  actionId: string | null;
  en: string;
  /** 다른 계절을 골랐을 때 쓰는, 계절 이야기를 뺀 장면 (2026-12-23 사용자 요청: 계절을 바꿔도 장면이 풀리지 않게) */
  any: { ko: string; en: string; actionId?: string };
};

const STITCHES = 'cbr05';
const RAYMOND = 'cat23';

export const PRESETS: ScenePreset[] = [
  {
    id: 'seahill',
    season: '사계절',
    ko: '꽃 핀 바닷가 언덕',
    hint: '맑은 오후 · 풍경',
    cast: 'scenery',
    villagerIds: [],
    actionId: null,
    en: 'A flower-covered seaside hill on a clear, bright early afternoon, looking out over the sea. Bright blue sky with one or two soft white clouds low near the horizon, a calm blue sea turning turquoise in the shallow water, a thin white foam line and golden sand. Main objects: a grassy hill with a neat bed of tulips, cosmos and pansies in pink, white, yellow and red, two game-style palm trees with coconuts, and one small wooden garden bench',
    any: {
      ko: '바닷가 언덕',
      en: 'A grassy seaside hill in the bright early afternoon, looking out over a calm blue sea with turquoise shallows, a thin white foam line and golden sand. Main objects: the grassy hill with a few round trees and one small wooden garden bench',
    },
  },
  {
    id: 'spring-river',
    season: '봄',
    ko: '새벽 강가 벚꽃',
    hint: '새벽 · 풍경',
    cast: 'scenery',
    villagerIds: [],
    actionId: null,
    en: 'Spring, at dawn just as the sky begins to brighten, by a clear calm river. The sky is a gentle gradient of pale blue, lavender and peach pink, soft and luminous, not dark. Pink cherry blossom petals drift through the air. Main objects: two or three round game-style cherry blossom trees in full pink bloom on a grassy riverbank, a small wooden bridge over the river, and some pink and white tulips',
    any: {
      ko: '새벽 강가',
      en: 'Dawn just as the sky begins to brighten, by a clear calm river. The sky is a gentle gradient of pale blue, lavender and peach pink, soft and luminous, not dark. Main objects: two or three round game-style trees on the riverbank and a small wooden bridge over the river',
    },
  },
  {
    id: 'summer-waterfall',
    season: '여름',
    ko: '초록 숲속 폭포',
    hint: '한낮 · 풍경',
    cast: 'scenery',
    villagerIds: [],
    actionId: null,
    en: 'Midsummer at midday in a lush green forest. Bright clear blue sky with one large soft white cloud, cheerful sunlight, fresh deep-green leaves everywhere. Main objects: a grassy game-style cliff with layered rounded rock edges, a clear blue waterfall pouring into a calm pond with white foam, round leafy green trees with short thick trunks, shrubs with blue hydrangea blossoms, and a tree stump',
    any: {
      ko: '숲속 폭포',
      en: 'Midday in a forest under a bright clear blue sky with one large soft white cloud. Main objects: a game-style cliff with layered rounded rock edges, a clear blue waterfall pouring into a calm pond with white foam, round trees with short thick trunks, and a tree stump',
    },
  },
  {
    id: 'autumn-village',
    season: '가을',
    ko: '노을 마을 단풍',
    hint: '노을 · 풍경',
    cast: 'scenery',
    villagerIds: [],
    actionId: null,
    en: 'Autumn at sunset in a quiet village. Warm golden-orange sky fading to soft pink and lavender, long gentle shadows, a few red and orange maple leaves drifting through the air. Main objects: one small cozy game-style cottage with a rounded roof, a chimney and warm glowing windows, a stone-paved path, round trees full of red and orange maple leaves, a simple wooden fence, two orange pumpkins, and fallen maple leaves on the ground',
    any: {
      ko: '노을 마을',
      en: 'Sunset in a quiet village. Warm golden-orange sky fading to soft pink and lavender, long gentle shadows. Main objects: one small cozy game-style cottage with a rounded roof, a chimney and warm glowing windows, a stone-paved path, round trees and a simple wooden fence',
    },
  },
  {
    id: 'winter-night',
    season: '겨울',
    ko: '눈 내리는 밤 마을',
    hint: '밤 · 풍경',
    cast: 'scenery',
    villagerIds: [],
    actionId: null,
    en: 'A winter night with snow gently falling over a small village. Clear deep-blue night sky with small stars, moonlit snow that keeps the picture bright enough to see every shape. Main objects: one small cozy game-style cottage with snow on its rounded roof, a chimney and warm golden windows, snow-covered cedar trees, one of them decorated with small colorful Christmas lights, a simple wooden fence, and one glowing lamp post beside a cleared path',
    any: {
      ko: '밤 마을',
      en: 'Night in a small village. Clear deep-blue night sky with small stars, and soft moonlight that keeps the picture bright enough to see every shape. Main objects: one small cozy game-style cottage with a rounded roof, a chimney and warm golden windows, a few trees, a simple wooden fence, and one glowing lamp post beside a path',
    },
  },
  {
    id: 'spring-picnic',
    season: '봄',
    ko: '벚꽃 소풍',
    hint: '낮 · 함께',
    cast: 'both',
    villagerIds: [STITCHES, RAYMOND],
    actionId: 'hanami',
    en: 'Spring, a sunny early afternoon in a park clearing with round pink cherry blossom trees in full bloom behind, light blue sky',
    any: {
      ko: '공원 소풍',
      en: 'A sunny early afternoon in a park clearing with round trees behind, light blue sky',
      actionId: 'picnic',
    },
  },
  {
    id: 'summer-camp',
    season: '여름',
    ko: '저녁 캠핑장',
    hint: '저녁 · 함께',
    cast: 'villagers',
    villagerIds: [STITCHES, RAYMOND],
    actionId: 'campfire',
    en: 'A summer evening just after sunset at a forest campsite, a clear blue-violet sky with the first stars, lush green leafy trees all around and one simple tent a little behind',
    any: {
      ko: '저녁 캠핑장',
      en: 'Evening just after sunset at a forest campsite, a clear blue-violet sky with the first stars, trees all around and one simple tent a little behind',
    },
  },
  {
    id: 'autumn-ginkgo',
    season: '가을',
    ko: '은행잎 길 산책',
    hint: '늦은 오후 · 함께',
    cast: 'both',
    villagerIds: [STITCHES],
    actionId: 'ginkgo',
    en: 'Autumn, a bright late afternoon with warm golden light on a village path lined with round trees full of golden-yellow ginkgo leaves, light blue sky',
    any: {
      ko: '마을길 산책',
      en: 'A bright late afternoon with warm golden light on a village path lined with round trees, light blue sky',
      actionId: 'walk',
    },
  },
  {
    id: 'winter-snowman',
    season: '겨울',
    ko: '눈사람 만들기',
    hint: '아침 · 함께',
    cast: 'both',
    villagerIds: [STITCHES],
    actionId: 'snowman',
    en: 'A bright winter morning in a snowy village plaza, soft pale-blue sky, snow gently falling, a few snow-covered cedar trees in the distance',
    any: {
      ko: '아침 광장',
      en: 'A bright morning in a village plaza, soft pale-blue sky, a few trees in the distance',
      actionId: 'walk',
    },
  },
];

export const findPreset = (id: string | null) => PRESETS.find((p) => p.id === id);
