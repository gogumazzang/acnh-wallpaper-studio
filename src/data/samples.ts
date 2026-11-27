/**
 * 예시 데이터. 실제 주민 데이터·이미지는 출처와 라이선스 확인(4단계) 전까지 넣지 않는다.
 * 이름도 "주민 A~F"로만 표기한다.
 */
export type Villager = {
  id: string;
  nameKo: string;
  nameEn: string;
  /** 데이터 연결 전이라 비어 있음 */
  species: string;
  personality: string;
  /**
   * 이미지 상태. 'none' = 데이터 연결 전 이미지 자리, 'failed' = 로딩 실패 상태 예시.
   * 실제 이미지 URL은 아직 없다.
   */
  imageState: 'none' | 'failed';
};

export const SAMPLE_VILLAGERS: Villager[] = [
  { id: 'a', nameKo: '주민 A', nameEn: 'Villager A', species: '', personality: '', imageState: 'none' },
  { id: 'b', nameKo: '주민 B', nameEn: 'Villager B', species: '', personality: '', imageState: 'none' },
  { id: 'c', nameKo: '주민 C', nameEn: 'Villager C', species: '', personality: '', imageState: 'none' },
  { id: 'd', nameKo: '주민 D', nameEn: 'Villager D', species: '', personality: '', imageState: 'failed' },
  { id: 'e', nameKo: '주민 E', nameEn: 'Villager E', species: '', personality: '', imageState: 'none' },
  { id: 'f', nameKo: '주민 F', nameEn: 'Villager F', species: '', personality: '', imageState: 'none' },
];

/**
 * 주민 목록을 불러온다. 지금은 예시 데이터를 돌려주지만,
 * 4단계에서 실제 로컬 데이터로 바꿀 자리라 비동기로 둔다.
 */
export function loadVillagers(): Promise<Villager[]> {
  return Promise.resolve(SAMPLE_VILLAGERS);
}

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
  /** draft = 초안(변환 전), approved = 승인됨 (변환 기능은 API 연결 후) */
  status: 'draft' | 'approved';
  /** 사용자가 고른 원본 사진의 임시 미리보기 주소 (이번 단계는 메모리에만 보관) */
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
