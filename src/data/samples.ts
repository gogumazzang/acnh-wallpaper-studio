/** 주민대표 특징 항목과 예시 주민대표. 주민 데이터는 villagers.ts에 있다. */

export const FEATURE_KEYS = [
  { id: 'faceShape', ko: '얼굴형', en: 'face shape' },
  { id: 'eyes', ko: '눈 모양', en: 'eyes' },
  { id: 'skin', ko: '피부색', en: 'skin tone' },
  { id: 'hair', ko: '헤어', en: 'hair' },
  { id: 'glasses', ko: '안경', en: 'glasses' },
  { id: 'accessories', ko: '액세서리', en: 'accessories' },
  { id: 'outfit', ko: '의상', en: 'outfit' },
] as const;
export type FeatureKey = (typeof FEATURE_KEYS)[number]['id'];

export type Avatar = {
  id: string;
  name: string;
  /** 기본 주민대표를 프롬프트에서 부르는 영어 이름. 참고 이미지를 고를 때 쓴다 */
  refName?: string;
  /** draft = 초안(변환 전), approved = 승인됨 (변환 기능은 API 연결 후) */
  status: 'draft' | 'approved';
  /** 사용자가 고른 원본 사진의 임시 미리보기 주소 (메모리에만 보관하고 저장하지 않음) */
  photoUrl?: string;
  features: Record<FeatureKey, string>;
  isExample: boolean;
};

export function emptyFeatures(): Record<FeatureKey, string> {
  return { faceShape: '', eyes: '', skin: '', hair: '', glasses: '', accessories: '', outfit: '' };
}

export const EXAMPLE_AVATAR: Avatar = {
  id: 'example',
  name: '나의 대표 (예시)',
  status: 'draft',
  features: {
    faceShape: '둥근 계란형',
    eyes: '살짝 처진 눈',
    skin: '밝은 웜톤',
    hair: '어깨 길이 · 갈색',
    glasses: '둥근 테',
    accessories: '',
    outfit: '',
  },
  isExample: true,
};
