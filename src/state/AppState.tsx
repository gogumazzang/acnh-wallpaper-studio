import { createContext, useContext, useEffect, useMemo, useReducer, useState, type Dispatch, type ReactNode } from 'react';
import { findNoah } from '../data/noah';
import { emptyFeatures, type Avatar, type FeatureKey } from '../data/samples';
import { draftReducer, initialDraft, type DraftAction, type SceneDraft } from '../domain/sceneDraft';
import { loadAvatars, loadDefaultAvatarId, saveAvatars } from './avatarStorage';

/**
 * 앱 상태. 주민대표 특징만 이 브라우저에 저장하고(avatarStorage), 나머지는 메모리에만 보관한다.
 * 새로고침하면 주민대표 특징을 뺀 나머지는 처음 상태로 돌아간다.
 */
export type AppState = {
  draft: SceneDraft;
  /** 사용자가 만든 주민대표. 기본 주민대표(NOAHS)는 들어 있지 않다 */
  avatars: Avatar[];
  /** 기본 주민대표나 avatars의 id. null = 다른 사람을 골랐지만 아직 만들지 않음 */
  defaultAvatarId: string | null;
  favorites: string[];
};

export type AppAction =
  | { type: 'draft'; action: DraftAction }
  | { type: 'addAvatar'; avatar: Avatar }
  | { type: 'renameAvatar'; avatarId: string; name: string }
  | { type: 'updateFeature'; avatarId: string; key: FeatureKey; value: string }
  | { type: 'setFeatures'; avatarId: string; features: Record<FeatureKey, string> }
  | { type: 'removeAvatar'; avatarId: string }
  | { type: 'setAvatarPhoto'; avatarId: string; photoUrl: string }
  | { type: 'setDefaultAvatar'; avatarId: string | null }
  | { type: 'toggleFavorite'; villagerId: string };

export function initialAppState(): AppState {
  // 예시 주민대표는 넣지 않는다. 사진을 올리거나 특징을 입력할 때 처음 만들어진다.
  const avatars = loadAvatars();
  return { draft: initialDraft(), avatars, defaultAvatarId: loadDefaultAvatarId(avatars), favorites: [] };
}

/** 새로 만들 때 쓰는 빈 주민대표 */
export function newAvatar(photoUrl?: string, name = '나의 대표'): Avatar {
  return { id: `avatar-${Date.now()}`, name, status: 'draft', photoUrl, features: emptyFeatures(), isExample: false };
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'draft':
      return { ...state, draft: draftReducer(state.draft, action.action) };
    case 'addAvatar':
      return {
        ...state,
        avatars: [...state.avatars, action.avatar],
        // 방금 만든 주민대표를 바로 다듬을 수 있게 고른다
        defaultAvatarId: action.avatar.id,
      };
    case 'renameAvatar':
      return { ...state, avatars: state.avatars.map((a) => (a.id === action.avatarId ? { ...a, name: action.name } : a)) };
    case 'updateFeature':
      return {
        ...state,
        avatars: state.avatars.map((a) =>
          a.id === action.avatarId ? { ...a, features: { ...a.features, [action.key]: action.value } } : a,
        ),
      };
    case 'setFeatures':
      return {
        ...state,
        avatars: state.avatars.map((a) => (a.id === action.avatarId ? { ...a, features: action.features } : a)),
      };
    case 'removeAvatar': {
      const avatars = state.avatars.filter((a) => a.id !== action.avatarId);
      const defaultAvatarId = state.defaultAvatarId === action.avatarId ? (avatars[0]?.id ?? null) : state.defaultAvatarId;
      return { ...state, avatars, defaultAvatarId };
    }
    case 'setAvatarPhoto':
      return {
        ...state,
        avatars: state.avatars.map((a) => (a.id === action.avatarId ? { ...a, photoUrl: action.photoUrl } : a)),
      };
    case 'setDefaultAvatar':
      return { ...state, defaultAvatarId: action.avatarId };
    case 'toggleFavorite':
      return {
        ...state,
        favorites: state.favorites.includes(action.villagerId)
          ? state.favorites.filter((f) => f !== action.villagerId)
          : [...state.favorites, action.villagerId],
      };
  }
}

const Ctx = createContext<{ state: AppState; dispatch: Dispatch<AppAction>; avatarsSaved: boolean } | null>(null);

export function AppStateProvider({ children, initial }: { children: ReactNode; initial?: AppState }) {
  const [state, dispatch] = useReducer(appReducer, initial, (given) => given ?? initialAppState());
  const [avatarsSaved, setAvatarsSaved] = useState(true);
  useEffect(() => setAvatarsSaved(saveAvatars(state.avatars, state.defaultAvatarId)), [state.avatars, state.defaultAvatarId]);
  const value = useMemo(() => ({ state, dispatch, avatarsSaved }), [state, avatarsSaved]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAppState must be used inside AppStateProvider');
  return v;
}

/** 만들기 흐름용 편의 훅 */
export function useDraft() {
  const { state, dispatch } = useAppState();
  return { draft: state.draft, update: (action: DraftAction) => dispatch({ type: 'draft', action }) };
}

export function useDefaultAvatar(): Avatar | undefined {
  const { state } = useAppState();
  return findNoah(state.defaultAvatarId) ?? state.avatars.find((a) => a.id === state.defaultAvatarId);
}
