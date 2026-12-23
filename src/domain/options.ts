import { POSES } from './poses';

/**
 * 선택 옵션 목록 (MASTER GUIDELINES 9·12절).
 * ko = 화면에 보이는 이름, en = 생성 프롬프트에 들어가는 영어 문구.
 */
export type OptionItem = { id: string; ko: string; en: string };

export type SceneCategoryId = 'place' | 'time' | 'weather' | 'mood' | 'camera' | 'props';

export type SceneCategory = {
  id: SceneCategoryId;
  label: string;
  multi: boolean;
  allowCustom: boolean;
  items: OptionItem[];
};

export const MODES = [
  { id: 'game', ko: '게임 장면', en: 'game screenshot', hint: 'GAME SCREENSHOT · 게임에서 가능한 풍경' },
  { id: 'imagination', ko: '상상 장면', en: 'imagination', hint: 'IMAGINATION · 우주, 얼음 왕국 등' },
] as const;
export type ModeId = (typeof MODES)[number]['id'];

/**
 * 계절 (2026-12-23 사용자 요청). 장소·시간·날씨와 따로, 장면 화면 맨 위에서 고른다.
 * 어떤 장소에도 붙일 수 있게 나무·풀·땅만 적고, 시간·날씨와 부딪히는 햇빛·하늘 색은 적지 않는다.
 */
export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter' | 'christmas' | 'halloween' | 'thanksgiving';
/** base = 특별한 날이 들어 있는 계절. 날씨·계절 놀이와 맞는지 볼 때 쓴다 */
export type Season = OptionItem & { id: SeasonId; base: 'spring' | 'summer' | 'autumn' | 'winter' };

const AUTUMN = 'autumn, with trees full of red and orange maple leaves, warm yellowish-brown grass and a few fallen maple leaves on the ground';
const WINTER = 'winter, with snow covering the ground and the trees';

export const SEASONS: Season[] = [
  { id: 'spring', base: 'spring', ko: '봄', en: 'spring, with round cherry blossom trees in full pink bloom, fresh light-green grass and a few pink petals drifting through the air' },
  { id: 'summer', base: 'summer', ko: '여름', en: 'summer, with lush deep-green leafy trees and bright green grass' },
  { id: 'autumn', base: 'autumn', ko: '가을', en: AUTUMN },
  { id: 'winter', base: 'winter', ko: '겨울', en: WINTER },
];

/**
 * 특별한 날 (2026-12-23 사용자 요청). 계절 대신 고르며, 그날의 게임 속 소품이 함께 들어간다.
 * 소품 모양은 게임 속 가구 그림을 보고 적었다: 크리스마스 = 사용자가 준 트리·선물 더미 그림,
 * 할로윈 = Spooky Series, 추수감사절 = Turkey Day Series (Nookipedia). 칠면조 요리는 넣지 않는다.
 */
export const HOLIDAYS: Season[] = [
  {
    id: 'christmas',
    base: 'winter',
    ko: '크리스마스',
    en: `${WINTER}. It is Christmas. Christmas decorations, each exactly in its in-game shape: a full green Christmas tree standing in a square dark-brown wooden planter box, with a gold star on top, a yellow-gold tinsel garland wound around it, red, blue and gold ball ornaments, a gold bell with a red bow and a small candy cane; and next to it a pile of presents: red, green and white boxes with ribbon bows and one green cloth sack tied with a red ribbon, with no writing on them`,
  },
  {
    id: 'halloween',
    base: 'autumn',
    ko: '할로윈',
    en: `${AUTUMN}. It is Halloween. Halloween decorations, each exactly in its in-game shape: a tower of three stacked round pumpkins with friendly carved jack-o'-lantern faces; a big and a small jack-o'-lantern beside a rectangular hay bale; and a small bare dark-brown tree with little jack-o'-lanterns hanging from its branches. Cute and cheerful, not scary`,
  },
  {
    id: 'thanksgiving',
    base: 'autumn',
    ko: '추수감사절',
    en: `${AUTUMN}. It is Thanksgiving. Harvest decorations, each exactly in its in-game shape: a dark-brown wooden table with a cream table runner; on the table a woven horn-shaped cornucopia basket with a pumpkin, corn, grapes and apples spilling out; and beside the table a standing bundle of golden wheat tied with an orange ribbon bow. No roast turkey anywhere`,
  },
];
export const findSeason = (id: SeasonId | null) => [...SEASONS, ...HOLIDAYS].find((s) => s.id === id);

export const SCENE_CATEGORIES: SceneCategory[] = [
  {
    id: 'place',
    label: '장소',
    multi: false,
    allowCustom: true,
    items: [
      { id: 'beach', ko: '해변', en: 'a sandy beach' },
      { id: 'sea', ko: '바다', en: 'the open sea' },
      { id: 'cliff', ko: '절벽', en: 'a seaside cliff' },
      { id: 'forest', ko: '숲', en: 'a quiet forest' },
      { id: 'river', ko: '강', en: 'a riverside' },
      { id: 'waterfall', ko: '폭포', en: 'a waterfall' },
      { id: 'path', ko: '마을길', en: 'a village path' },
      { id: 'plaza', ko: '광장', en: 'the village plaza' },
      { id: 'pier', ko: '부두', en: 'a wooden pier' },
      { id: 'campsite', ko: '캠핑장', en: 'a campsite' },
      { id: 'island', ko: '섬', en: 'a small island' },
    ],
  },
  {
    id: 'time',
    label: '시간',
    multi: false,
    allowCustom: false,
    items: [
      { id: 'earlydawn', ko: '이른 새벽', en: 'in the very early dawn before sunrise, with dim bluish light' },
      { id: 'dawn', ko: '새벽', en: 'at dawn' },
      { id: 'morning', ko: '아침', en: 'in the morning' },
      { id: 'noon', ko: '낮', en: 'at midday' },
      { id: 'afternoon', ko: '오후', en: 'in the afternoon' },
      { id: 'sunset', ko: '노을', en: 'at sunset' },
      { id: 'evening', ko: '저녁', en: 'in the evening' },
      { id: 'night', ko: '밤', en: 'at night' },
    ],
  },
  {
    id: 'weather',
    label: '날씨',
    multi: false,
    allowCustom: false,
    items: [
      { id: 'clear', ko: '맑음', en: 'clear sky' },
      { id: 'cloudy', ko: '구름', en: 'scattered clouds' },
      { id: 'overcast', ko: '흐림', en: 'overcast sky' },
      { id: 'rain', ko: '비', en: 'gentle rain' },
      { id: 'snow', ko: '눈', en: 'falling snow' },
      { id: 'fog', ko: '안개', en: 'soft fog' },
      { id: 'stars', ko: '별밤', en: 'a starry night sky' },
    ],
  },
  {
    id: 'mood',
    label: '분위기',
    multi: false,
    allowCustom: true,
    items: [
      { id: 'peaceful', ko: '평화로움', en: 'peaceful' },
      { id: 'warm', ko: '따뜻함', en: 'warm' },
      { id: 'dreamy', ko: '몽환적', en: 'dreamy' },
      { id: 'lonely', ko: '외로움', en: 'lonely' },
      { id: 'mysterious', ko: '신비로움', en: 'mysterious' },
      { id: 'cozy', ko: '아늑함', en: 'cozy' },
      { id: 'summer', ko: '여름휴가', en: 'summer vacation' },
      { id: 'quiet', ko: '조용함', en: 'quiet' },
      { id: 'nostalgic', ko: '추억', en: 'nostalgic' },
    ],
  },
  {
    id: 'camera',
    label: '카메라',
    multi: false,
    allowCustom: false,
    items: [
      { id: 'horizon', ko: '수평선 중심', en: 'horizon-focused camera' },
      { id: 'sky', ko: '하늘 중심', en: 'sky-focused camera' },
      { id: 'seaview', ko: '바다 중심', en: 'sea-focused camera' },
      { id: 'terrain', ko: '지형 중심', en: 'terrain-focused camera' },
      { id: 'low', ko: '로우 앵글', en: 'low-angle camera' },
      { id: 'depth', ko: '깊이감', en: 'camera with strong depth' },
      { id: 'wide', ko: '넓은 풍경', en: 'wide landscape camera' },
      { id: 'ingame', ko: '게임 카메라', en: 'natural in-game camera' },
      { id: 'character', ko: '캐릭터 중심', en: 'camera focused on the characters and their interaction' },
    ],
  },
  {
    id: 'props',
    label: '소품',
    multi: true,
    allowCustom: true,
    items: [
      { id: 'shells', ko: '조개', en: 'seashells' },
      { id: 'balloons', ko: '풍선', en: 'balloons' },
      { id: 'gifts', ko: '선물', en: 'wrapped presents' },
      { id: 'rocks', ko: '바위', en: 'rocks' },
      { id: 'flowers', ko: '꽃', en: 'flowers' },
      { id: 'trees', ko: '나무', en: 'trees' },
      { id: 'palms', ko: '야자수', en: 'palm trees' },
      { id: 'bench', ko: '벤치', en: 'a bench' },
      { id: 'lighthouse', ko: '등대', en: 'a lighthouse' },
      { id: 'fall', ko: '폭포', en: 'a waterfall' },
      { id: 'starprops', ko: '별', en: 'stars' },
      { id: 'moon', ko: '달', en: 'the moon' },
      { id: 'campfire', ko: '모닥불', en: 'a campfire' },
      { id: 'furniture', ko: '가구', en: 'furniture' },
    ],
  },
];

export const BASE_ACTIONS: OptionItem[] = [
  {
    id: 'hug',
    ko: '포옹',
    // 2026-11-28 Canva 테스트: 'hugging' 한 단어는 팔이 어색하게 나와서, 팔·얼굴 위치를 구체적으로 적음(사용자 승인).
    en: "a warm tight hug: arms wrapped around each other's shoulders and neck, cheeks gently nuzzling, both faces turned toward the camera and fully visible, arms clearly separate and correctly attached, no merged bodies",
  },
  { id: 'hands', ko: '손잡기', en: 'holding hands' },
  { id: 'lean', ko: '기대기', en: 'leaning on each other' },
  { id: 'comfort', ko: '위로', en: 'comforting each other' },
  { id: 'pat', ko: '쓰다듬기', en: 'gently patting a head' },
  { id: 'sit', ko: '함께 앉기', en: 'sitting together' },
  { id: 'walk', ko: '산책', en: 'taking a walk' },
  { id: 'cafe', ko: '카페', en: 'having drinks at a cafe' },
  { id: 'picnic', ko: '피크닉', en: 'having a picnic' },
  { id: 'fishing', ko: '낚시', en: 'fishing' },
  { id: 'camping', ko: '캠핑', en: 'camping' },
  { id: 'flowerview', ko: '꽃 구경', en: 'looking at flowers' },
  // 셀카는 buildPrompt에서 위·아래 2단 휴대폰 셀카 구도로 따로 적음 (2026-12-03 사용자 승인)
  { id: 'selfie', ko: '셀카', en: 'taking a selfie' },
  { id: 'birthday', ko: '생일', en: 'celebrating a birthday' },
  { id: 'gift', ko: '선물', en: 'giving a present' },
  { id: 'letter', ko: '편지', en: 'reading a letter' },
  { id: 'festival', ko: '축제', en: 'enjoying a festival' },
  { id: 'sunsetwatch', ko: '노을', en: 'watching the sunset' },
  { id: 'stargaze', ko: '별보기', en: 'stargazing' },
  { id: 'cheer', ko: '응원', en: 'cheering' },
  // 2026-12-03 사용자 승인 포즈: 몸 앞으로, 한 팔 앞으로, 한 다리 뒤로, ^^ 웃음
  {
    id: 'hop',
    ko: '총총 뛰기',
    en: 'happily skipping along mid-hop: body leaning forward, one arm swinging forward, one leg kicked back, smiling with eyes closed in ^^ arcs',
  },
  // 2026-12-09 팬카페 상장 선물 (Canva 패치 예시 MAHdM6UVlLc, MAHdM-_6nQI).
  // 상장은 글자 없는 빈 종이로 그리고, 실제 상장 그림은 나중에 겹쳐 붙임. 문장은 buildPrompt의 awardText에서 만듦.
  { id: 'awardgive', ko: '상장 건네기', en: 'holding out a blank award certificate toward the viewer' },
  { id: 'awardhop', ko: '상장 받고 방방', en: 'hopping happily with a blank award certificate' },
  // 2026-12-03 사용자 승인 장면: 달력 종이가 한 장씩 날아가고 노트에 글씨를 가득 적음
  {
    id: 'writenote',
    ko: '노트에 이름 적기',
    en: 'sitting at a desk writing in a notebook with a pencil; open notebooks filled with handwriting all over the desk, and calendar pages flying away one by one through the air to show time passing',
  },
];

/**
 * 계절 놀이 (2026-12-14 사용자 요청). 물건 모양은 게임 속 모습 그대로 적는다.
 * - 눈사람: 게임 속 눈사람(snowboy)은 동그란 눈덩이 2개를 쌓은 모양, 점 눈·빨간 세모 코·점 입 (Animal Crossing Wiki)
 * - 추수감사절: 주민들이 직접 요리하는 장면(프랭클린은 넣지 않음, 사용자). 게임 속 주인공이 칠면조라 칠면조 요리는 넣지 않는다
 * - 꽃놀이·추수감사절 요리: 소품 다양하게. 고른 인원만 나오게(1명이면 1명), 여럿일 때만 '각자 다른 동작'
 * - 물놀이: 주민 옷을 바꾸지 않도록 수영복·잠수복 대신 얕은 물가에서 첨벙
 */
/** groupEn = 2명 이상일 때만 붙이는 문장. 1명일 때 넣으면 AI가 없는 주민을 지어냄 (2026-12-14 확인) */
/** anySeason = 글에 계절이 없어서 다른 계절과 함께 골라도 되는 행동 */
/** posesEn = 인원에 따라 달라지는 '같이 하는 자세' (2명 / 3명 이상). 1명이면 넣지 않는다 */
export const SEASON_ACTIONS: (OptionItem & { season: string; anySeason?: boolean; groupEn?: string; posesEn?: { two: string; many: string } })[] = [
  {
    id: 'hanami',
    season: '봄',
    ko: '벚꽃 꽃놀이',
    en: 'having a cherry blossom picnic under blooming pink cherry blossom trees, pink petals gently falling. Props: a large checkered picnic blanket, a wicker picnic basket, plates of sandwiches and fruit, cups of juice, a small cherry-blossom lantern and a bouquet of tulips',
    groupEn: 'Each character does something different: eating, pouring juice, waving',
    // 2026-12-22 사용자 승인 그림(소풍)의 자세
    posesEn: {
      two: 'They sit close side by side on the blanket, turned slightly toward each other, legs resting flat on the blanket',
      many: 'They sit close side by side in one row on the blanket, turned slightly toward each other, legs resting flat on the blanket, every face fully visible',
    },
  },
  {
    id: 'splash',
    season: '여름',
    ko: '바다 물놀이',
    en: 'playing in the shallow water at the beach on a bright summer day: standing in gentle knee-deep waves and happily splashing water, keeping the usual outfits',
  },
  // 2026-12-22 사용자 승인: 불꽃이 캐릭터와 겹치거나 손이 엉키면 어색해서, 불은 앞쪽에 따로 두고 컵은 각자 두 손으로 든다
  {
    id: 'campfire',
    season: '여름',
    anySeason: true,
    ko: '캠핑장 모닥불',
    en: 'sitting on one low wooden log at a campsite and holding a simple mug of cocoa with both hands in front of the chest. A small, low campfire burns on the ground in front and a little to the side, with clear empty grass between the fire and the log, so the flames do not overlap anyone',
    posesEn: {
      two: 'They sit close side by side on the log, shoulders touching, heads tilted slightly toward each other, each with their own mug, whole bodies and feet fully visible',
      many: 'They sit close side by side in one row on the log, smiling at each other, each with their own mug, whole bodies and feet fully visible',
    },
  },
  {
    id: 'maple',
    season: '가을',
    ko: '단풍놀이',
    en: 'enjoying the autumn leaves: strolling under trees full of orange and red maple leaves, a few leaves drifting down and fallen leaves on the ground',
  },
  // 2026-12-22 사용자 요청: 가을은 단풍잎 또는 은행잎
  {
    id: 'ginkgo',
    season: '가을',
    ko: '은행잎 길 산책',
    en: 'walking toward the viewer on a path covered with small fan-shaped yellow ginkgo leaves, a few leaves drifting through the air, one foot stepping gently forward',
    posesEn: {
      two: 'They walk side by side holding hands with their inner hands between them, arms hanging low and relaxed, leaning slightly toward each other, both faces fully visible',
      many: 'They walk side by side in one row, close together, arms relaxed, smiling at each other, every face fully visible',
    },
  },
  {
    id: 'harvest',
    season: '가을',
    ko: '추수감사절 요리',
    en: 'cooking an autumn harvest feast outdoors in the village plaza, stirring a big pot of pumpkin soup over a small campfire. Props: a long wooden table with plates and cups, a basket of apples, a basket of mushrooms, pumpkins of different sizes, wooden crates, autumn leaf garlands and maple leaves on the ground. No roast turkey anywhere',
    groupEn: 'Each character does a different task: stirring the soup, carrying a tray of bread and apple pie, arranging fruit baskets',
  },
  // 2026-12-14 사용자 요청: 크리스마스 = 집 문에 리스 달기. 게임 속 'festive wreath'(초록·빨강, 문 장식 가능, Nookipedia)
  {
    id: 'wreath',
    season: '겨울',
    ko: '사다리 타고 리스 달기',
    // 2026-12-14 사용자: 사다리 타고 리스 달기. 리스는 더 크리스마스 느낌으로(빨간 리본·빨강/금색 공·금색 방울·솔방울·호랑가시·전구). 뒷모습은 참고 그림이 없어 달라지므로 옆(3/4)에서 얼굴이 보이게, 집 전체가 보이게
    en: "standing on a small wooden A-frame stepladder in front of the villager's house on a snowy day, hanging a Christmas festive wreath on the front door with both arms. Seen from the side at a three-quarter angle with the face turned toward the viewer and smiling, never seen from behind. The whole villager house is fully visible from roof to ground, nothing cropped. The wreath looks very Christmassy: a full, lush round wreath of deep green fir branches, a big glossy red velvet bow with long ribbon tails, shiny red and gold ornament balls, small gold jingle bells, brown pinecones, red holly berries with holly leaves, and tiny warm glowing fairy lights woven through it, large enough to see clearly. Snow on the roof and ground, a few small Christmas lights",
  },
  {
    id: 'snowman',
    season: '겨울',
    ko: '눈사람 만들기',
    en: 'building a snowman on snowy ground: the snowman is two stacked round snowballs, the bottom one bigger, with small dot eyes, a red triangle nose and a dotted mouth, just like in Animal Crossing',
    // 2026-12-22 사용자가 보여 준 눈사람 만들기 사진의 자세를 글로 옮김
    posesEn: {
      two: 'Both characters build it together, close side by side: one leans in from the left and one from the right, slightly behind the snowman, each reaching out to press and pat the snow smooth with at least one hand, looking down at the snowman with happy smiles. The snowman is only chest-high, so both faces, arms and bodies stay clearly visible',
      many: 'All the characters build it together, gathered close around the snowman in a half circle that is open toward the viewer: one kneels beside it patting the bottom snowball, one stands on the other side holding the head snowball in place, and everyone else leans in from behind smoothing the snow. Every character touches the snowman with at least one hand, smiling at it or at each other. The snowman is only chest-high, so every face stays clearly visible',
    },
  },
  // 2026-12-15 사용자 요청: 발렌타인 (게임 속 주민의 발렌타인 편지가 바탕). 초콜릿은 게임 속 하트 상자 4색 중 하나({BOX}).
  // 편지지는 AI가 한글을 깨뜨리므로 글자 없이 그린다. Canva 패치 예시: 만들기 MAHdz1kLW-s, 편지 MAHdz_4tG0s
  {
    id: 'valentinemake',
    season: '발렌타인',
    anySeason: true,
    ko: '초콜릿 만들기',
    en: 'making Valentine\'s chocolates in a cozy home kitchen: standing at a wooden counter, carefully pouring melted chocolate into a heart-shaped mold, a whisk and a bowl of melted chocolate nearby. On the counter sits one finished {BOX}. Small paper hearts and pink tulips as decoration',
  },
  {
    id: 'valentineletter',
    season: '발렌타인',
    anySeason: true,
    ko: '초콜릿 묻은 손으로 편지 쓰기',
    en: 'having just finished making Valentine\'s chocolates, now sitting at a small wooden desk under warm lamp light writing a Valentine letter, with little smudges of melted chocolate on the paws or hands, holding a pencil over a completely blank cream-colored letter paper with a red ribbon across one corner (no writing on it). Next to the letter sits the finished {BOX}, and a small bowl of leftover chocolate. A gentle, happy, slightly shy expression',
  },
];

/**
 * 발렌타인 초콜릿 상자 (게임 속 하트 모양 초콜릿 상자 4색, 2026-12-15 사용자 제공 사진 기준).
 * 모양은 그대로: 낮은 하트 상자 + 가운데를 가로지르는 리본 띠 + 위의 리본 매듭
 */
export const CHOCO_BOXES = [
  { id: 'red', ko: '밀크초코 + 빨간 리본', en: 'milk-chocolate-brown box with a red ribbon band and a red bow' },
  { id: 'gold', ko: '다크초코 + 금색 리본', en: 'dark-chocolate-brown box with a gold ribbon band and a gold bow' },
  { id: 'blue', ko: '화이트초코 + 파란 리본', en: 'cream-white box with a royal-blue ribbon band and a royal-blue bow' },
  { id: 'pink', ko: '분홍 + 하늘색 리본', en: 'pastel pink box with a pale sky-blue ribbon band and a pale sky-blue bow' },
] as const;
export type ChocoBoxId = (typeof CHOCO_BOXES)[number]['id'];
export const VALENTINE_ACTIONS = ['valentinemake', 'valentineletter'];
export function chocoBoxText(id: ChocoBoxId): string {
  const b = CHOCO_BOXES.find((x) => x.id === id) ?? CHOCO_BOXES[0];
  return `Animal Crossing heart-shaped chocolate box: a low, rounded heart-shaped ${b.en} on top, the ribbon band wrapped straight across the middle of the heart, exactly that shape and color`;
}

/** 행동 전체 (기본 행동 + 계절 놀이 + 함께하는 포즈) */
export const ACTIONS: OptionItem[] = [...BASE_ACTIONS, ...SEASON_ACTIONS, ...POSES];

/**
 * 그림 구성 (2026-12-03 사용자 승인).
 * single = 한 장, story4 = 2×2 4컷 이야기, dialogue = 위쪽을 비운 배경 + 앱이 그리는 대사창
 */
export const LAYOUTS = [
  { id: 'single', label: '한 장', hint: '그림 한 장으로 만들어요.' },
  { id: 'story4', label: '4컷 이야기', hint: '2×2 네 칸에 이야기를 담아요. 글자와 말풍선은 넣지 않아요.' },
  { id: 'dialogue', label: '대사창', hint: '배경은 위쪽을 비워 만들고, 대사창은 앱이 그려서 겹쳐요. AI는 한글을 깨뜨려요.' },
] as const;
export type LayoutId = (typeof LAYOUTS)[number]['id'];

/** 표정 (2026-12-03 패치로 확인한 표정들). default = 원래 눈 그대로 */
export const EXPRESSIONS: OptionItem[] = [
  { id: 'default', ko: '기본 눈', en: '' },
  { id: 'happy', ko: '^^ 웃는 눈', en: 'smiling happily with eyes closed in upward ^^ arcs' },
  { id: 'shut', ko: '꼭 감은 눈', en: 'eyes squeezed tightly shut' },
  { id: 'flower', ko: '꽃 모양 눈', en: 'sparkling flower-shaped eyes' },
  { id: 'blush', ko: '볼 빨개진 찡그린 눈', en: 'rosy blushing cheeks with scrunched, squinting eyes' },
  { id: 'teary', ko: '울먹임', en: 'teary-eyed and about to cry: shiny welling tears in the eyes and a small trembling mouth' },
];

export const SIZES = [
  { id: 'small', label: '작게', en: 'small' },
  { id: 'medium', label: '보통', en: 'medium-sized' },
  { id: 'large', label: '크게', en: 'large' },
] as const;
export type SizeId = (typeof SIZES)[number]['id'];

export const POSITIONS = [
  { id: 'center', label: '중앙', en: 'in the center' },
  { id: 'lower', label: '중앙 하단', en: 'in the lower center' },
  { id: 'left', label: '좌', en: 'on the left side' },
  { id: 'right', label: '우', en: 'on the right side' },
  { id: 'inscene', label: '배경 속', en: 'naturally placed within the scenery' },
] as const;
export type PositionId = (typeof POSITIONS)[number]['id'];

export const COMPOSITIONS = [
  { id: 'background', label: '배경 중심', en: 'background-focused composition' },
  { id: 'balanced', label: '균형형', en: 'balanced composition' },
  { id: 'character', label: '캐릭터 중심', en: 'character-focused composition' },
] as const;
export type CompositionId = (typeof COMPOSITIONS)[number]['id'];

/** 비율. clockZone = 위쪽 시계 영역 비율(0~1). 모바일·잠금 화면만 있음. */
export const RATIOS = [
  { id: 'mobile', label: '모바일 세로', en: 'portrait phone wallpaper (9:19.5)', w: 9, h: 19.5, clockZone: 0.26 },
  { id: 'lock', label: '잠금 화면', en: 'phone lock screen wallpaper (9:19.5)', w: 9, h: 19.5, clockZone: 0.3 },
  { id: 'tablet', label: '태블릿', en: 'tablet wallpaper (3:4)', w: 3, h: 4, clockZone: 0 },
  { id: 'pc', label: 'PC', en: 'desktop wallpaper (16:9)', w: 16, h: 9, clockZone: 0 },
  { id: 'square', label: '정사각형', en: 'square image (1:1)', w: 1, h: 1, clockZone: 0 },
] as const;
export type RatioId = (typeof RATIOS)[number]['id'];

/**
 * PC 바탕화면 아이콘 자리 (2026-12-22 사용자 요청). 윈도우는 보통 왼쪽, 맥은 보통 오른쪽에 아이콘이 놓인다.
 * PC 비율에서만 쓴다.
 */
export const ICON_SIDES = [
  { id: 'none', label: '안 비움' },
  { id: 'left', label: '왼쪽(윈도우)' },
  { id: 'right', label: '오른쪽(맥)' },
  { id: 'both', label: '양쪽' },
] as const;
export type IconSideId = (typeof ICON_SIDES)[number]['id'];

/** 월페이퍼에 누가 나오는지 (MASTER GUIDELINES 12절 + 풍경만) */
export const CASTS = [
  { id: 'both', label: '함께', hint: '주민대표와 주민이 함께 나와요.' },
  { id: 'avatar', label: '주민대표만', hint: '주민대표만 월페이퍼에 넣어요.' },
  { id: 'villagers', label: '주민만', hint: '주민대표 없이 고른 주민만 넣어요.' },
  { id: 'scenery', label: '풍경만', hint: '캐릭터 없이 풍경만 담아요.' },
] as const;
export type CastId = (typeof CASTS)[number]['id'];

export const castHasAvatar = (c: CastId) => c === 'both' || c === 'avatar';
export const castHasVillagers = (c: CastId) => c === 'both' || c === 'villagers';
export const castHasCharacters = (c: CastId) => c !== 'scenery';

/** 주민을 고르는 방식 (주민이 나오는 경우에만 씀) */
export const VILLAGER_MODES = [
  { id: 'favorite', label: '최애 1명' },
  { id: 'multiple', label: '여러 주민' },
  { id: 'random', label: '랜덤' },
] as const;
export type VillagerModeId = (typeof VILLAGER_MODES)[number]['id'];

/** 여러 주민 모드의 최대 인원 (디자인 시스템: 3명 권장) */
export const MAX_VILLAGERS = 3;

export function findCategory(id: SceneCategoryId): SceneCategory {
  const c = SCENE_CATEGORIES.find((x) => x.id === id);
  if (!c) throw new Error(`unknown category ${id}`);
  return c;
}

export function findItem(category: SceneCategoryId, itemId: string): OptionItem | undefined {
  return findCategory(category).items.find((i) => i.id === itemId);
}
