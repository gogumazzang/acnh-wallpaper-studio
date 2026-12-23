import { FEATURE_KEYS, type Avatar } from '../data/samples';
import type { Villager } from '../data/villagers';
import { STYLE_TEXT } from './buildPrompt';

/**
 * 글자 없는 세로 웹툰 두 편 (2026-12-22 사용자 요청).
 * 말풍선·효과음은 넣지 않고, 준비는 고른 주민이 혼자 다 한다. 주인공은 주민대표.
 */
export type WebtoonCut = {
  id: string;
  ko: string;
  ratio: '16:9' | '3:2' | '4:3' | '1:1' | '4:5' | '3:4';
  /** none = 풍경만, villager = 준비하는 주민만, player = 주민대표만 */
  who: 'none' | 'villager' | 'player' | 'both';
  /** 이 컷에서만 갈아입는 옷 */
  villagerOutfit?: 'party';
  playerOutfit?: 'santa';
  en: string;
};

export type WebtoonId = 'birthday' | 'christmas';
export type Webtoon = { id: WebtoonId; ko: string; hint: string; cuts: WebtoonCut[] };

const CAKE = 'a round cream-white birthday cake with whole strawberries on top and thin striped candles';
const PARTY_ROOM = 'a party room with pastel striped wallpaper with gold stars and a navy carpet with confetti';

export const WEBTOONS: Webtoon[] = [
  {
    id: 'birthday',
    ko: '깜짝 생일 파티',
    hint: '주민이 몰래 준비하고, 저녁에 주민대표를 놀라게 해요',
    cuts: [
      { id: 'morning', ko: '평화로운 아침 섬', ratio: '16:9', who: 'none', en: 'A peaceful island early in the morning: one small cottage, a stone path, flowers, a river and the sea with a soft sunrise.' },
      { id: 'hush', ko: '쉿!', ratio: '3:2', who: 'villager', en: 'Close-up of the villager in a dim cozy room, holding one hand to the mouth in a playful "keep it secret" gesture.' },
      { id: 'plan', ko: '몰래 작전 짜기', ratio: '1:1', who: 'villager', en: 'In a wooden room, the villager stands behind an open cardboard box full of balloons and paper garlands, thinking happily with one hand at the mouth.' },
      { id: 'wallpaper', ko: '벽 꾸미기', ratio: '1:1', who: 'villager', en: 'The villager stands on a small wooden step stool and hangs a pastel bunting garland on a wall with ribbon and gold-star wallpaper. A few balloons lie on the floor.' },
      { id: 'batter', ko: '케이크 반죽', ratio: '3:2', who: 'villager', en: 'In a cozy kitchen, the villager stirs batter in a yellow bowl beside an open recipe book with blank pages, eggs, milk, flour and strawberries.' },
      { id: 'oops', ko: '크림 사고', ratio: '3:2', who: 'villager', en: 'A funny kitchen mishap: whipped cream splashes everywhere, a dollop sits on the villager\'s head, eyes squeezed shut, one hand holding a whisk.' },
      { id: 'cake', ko: '딸기 올리기', ratio: '1:1', who: 'villager', en: `The villager proudly places the last strawberry on ${CAKE}, on a kitchen table.` },
      { id: 'hoist', ko: '박 매달기', ratio: '1:1', who: 'villager', en: `In ${PARTY_ROOM}, the villager pulls ropes with both hands to hoist a big rainbow star-shaped piñata up to the ceiling.` },
      { id: 'home', ko: '집에 가는 길', ratio: '16:9', who: 'player', en: 'At dusk under a pink and violet sky, the player character walks home along a stone path toward a small cottage. A street lamp glows and the windows are dark.' },
      { id: 'hide', ko: '숨기', ratio: '16:9', who: 'villager', villagerOutfit: 'party', en: 'A dark room at night with faint blue light. Only the top half of the villager\'s face peeks over a round table with a white tablecloth, excited.' },
      { id: 'door', ko: '문 열기', ratio: '3:2', who: 'player', en: 'Seen from inside a dark room, the player character opens the door a little and peeks in with a curious face. Warm evening light comes through the gap.' },
      { id: 'surprise', ko: '깜짝 파티!', ratio: '4:5', who: 'both', villagerOutfit: 'party', en: `In ${PARTY_ROOM}, bright and full of confetti. Behind them stands a birthday table with ${CAKE}, a colorful birthday board and balloons. The player character opens both arms in happy surprise and the villager cheers beside them.` },
      { id: 'pinata', ko: '박 터뜨리기', ratio: '3:4', who: 'both', villagerOutfit: 'party', en: `In ${PARTY_ROOM}, the rainbow star piñata has split open above and small cupcakes and confetti rain down. The player character and the villager stand side by side below, arms raised, laughing.` },
      { id: 'candles', ko: '촛불 앞에서', ratio: '4:3', who: 'both', villagerOutfit: 'party', en: `A quiet, warm ending at night: the player character and the villager lean their heads together behind ${CAKE}. The candles are lit and soft golden lights blur in the background.` },
    ],
  },
  {
    id: 'christmas',
    ko: '산타의 크리스마스',
    hint: '주민대표가 산타가 되어 몰래 선물을 두고 가요',
    cuts: [
      { id: 'village', ko: '눈 내린 마을', ratio: '16:9', who: 'none', en: 'A snowy village at dusk: a log cottage with warm windows, a decorated Christmas tree, a yellow gift box with a red ribbon, a glowing reindeer light, blue snowflake lights and a snowman.' },
      { id: 'tree', ko: '트리 꾸미기', ratio: '1:1', who: 'villager', en: 'Indoors, the villager winds a gold garland around a big Christmas tree with red bows and ornaments. An open box of ornaments sits on the rug.' },
      { id: 'wreath', ko: '리스 달기', ratio: '3:2', who: 'villager', en: 'Beside a wooden front door in the snow, the villager holds up a wreath made of blue and white ornament balls with a white bow. A small twig mobile with ornaments hangs on the door.' },
      { id: 'santa', ko: '달밤의 산타', ratio: '4:5', who: 'player', playerOutfit: 'santa', en: 'A snowy night with a huge full moon. The player character walks over a snowy stone bridge toward the viewer, carrying a white sack over one shoulder.' },
      { id: 'gift', ko: '몰래 선물 두기', ratio: '16:9', who: 'both', playerOutfit: 'santa', en: 'A dim living room at night lit by tree lights and a candle. The player character tiptoes to leave a yellow gift box under the Christmas tree while the villager sleeps in bed under a green blanket.' },
      { id: 'morning', ko: '선물 발견', ratio: '1:1', who: 'villager', en: 'Bright Christmas morning by a snowy window. The villager raises both arms in joy beside a big yellow gift box with a red ribbon under the Christmas tree.' },
      { id: 'cheer', ko: '트리 앞에서 함께', ratio: '3:4', who: 'both', playerOutfit: 'santa', en: 'Outdoors on a snowy evening, in front of a tall glowing Christmas tree with a snowman and a reindeer light. The player character and the villager stand side by side and cheer.' },
      { id: 'candle', ko: '촛불 앞에서', ratio: '4:3', who: 'both', playerOutfit: 'santa', en: 'A quiet, warm ending: the player character and the villager sit close together on a rug, a red candle with pinecones and a bow in front of them, a snowy night outside the window.' },
    ],
  },
];

const OUTFIT = {
  party: 'The villager wears a party outfit in this cut: a white tuxedo jacket, a blue bow tie and a small white top hat with a navy band.',
  santa: 'The player character wears a Santa costume in this cut (red suit with white fur trim, black belt and boots, red Santa hat). It replaces only the usual clothes and hat; keep the face, hair and face accessories.',
};

const RATIO_WORD: Record<WebtoonCut['ratio'], string> = {
  '16:9': 'landscape image (16:9)',
  '3:2': 'landscape image (3:2)',
  '4:3': 'landscape image (4:3)',
  '1:1': 'square image (1:1)',
  '4:5': 'portrait image (4:5)',
  '3:4': 'portrait image (3:4)',
};

export const hasPlayer = (c: WebtoonCut) => c.who === 'player' || c.who === 'both';
export const hasVillager = (c: WebtoonCut) => c.who === 'villager' || c.who === 'both';

function castLines(c: WebtoonCut, villager: Villager): string[] {
  if (c.who === 'none') return ['No characters: a pure landscape.'];
  if (c.who === 'player') return ['Only the player character appears; no villagers.'];
  if (c.who === 'villager') return [`Only ${villager.nameEn} appears; no player character and no other villagers.`];
  return [`Only the player character and ${villager.nameEn} appear; nobody else.`];
}

function playerText(avatar?: Avatar): string {
  const features = avatar
    ? FEATURE_KEYS.filter((k) => avatar.features[k.id].trim() !== '').map((k) => `${k.en}: "${avatar.features[k.id].trim()}"`)
    : [];
  return [
    `The player character${avatar?.refName ? `, ${avatar.refName}` : ''}: match the attached player character reference image exactly.`,
    ...(features.length ? [`Keep these features exactly: ${features.join('; ')}.`] : []),
    'Do not beautify, enlarge the eyes, or add or remove any feature.',
  ].join(' ');
}

/** 고른 컷(한 컷 또는 전체)을 그림 만드는 채팅에 붙일 영어 글로 만든다 */
export function buildWebtoonPrompt(cuts: WebtoonCut[], villager: Villager, avatar?: Avatar): string {
  const many = cuts.length > 1;
  return [
    many
      ? `Create ${cuts.length} separate images, one for each cut of a wordless vertical webtoon. Do not combine the cuts into one image.`
      : 'Create one image: a single cut of a wordless webtoon.',
    '',
    `Style: ${STYLE_TEXT}`,
    ...(cuts.some(hasPlayer) ? [playerText(avatar)] : []),
    ...(cuts.some(hasVillager)
      ? [`The villager is ${villager.nameEn} (${villager.species}): match the attached villager reference image exactly, including eyes, colors, patterns and clothes.`]
      : []),
    ...(cuts.some((c) => c.who !== 'none') ? ['Characters keep the short, rounded body proportions of the game.'] : []),
    'No speech bubbles, no captions, no sound-effect lettering, no logos.',
    ...cuts.flatMap((c, i) => [
      '',
      ...(many ? [`Cut ${i + 1}`] : []),
      `Scene: ${c.en}`,
      ...castLines(c, villager),
      ...(c.villagerOutfit ? [OUTFIT[c.villagerOutfit]] : []),
      ...(c.playerOutfit ? [OUTFIT[c.playerOutfit]] : []),
      `Output: ${RATIO_WORD[c.ratio]}.`,
    ]),
  ].join('\n');
}
