import { SCENE_CATEGORIES, findSeason, type SceneCategoryId, type SeasonId } from './options';
import { CUSTOM } from './sceneDraft';

type Scene = Record<SceneCategoryId, string[]>;

/** season = 고른 계절. 특별한 날이면 그날이 들어 있는 계절 */
type Rule = { test: (s: Scene, season: SeasonId | null) => boolean; message: string };

const has = (s: Scene, cat: SceneCategoryId, id: string) => s[cat].includes(id);
const oneOf = (s: Scene, cat: SceneCategoryId, ids: string[]) => s[cat].some((i) => ids.includes(i));

const NIGHTISH = ['night', 'evening'];
const SEA_PLACES = ['beach', 'sea', 'cliff', 'pier', 'island'];

/** 어울리지 않는 조합 규칙. test가 true면 충돌. */
const RULES: Rule[] = [
  {
    test: (s, season) => has(s, 'weather', 'snow') && season !== null && season !== 'winter',
    message: '눈 내리는 날씨는 겨울과 어울려요.',
  },
  {
    test: (s, season) => has(s, 'mood', 'summer') && season !== null && season !== 'summer',
    message: '여름휴가 분위기는 여름과 어울려요.',
  },
  {
    test: (s) => has(s, 'weather', 'stars') && s.time.length > 0 && !oneOf(s, 'time', NIGHTISH),
    message: '별밤은 밤이나 저녁과 어울려요.',
  },
  {
    test: (s) => has(s, 'weather', 'snow') && has(s, 'mood', 'summer'),
    message: '눈과 여름휴가는 함께 쓰기 어려워요.',
  },
  {
    test: (s) => has(s, 'camera', 'seaview') && s.place.length > 0 && !oneOf(s, 'place', [...SEA_PLACES, CUSTOM]),
    message: '바다 중심 카메라는 바다가 보이는 장소와 어울려요.',
  },
  {
    test: (s) => (has(s, 'props', 'moon') || has(s, 'props', 'starprops')) && s.time.length > 0 && !oneOf(s, 'time', [...NIGHTISH, 'dawn']),
    message: '달과 별 소품은 새벽, 저녁, 밤과 어울려요.',
  },
  {
    test: (s) => has(s, 'weather', 'rain') && has(s, 'props', 'campfire'),
    message: '비 오는 날의 모닥불은 어색할 수 있어요.',
  },
];

export function getConflicts(scene: Scene, season: SeasonId | null = null): string[] {
  const base = findSeason(season)?.base ?? null;
  return RULES.filter((r) => r.test(scene, base)).map((r) => r.message);
}

/** 0 이상 1 미만의 난수를 주는 함수 (테스트에서 고정 가능) */
export type Rng = () => number;

function pick<T>(arr: readonly T[], rng: Rng): T {
  return arr[Math.floor(rng() * arr.length)];
}

/** 어울리는 조합으로 장면을 랜덤 생성한다. 직접 입력 항목은 고르지 않고, 고른 계절은 바꾸지 않는다. */
export function randomScene(rng: Rng = Math.random, season: SeasonId | null = null): Scene {
  for (let attempt = 0; attempt < 100; attempt++) {
    const scene = {} as Scene;
    for (const cat of SCENE_CATEGORIES) {
      if (cat.multi) {
        const count = 1 + Math.floor(rng() * 2); // 소품 1~2개
        const chosen = new Set<string>();
        // 같은 값이 반복돼도 멈추지 않도록 시도 횟수를 제한한다.
        for (let tries = 0; chosen.size < count && tries < 20; tries++) chosen.add(pick(cat.items, rng).id);
        scene[cat.id] = [...chosen];
      } else {
        scene[cat.id] = [pick(cat.items, rng).id];
      }
    }
    if (getConflicts(scene, season).length === 0) return scene;
  }
  // 이론상 도달하지 않지만, 안전한 기본 조합을 돌려준다.
  return { place: ['beach'], time: ['sunset'], weather: ['clear'], mood: ['peaceful'], camera: ['horizon'], props: ['shells'] };
}
