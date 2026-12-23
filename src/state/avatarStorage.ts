import { NOAHS, findNoah } from '../data/noah';
import { emptyFeatures, FEATURE_KEYS, type Avatar } from '../data/samples';

/** 주민대표 특징을 이 브라우저에만 보관한다. 사진은 보관하지 않는다. */
export const AVATAR_STORAGE_KEY = 'acnh-wallpaper-studio:avatars:v1';

/** 여러 명 중 지금 쓰는 주민대표 */
export const DEFAULT_AVATAR_KEY = 'acnh-wallpaper-studio:default-avatar:v1';

const hasFeature = (a: Avatar) => FEATURE_KEYS.some((k) => a.features[k.id].trim() !== '');

/** 저장된 주민대표를 읽는다. 없거나 깨졌으면 빈 목록 */
export function loadAvatars(): Avatar[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(AVATAR_STORAGE_KEY) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return saved.flatMap((item): Avatar[] => {
      if (typeof item?.id !== 'string' || typeof item?.name !== 'string') return [];
      const features = emptyFeatures();
      for (const { id } of FEATURE_KEYS) {
        const value: unknown = item.features?.[id];
        if (typeof value === 'string') features[id] = value;
      }
      return [{ id: item.id, name: item.name, status: 'draft', features, isExample: false }];
    });
  } catch {
    return [];
  }
}

/** 마지막으로 고른 주민대표. 없으면 저장한 첫 번째, 그것도 없으면 기본 주민대표 */
export function loadDefaultAvatarId(avatars: Avatar[]): string {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(DEFAULT_AVATAR_KEY);
  } catch {
    // 저장소를 읽을 수 없으면 첫 번째를 쓴다
  }
  return ([...NOAHS, ...avatars].find((a) => a.id === saved) ?? avatars[0] ?? NOAHS[0]).id;
}

/** 특징이 적힌 주민대표와 지금 고른 사람을 저장한다. 저장할 수 없는 환경이면 false */
export function saveAvatars(avatars: Avatar[], defaultAvatarId: string | null): boolean {
  try {
    const kept = avatars.filter(hasFeature).map(({ id, name, features }) => ({ id, name, features }));
    if (kept.length) localStorage.setItem(AVATAR_STORAGE_KEY, JSON.stringify(kept));
    else localStorage.removeItem(AVATAR_STORAGE_KEY);
    if (defaultAvatarId && (findNoah(defaultAvatarId) || kept.some((a) => a.id === defaultAvatarId))) localStorage.setItem(DEFAULT_AVATAR_KEY, defaultAvatarId);
    else localStorage.removeItem(DEFAULT_AVATAR_KEY);
    return true;
  } catch {
    return false;
  }
}
