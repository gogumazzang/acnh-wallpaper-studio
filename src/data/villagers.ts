import { VILLAGER_RECORDS } from './villagers.generated';

/** 원본 데이터 한 줄. species·personality는 원본의 영어 값 그대로. */
export type VillagerRecord = {
  id: string;
  nameEn: string;
  nameKo: string;
  species: string;
  personality: string;
  gender: string;
};

export type Villager = VillagerRecord;

/** 출처·라이선스 (화면과 THIRD_PARTY_NOTICES.md에 같은 내용 표시) */
export const VILLAGER_DATA_SOURCE = {
  name: 'Norviah/animal-crossing',
  url: 'https://github.com/Norviah/animal-crossing',
  license: 'MIT License, Copyright (c) 2020 Norviah',
  rights: '주민 캐릭터와 이름의 권리는 Nintendo에 있어요.',
  koLabelsNote: '종족·성격의 한국어 표기는 앱에서 붙인 것으로 게임 공식 표기와 다를 수 있어요.',
};

/**
 * 주민 아이콘 이미지 (라이선스 B: Nintendo 이미지, 이용 허락 미확인 → 개인용 화면 표시만).
 * 저장소·앱에 이미지를 넣지 않고, 화면에서 외부 주소로 바로 불러온다.
 */
/**
 * 공개 사이트(GitHub Pages) 빌드에서는 VITE_VILLAGER_ICONS=off로 아이콘을 끈다.
 * 개인용 조건(라이선스 B)을 공개 주소에서 지킬 수 없기 때문이다.
 */
export const SHOW_VILLAGER_ICONS = import.meta.env.VITE_VILLAGER_ICONS !== 'off';

export const VILLAGER_IMAGE_SOURCE = {
  host: 'acnhcdn.com',
  note: SHOW_VILLAGER_ICONS
    ? '주민 이미지는 개인용 화면 표시만 해요. 앱에 저장하지 않고 acnhcdn.com에서 바로 불러와요. 이미지 권리는 Nintendo에 있어요.'
    : '공개 사이트에서는 주민 이미지를 불러오지 않고 이름만 보여 줘요.',
};

export const villagerIconUrl = (id: string) => `https://acnhcdn.com/latest/NpcIcon/${encodeURIComponent(id)}.png`;

/** 종족 한국어 표기 (앱에서 붙인 표기) */
export const SPECIES_KO: Record<string, string> = {
  Alligator: '악어', Anteater: '개미핥기', Bear: '곰', 'Bear cub': '아기곰', Bird: '새', Bull: '황소', Cat: '고양이',
  Chicken: '닭', Cow: '소', Deer: '사슴', Dog: '개', Duck: '오리', Eagle: '독수리', Elephant: '코끼리', Frog: '개구리',
  Goat: '염소', Gorilla: '고릴라', Hamster: '햄스터', Hippo: '하마', Horse: '말', Kangaroo: '캥거루', Koala: '코알라',
  Lion: '사자', Monkey: '원숭이', Mouse: '쥐', Octopus: '문어', Ostrich: '타조', Penguin: '펭귄', Pig: '돼지',
  Rabbit: '토끼', Rhinoceros: '코뿔소', Sheep: '양', Squirrel: '다람쥐', Tiger: '호랑이', Wolf: '늑대',
};

/** 성격 한국어 표기 (앱에서 붙인 표기) */
export const PERSONALITY_KO: Record<string, string> = {
  Lazy: '먹보', Jock: '운동광', Cranky: '무뚝뚝', Smug: '느끼함', Normal: '친절함', Peppy: '아이돌', Snooty: '성숙함',
  'Big Sister': '단순활발',
};

export const speciesKo = (s: string) => SPECIES_KO[s] ?? s;
export const personalityKo = (p: string) => PERSONALITY_KO[p] ?? p;

export const VILLAGERS: Villager[] = VILLAGER_RECORDS;

const BY_ID = new Map(VILLAGERS.map((v) => [v.id, v]));
export const findVillager = (id: string) => BY_ID.get(id);

/** 종족·성격 필터 목록 (한국어 가나다순) */
export const SPECIES_OPTIONS = [...new Set(VILLAGERS.map((v) => v.species))].sort((a, b) =>
  speciesKo(a).localeCompare(speciesKo(b), 'ko'),
);
export const PERSONALITY_OPTIONS = [...new Set(VILLAGERS.map((v) => v.personality))].sort((a, b) =>
  personalityKo(a).localeCompare(personalityKo(b), 'ko'),
);

/** 주민 목록을 불러온다. 지금은 앱에 들어 있는 데이터를 돌려주지만, 화면은 로딩·오류 상태를 처리할 수 있게 비동기로 둔다. */
export function loadVillagers(): Promise<Villager[]> {
  return Promise.resolve(VILLAGERS);
}
