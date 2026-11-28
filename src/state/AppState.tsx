import { createContext, useContext, useMemo, useReducer, type Dispatch, type ReactNode } from 'react';
import { emptyFeatures, type Avatar, type FeatureKey } from '../data/samples';
import { draftReducer, initialDraft, type DraftAction, type SceneDraft } from '../domain/sceneDraft';

/**
 * 앱 상태. 이번 단계(3단계)는 저장소 연결 없이 메모리에만 보관한다.
 * 새로고침하면 처음 상태로 돌아간다.
 */
export type AppState = {
  draft: SceneDraft;
  avatars: Avatar[];
  defaultAvatarId: string | null;
  favorites: string[];
};

export type AppAction =
  | { type: 'draft'; action: DraftAction }
  | { type: 'addAvatar'; avatar: Avatar }
  | { type: 'updateFeature'; avatarId: string; key: FeatureKey; value: string }
  | { type: 'setAvatarPhoto'; avatarId: string; photoUrl: string }
  | { type: 'setDefaultAvatar'; avatarId: string }
  | { type: 'toggleFavorite'; villagerId: string };

export function initialAppState(): AppState {
  // 예시 주민대표는 넣지 않는다. 사진을 올리거나 특징을 입력할 때 처음 만들어진다.
  return { draft: initialDraft(), avatars: [], defaultAvatarId: null, favorites: [] };
}

/** 사용자가 처음 주민대표를 만들 때 쓰는 빈 주민대표 */
export function newAvatar(photoUrl?: string): Avatar {
  return { id: `avatar-${Date.now()}`, name: '나의 대표', status: 'draft', photoUrl, features: emptyFeatures(), isExample: false };
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'draft':
      return { ...state, draft: draftReducer(state.draft, action.action) };
    case 'addAvatar':
      return {
        ...state,
        avatars: [...state.avatars, action.avatar],
        defaultAvatarId: state.defaultAvatarId ?? action.avatar.id,
      };
    case 'updateFeature':
      return {
        ...state,
        avatars: state.avatars.map((a) =>
          a.id === action.avatarId ? { ...a, features: { ...a.features, [action.key]: action.value } } : a,
        ),
      };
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

const Ctx = createContext<{ state: AppState; dispatch: Dispatch<AppAction> } | null>(null);

export function AppStateProvider({ children, initial }: { children: ReactNode; initial?: AppState }) {
  const [state, dispatch] = useReducer(appReducer, initial ?? initialAppState());
  const value = useMemo(() => ({ state, dispatch }), [state]);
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
  return state.avatars.find((a) => a.id === state.defaultAvatarId);
}
