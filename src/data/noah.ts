import { emptyFeatures, type Avatar } from './samples';

/**
 * 기본 주민대표 두 명 (2026-12-23 사용자 요청: 여자 노아 / 남자 노아 / 다른 사람).
 * 공개 저장소라 생김새와 사진은 여기에 적지 않는다. 프롬프트에는 이름만 들어가고,
 * 그림은 만드는 채팅에서 참고 이미지로 맞춘다.
 */
export const NOAHS: Avatar[] = [
  { id: 'noah-girl', name: '여자 노아', refName: 'Noah (the girl version)', status: 'draft', features: emptyFeatures(), isExample: false },
  { id: 'noah-boy', name: '남자 노아', refName: 'Noah (the boy version)', status: 'draft', features: emptyFeatures(), isExample: false },
];

export const findNoah = (id: string | null) => NOAHS.find((n) => n.id === id);
