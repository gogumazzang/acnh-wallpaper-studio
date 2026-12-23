import {
  ACTIONS,
  MAX_VILLAGERS,
  SCENE_CATEGORIES,
  findCategory,
  findSeason,
  castHasCharacters,
  castHasVillagers,
  type CastId,
  type ChocoBoxId,
  type CompositionId,
  type IconSideId,
  type LayoutId,
  type ModeId,
  type PositionId,
  type RatioId,
  type SceneCategoryId,
  type SeasonId,
  type SizeId,
  type VillagerModeId,
} from './options';
import { findPreset } from './presets';

export const CUSTOM = 'custom';

/** 사용자가 만들기 흐름에서 고른 값 전체. 프롬프트는 오직 이 값으로만 조립한다. */
export type SceneDraft = {
  mode: ModeId;
  /** 누가 나오는지: 함께 / 주민대표만 / 주민만 / 풍경만 */
  cast: CastId;
  villagerMode: VillagerModeId;
  villagerIds: string[];
  /** 계절. 고르지 않으면 null */
  season: SeasonId | null;
  scene: Record<SceneCategoryId, string[]>;
  custom: Partial<Record<SceneCategoryId, string>>;
  actionId: string | null;
  actionCustom: string;
  size: SizeId;
  position: PositionId;
  composition: CompositionId;
  ratio: RatioId;
  /** PC 비율에서 비워 둘 바탕화면 아이콘 자리 */
  iconSide: IconSideId;
  /** 완성 장면 (PRESETS id). 장소·시간·날씨를 직접 고르면 풀린다. 계절은 바꿔도 풀리지 않는다 */
  presetId: string | null;
  /** 그림 구성: 한 장 / 4컷 이야기 / 대사창 */
  layout: LayoutId;
  /** 4컷 이야기: 칸마다 장면 설명 (4칸) */
  panels: string[];
  /** 표정 (EXPRESSIONS id) */
  expression: string;
  /** 발렌타인 초콜릿 상자 색 (CHOCO_BOXES id) */
  chocoBox: ChocoBoxId;
  /** 대사창: 이름표, 대사 3칸, 말버릇 */
  dialogue: { name: string; lines: string[]; catchphrase: string };
  /** 랜덤으로 채워진 카테고리 (요약 카드에 "랜덤으로 고름" 표시) */
  randomized: SceneCategoryId[];
};

export function emptyScene(): Record<SceneCategoryId, string[]> {
  return { place: [], time: [], weather: [], mood: [], camera: [], props: [] };
}

export function initialDraft(): SceneDraft {
  return {
    mode: 'game',
    cast: 'both',
    villagerMode: 'multiple',
    villagerIds: [],
    season: null,
    scene: emptyScene(),
    custom: {},
    actionId: null,
    actionCustom: '',
    size: 'medium',
    position: 'lower',
    composition: 'balanced',
    ratio: 'mobile',
    iconSide: 'none',
    presetId: null,
    layout: 'single',
    panels: ['', '', '', ''],
    expression: 'default',
    chocoBox: 'red',
    dialogue: { name: '', lines: ['', '', ''], catchphrase: '' },
    randomized: [],
  };
}

export type DraftAction =
  | { type: 'setChocoBox'; id: ChocoBoxId }
  | { type: 'setMode'; mode: ModeId }
  | { type: 'setSeason'; season: SeasonId }
  | { type: 'setCast'; cast: CastId }
  | { type: 'setVillagerMode'; mode: VillagerModeId }
  | { type: 'toggleVillager'; id: string }
  | { type: 'setVillagers'; ids: string[] }
  | { type: 'toggleSceneItem'; category: SceneCategoryId; itemId: string }
  | { type: 'setCustom'; category: SceneCategoryId; text: string }
  | { type: 'applyRandomScene'; scene: Record<SceneCategoryId, string[]> }
  | { type: 'setAction'; id: string | null }
  | { type: 'setActionCustom'; text: string }
  | { type: 'setSize'; size: SizeId }
  | { type: 'setPosition'; position: PositionId }
  | { type: 'setComposition'; composition: CompositionId }
  | { type: 'setRatio'; ratio: RatioId }
  | { type: 'setIconSide'; side: IconSideId }
  | { type: 'applyPreset'; id: string }
  | { type: 'clearPreset' }
  | { type: 'setLayout'; layout: LayoutId }
  | { type: 'setPanel'; index: number; text: string }
  | { type: 'setExpression'; id: string }
  | { type: 'setDialogueName'; text: string }
  | { type: 'setDialogueLine'; index: number; text: string }
  | { type: 'setCatchphrase'; text: string }
  | { type: 'reset' };

/** 아이콘 자리를 비웠을 때 캐릭터를 놓을 자리 */
const ICON_SIDE_POSITION: Record<IconSideId, PositionId> = { none: 'lower', left: 'right', right: 'left', both: 'lower' };

function iconSideFits(side: IconSideId, position: PositionId): boolean {
  if (side === 'none') return true;
  if (side === 'both') return position === 'center' || position === 'lower';
  return position === ICON_SIDE_POSITION[side];
}

/** 모드별 주민 최대 인원 */
export function villagerLimit(mode: VillagerModeId): number {
  if (mode === 'favorite') return 1;
  return MAX_VILLAGERS;
}

/** 완성 장면의 행동은 계절에 맞춰 바꾼다 (예: 겨울에는 꽃놀이 대신 피크닉). 사용자가 직접 고른 행동은 그대로 둔다 */
function presetActionFor(state: SceneDraft, season: SeasonId | null): string | null {
  const preset = findPreset(state.presetId);
  if (!preset?.any.actionId || (state.actionId !== preset.actionId && state.actionId !== preset.any.actionId)) return state.actionId;
  const base = findSeason(season)?.base ?? null;
  return base === null || findSeason(base)!.ko === preset.season ? preset.actionId : preset.any.actionId;
}

export function draftReducer(state: SceneDraft, action: DraftAction): SceneDraft {
  switch (action.type) {
    case 'setMode':
      return { ...state, mode: action.mode };
    case 'setSeason': {
      // 같은 계절을 다시 누르면 풀린다
      const season = state.season === action.season ? null : action.season;
      return { ...state, season, actionId: presetActionFor(state, season) };
    }
    case 'setCast':
      return {
        ...state,
        cast: action.cast,
        // 주민이 안 나오면 고른 주민을, 캐릭터가 안 나오면 행동을 비운다
        villagerIds: castHasVillagers(action.cast) ? state.villagerIds : [],
        actionId: castHasCharacters(action.cast) ? state.actionId : null,
        actionCustom: castHasCharacters(action.cast) ? state.actionCustom : '',
        // 풍경만이면 4컷·대사창은 쓸 수 없다
        layout: castHasCharacters(action.cast) ? state.layout : 'single',
      };
    case 'setVillagerMode': {
      const limit = villagerLimit(action.mode);
      return { ...state, villagerMode: action.mode, villagerIds: state.villagerIds.slice(0, limit) };
    }
    case 'toggleVillager': {
      const has = state.villagerIds.includes(action.id);
      if (has) return { ...state, villagerIds: state.villagerIds.filter((v) => v !== action.id) };
      const limit = villagerLimit(state.villagerMode);
      if (limit === 1) return { ...state, villagerIds: [action.id] };
      if (state.villagerIds.length >= limit) return state; // 최대 인원 초과: 선택하지 않음
      return { ...state, villagerIds: [...state.villagerIds, action.id] };
    }
    case 'setVillagers':
      return { ...state, villagerIds: action.ids.slice(0, villagerLimit(state.villagerMode)) };
    case 'toggleSceneItem': {
      const cat = findCategory(action.category);
      const current = state.scene[action.category];
      const has = current.includes(action.itemId);
      let next: string[];
      if (cat.multi) next = has ? current.filter((i) => i !== action.itemId) : [...current, action.itemId];
      else next = has ? [] : [action.itemId];
      return {
        ...state,
        scene: { ...state.scene, [action.category]: next },
        // 장소·시간·날씨는 완성 장면과 부딪히므로 직접 고르면 완성 장면을 푼다
        presetId: ['place', 'time', 'weather'].includes(action.category) ? null : state.presetId,
        randomized: state.randomized.filter((c) => c !== action.category),
      };
    }
    case 'setCustom':
      return { ...state, custom: { ...state.custom, [action.category]: action.text } };
    case 'applyRandomScene':
      return {
        ...state,
        scene: action.scene,
        presetId: null,
        randomized: SCENE_CATEGORIES.map((c) => c.id),
      };
    case 'setAction':
      return { ...state, actionId: state.actionId === action.id ? null : action.id };
    case 'setActionCustom':
      return { ...state, actionCustom: action.text };
    case 'setSize':
      return { ...state, size: action.size };
    case 'setPosition':
      // 비워 둘 아이콘 자리에 캐릭터를 놓으면 아이콘 자리를 푼다
      return {
        ...state,
        position: action.position,
        iconSide: state.iconSide !== 'none' && !iconSideFits(state.iconSide, action.position) ? 'none' : state.iconSide,
      };
    case 'setComposition':
      return { ...state, composition: action.composition };
    case 'setRatio':
      return { ...state, ratio: action.ratio };
    case 'setIconSide':
      return {
        ...state,
        iconSide: action.side,
        position: iconSideFits(action.side, state.position) ? state.position : ICON_SIDE_POSITION[action.side],
      };
    case 'applyPreset': {
      const preset = findPreset(action.id);
      if (!preset) return state;
      return {
        ...initialDraft(),
        cast: preset.cast,
        villagerIds: preset.villagerIds,
        actionId: preset.actionId,
        presetId: preset.id,
        ratio: state.ratio,
        iconSide: castHasCharacters(preset.cast) ? 'both' : 'left',
      };
    }
    case 'clearPreset':
      return { ...state, presetId: null };
    case 'setLayout':
      return { ...state, layout: action.layout };
    case 'setPanel':
      return { ...state, panels: state.panels.map((t, i) => (i === action.index ? action.text : t)) };
    case 'setExpression':
      return { ...state, expression: action.id };
    case 'setChocoBox':
      return { ...state, chocoBox: action.id };
    case 'setDialogueName':
      return { ...state, dialogue: { ...state.dialogue, name: action.text } };
    case 'setDialogueLine':
      return { ...state, dialogue: { ...state.dialogue, lines: state.dialogue.lines.map((t, i) => (i === action.index ? action.text : t)) } };
    case 'setCatchphrase':
      return { ...state, dialogue: { ...state.dialogue, catchphrase: action.text } };
    case 'reset':
      return initialDraft();
  }
}

/** 선택된 장면 값 중 실제로 쓸 수 있는 것 (직접 입력은 글이 있어야 유효) */
export function effectiveSceneItems(draft: SceneDraft, category: SceneCategoryId): string[] {
  return draft.scene[category].filter((id) => id !== CUSTOM || (draft.custom[category] ?? '').trim() !== '');
}

export function actionLabel(draft: SceneDraft): string | undefined {
  if (!draft.actionId || !castHasCharacters(draft.cast)) return undefined;
  if (draft.actionId === CUSTOM) return draft.actionCustom.trim() || undefined;
  return ACTIONS.find((a) => a.id === draft.actionId)?.ko;
}
