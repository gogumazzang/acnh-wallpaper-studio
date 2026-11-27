// 주민 데이터 생성 스크립트
// 사용법: node scripts/build-villagers.mjs <Villagers.json 경로>
// 원본: https://github.com/Norviah/animal-crossing (json/data/Villagers.json, MIT License)
// 이미지 주소는 가져오지 않는다. 앱의 이미지 자리는 플레이스홀더로 유지한다.
import { readFileSync, writeFileSync } from 'node:fs';

const src = process.argv[2];
if (!src) {
  console.error('Villagers.json 경로를 넣어 주세요.');
  process.exit(1);
}
const raw = JSON.parse(readFileSync(src, 'utf8'));

const rows = raw
  .map((v) => ({
    id: v.filename,
    nameEn: v.name,
    nameKo: v.translations?.kRko ?? '',
    species: v.species,
    personality: v.personality,
    gender: v.gender,
  }))
  .sort((a, b) => a.nameKo.localeCompare(b.nameKo, 'ko'));

const problems = rows.filter((r) => !r.id || !r.nameEn || !r.nameKo || !r.species || !r.personality);
if (problems.length) {
  console.error('빠진 값이 있는 주민:', problems.map((p) => p.nameEn || p.id));
  process.exit(1);
}
if (new Set(rows.map((r) => r.id)).size !== rows.length) {
  console.error('id가 겹치는 주민이 있어요.');
  process.exit(1);
}

const out = `// 자동 생성 파일: 직접 고치지 말고 scripts/build-villagers.mjs로 다시 만드세요.
// 원본: Norviah/animal-crossing (json/data/Villagers.json), MIT License, Copyright (c) 2020 Norviah
// 주민 캐릭터와 이름의 권리는 Nintendo에 있습니다.
import type { VillagerRecord } from './villagers';

export const VILLAGER_RECORDS: VillagerRecord[] = ${JSON.stringify(rows, null, 0).replace(/\},\{/g, '},\n  {')};
`;
writeFileSync(new URL('../src/data/villagers.generated.ts', import.meta.url), out);
console.log(`주민 ${rows.length}명을 저장했어요.`);
