import {
  ACTIONS,
  MAX_VILLAGERS,
  SCENE_CATEGORIES,
  findCategory,
  type CompositionId,
  type ModeId,
  type PositionId,
  type RatioId,
  type SceneCategoryId,
  type SizeId,
  type VillagerModeId,
} from './options';

export const CUSTOM = 'custom';

/** 사용자가 만들기 흐름에서 고른 값 전체. 프롬프트는 오직 이 값으로만 조립한다. */
export type SceneDraft = {
  mode: ModeId;
  villagerMode: VillagerModeId;
  villagerIds: string[];
  scene: Record<SceneCategoryId, string[]>;
  custom: Partial<Record<SceneCategoryId, string>>;
  actionId: string | null;
  actionCustom: string;
  size: SizeId;
  position: PositionId;
  composition: CompositionId;
  ratio: RatioId;
  /** 랜덤으로 채워진 카테고리 (요약 카드에 "랜덤으로 고름" 표시) */
  randomized: SceneCategoryId[];
};

export function emptyScene(): Record<SceneCategoryId, string[]> {
  return { place: [], time: [], weather: [], mood: [], camera: [], props: [] };
}

export function initialDraft(): SceneDraft {
  return {
    mode: 'game',
    villagerMode: 'multiple',
    villagerIds: [],
    scene: emptyScene(),
    custom: {},
    actionId: null,
    actionCustom: '',
    size: 'medium',
    position: 'lower',
    composition: 'balanced',
    ratio: 'mobile',
    randomized: [],
  };
}

export type DraftAction =
  | { type: 'setMode'; mode: ModeId }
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
  | { type: 'reset' };

/** 모드별 주민 최대 인원 */
export function villagerLimit(mode: VillagerModeId): number {
  if (mode === 'avatarOnly') return 0;
  if (mode === 'favorite') return 1;
  return MAX_VILLAGERS;
}

export function draftReducer(state: SceneDraft, action: DraftAction): SceneDraft {
  switch (action.type) {
    case 'setMode':
      return { ...state, mode: action.mode };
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
      return { ...state, villagerIds: action.ids.slice(0, villagerLimit(state.villagerMode) || action.ids.length) };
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
        randomized: state.randomized.filter((c) => c !== action.category),
      };
    }
    case 'setCustom':
      return { ...state, custom: { ...state.custom, [action.category]: action.text } };
    case 'applyRandomScene':
      return {
        ...state,
        scene: action.scene,
        randomized: SCENE_CATEGORIES.map((c) => c.id),
      };
    case 'setAction':
      return { ...state, actionId: state.actionId === action.id ? null : action.id };
    case 'setActionCustom':
      return { ...state, actionCustom: action.text };
    case 'setSize':
      return { ...state, size: action.size };
    case 'setPosition':
      return { ...state, position: action.position };
    case 'setComposition':
      return { ...state, composition: action.composition };
    case 'setRatio':
      return { ...state, ratio: action.ratio };
    case 'reset':
      return initialDraft();
  }
}

/** 선택된 장면 값 중 실제로 쓸 수 있는 것 (직접 입력은 글이 있어야 유효) */
export function effectiveSceneItems(draft: SceneDraft, category: SceneCategoryId): string[] {
  return draft.scene[category].filter((id) => id !== CUSTOM || (draft.custom[category] ?? '').trim() !== '');
}

export function actionLabel(draft: SceneDraft): string | undefined {
  if (!draft.actionId) return undefined;
  if (draft.actionId === CUSTOM) return draft.actionCustom.trim() || undefined;
  return ACTIONS.find((a) => a.id === draft.actionId)?.ko;
}
