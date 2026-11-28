# 제3자 자료 고지 (Third-party notices)

## 주민 데이터

- 파일: `src/data/villagers.generated.ts` (`scripts/build-villagers.mjs`로 생성)
- 원본: Norviah/animal-crossing, `json/data/Villagers.json` (https://github.com/Norviah/animal-crossing)
- 가져온 항목: 파일명 id, 영어 이름, 한국어 이름(원본의 kRko 번역 값), 종족, 성격, 성별
- 가져오지 않은 항목: 이미지 주소를 포함한 그 밖의 모든 항목.
- 종족·성격의 한국어 표기(`src/data/villagers.ts`)는 이 앱에서 붙인 것으로 게임 공식 표기와 다를 수 있습니다.
- 주민 캐릭터와 이름의 권리는 Nintendo에 있습니다. 이 앱은 개인용이며 Nintendo와 관련이 없습니다. 공개 배포 전에는 이름 사용 범위를 다시 확인해야 합니다.

## 주민 이미지 (라이선스 분류 B: 개인용 화면 표시만)

- 주민 선택 화면의 아이콘은 `https://acnhcdn.com/latest/NpcIcon/<id>.png`에서 화면에 바로 불러옵니다.
- 이미지는 Nintendo의 게임 자산이며 이용 허락은 확인되지 않았습니다. 이 저장소와 앱 빌드에는 이미지 파일이 들어 있지 않고, 앱은 이미지를 저장하거나 내려받지 않습니다.
- 불러오기에 실패하면 이름으로 표시하는 자리로 바뀝니다.
- 공개 사이트(GitHub Pages) 빌드는 `VITE_VILLAGER_ICONS=off`로 만들어서 이 이미지를 불러오지 않고 이름만 표시합니다. 아이콘은 개인용 로컬 실행에서만 보입니다.

## 주민 데이터 원본 라이선스 전문

```
MIT License

Copyright (c) 2020 Norviah

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
