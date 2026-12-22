# Wallpaper Studio (acnh-wallpaper-studio)

동숲엔진

동숲 스타일 월페이퍼의 장면을 고르고, 선택한 값으로 이미지 생성 프롬프트를 완성하는 개인용 모바일 웹앱입니다.

## 현재 상태 (4단계: 실제 주민 데이터 연결)

- 이미지 생성 API는 **연결되어 있지 않습니다.** 앱은 생성된 이미지를 보여 주지 않으며, 이미지 자리는 모두 플레이스홀더입니다.
- 주민 413명의 이름·종족·성격 데이터가 들어 있습니다. 출처는 [Norviah/animal-crossing](https://github.com/Norviah/animal-crossing) (MIT)이며 자세한 내용은 `THIRD_PARTY_NOTICES.md`에 있습니다.
- 주민 아이콘은 개인용 화면 표시만 합니다. 저장소에 넣지 않고 acnhcdn.com에서 화면에 바로 불러옵니다(이용 허락 미확인, 공개 배포 전 재확인 필요).
- Nintendo 원본 자산(스크린샷, 공식 아트, 아이콘, 로고, 폰트)은 저장소와 앱 빌드에 포함하지 않습니다.

## 실행

```bash
npm install
npm run dev        # 개발 서버
npm test           # 단위·상호작용 테스트
npm run build      # 타입 검사 + 배포용 빌드
```

주민 데이터 다시 만들기: 원본 `Villagers.json`을 내려받은 뒤 `node scripts/build-villagers.mjs <파일 경로>`

## 구조

```
src/
  styles/   tokens.css (디자인 시스템 v0.1 토큰), base.css
  ui/       디자인 시스템 컴포넌트 7종 + 하단 탭
  screens/  화면 (홈, 주민대표, 주민 선택, 장면, 구도, 프롬프트, 수채화 엽서, 웹툰, 보관함)
  domain/   옵션 목록, 선택 상태, 조합 규칙, 프롬프트 조립
  data/     주민 데이터(자동 생성), 주민대표 예시
  state/    앱 상태 (메모리, 주민대표 특징만 브라우저에 저장)
tests/
```

## 관련 문서

- 기획서, 디자인 시스템, 개발 기록은 Google Drive에서 관리합니다.
- API Key 등 민감 정보는 이 저장소에 커밋하지 않습니다 (`.gitignore`의 `.env*` 참고).
