/** 사진 → 수채화/일러스트 엽서 (ChatGPT용) 프롬프트. Canva 흐름과는 따로 쓴다. */

export type PaintingOrientation = 'landscape' | 'portrait';
export type PaintingStyle = 'watercolor' | 'illustration';

export type PaintingSeason = 'keep' | 'spring' | 'summer' | 'autumn' | 'winter';

export interface PaintingOptions {
  orientation: PaintingOrientation;
  style: PaintingStyle;
  /** 없으면 원래 계절 그대로 */
  season?: PaintingSeason;
}

export const PAINTING_ORIENTATIONS: { id: PaintingOrientation; label: string }[] = [
  { id: 'landscape', label: '가로 3:2' },
  { id: 'portrait', label: '세로 2:3' },
];

export const PAINTING_STYLES: { id: PaintingStyle; label: string }[] = [
  { id: 'watercolor', label: '수채화' },
  { id: 'illustration', label: '일러스트' },
];

export const PAINTING_SEASONS: { id: PaintingSeason; label: string }[] = [
  { id: 'keep', label: '그대로' },
  { id: 'spring', label: '봄' },
  { id: 'summer', label: '여름' },
  { id: 'autumn', label: '가을' },
  { id: 'winter', label: '겨울' },
];

/** 그대로를 뺀 네 계절 중 하나를 고른다 (rand는 테스트용) */
export function randomSeason(rand: () => number = Math.random): Exclude<PaintingSeason, 'keep'> {
  const four = ['spring', 'summer', 'autumn', 'winter'] as const;
  return four[Math.min(3, Math.floor(rand() * 4))];
}

const SEASON_LINE: Record<Exclude<PaintingSeason, 'keep'>, string> = {
  spring: 'Change the season to spring: soft pink cherry blossoms on the trees and fresh green grass.',
  summer: 'Change the season to summer: lush bright green trees, clear blue sky, and warm sunlight.',
  autumn: 'Change the season to autumn: orange and red maple leaves on the trees and a few fallen leaves on the ground.',
  winter: 'Change the season to winter: gentle snow on the ground and trees, soft snowy light.',
};

const STYLE_LINE: Record<PaintingStyle, string> = {
  watercolor: 'Turn this image into a soft watercolor illustration.',
  illustration: 'Turn this image into a soft, gentle hand-drawn illustration.',
};

const RATIO_LINE: Record<PaintingOrientation, string> = {
  landscape: 'Landscape postcard, 3:2 ratio.',
  portrait: 'Portrait postcard, 2:3 ratio.',
};

/**
 * 기본으로 늘 들어가는 줄: 구도 유지, 동숲 캐릭터·물건 모양 그대로, 포근한 손그림 느낌,
 * 번진 물감·연한 파스텔·종이 질감, 글자 없음. 계절을 고르면 나무·풀·땅·하늘만 바꾼다.
 */
export function buildPaintingPrompt(o: PaintingOptions): string {
  const season = o.season && o.season !== 'keep' ? o.season : null;
  return [
    STYLE_LINE[o.style],
    'Keep the exact same composition, objects, and positions.',
    'Do not change or distort any Animal Crossing character, building, furniture, flower, or object: keep their original shapes.',
    "Keep every character's face, eye shape, colors, patterns, and outfit the same.",
    ...(season
      ? [SEASON_LINE[season], 'For the season, change only the trees, grass, ground, and sky. Do not add or remove characters or objects.']
      : []),
    'Make it feel very cozy and warm, as if an artist painted it by hand.',
    'Soft bleeding paint edges, light pastel colors, visible paper texture.',
    'No text, no letters, no signature.',
    RATIO_LINE[o.orientation],
  ].join('\n');
}
