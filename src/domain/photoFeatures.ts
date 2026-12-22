import { emptyFeatures, FEATURE_KEYS, type FeatureKey } from '../data/samples';

/**
 * 사진에서 특징 읽기. 앱에는 사진을 읽는 AI가 없으므로,
 * 부탁글을 사진과 함께 AI 채팅에 붙이고 받은 답을 다시 앱에 붙여 넣는다.
 */

const UNKNOWN = '안 보임';

export const FEATURE_REQUEST_TEXT = [
  '첨부한 사진은 「모여봐요 동물의 숲」 플레이어 캐릭터야. 사진을 보고 아래 7가지 특징을 한국어로 적어 줘.',
  '',
  '지킬 것',
  `- 사진에 보이는 것만 적어. 가려졌거나 확실하지 않으면 지어내지 말고 "${UNKNOWN}"이라고 적어.`,
  '- 색, 모양, 무늬, 위치를 구체적으로 적어. 예쁘게 꾸며 쓰지 마.',
  '- 안경이나 액세서리를 하지 않은 것이 분명하면 "없음"이라고 적어.',
  '- 모자, 가방, 손에 든 물건은 액세서리에, 옷과 양말과 신발은 의상에 적어.',
  '- 주변 배경이나 다른 캐릭터는 적지 마.',
  '- 다른 말은 붙이지 말고, 아래 형식 그대로 한 항목을 한 줄로 답해.',
  '',
  ...FEATURE_KEYS.map((k) => `${k.ko}:`),
].join('\n');

export type ParsedFeatures = {
  features: Record<FeatureKey, string>;
  /** 값이 채워진 칸 수 */
  filled: number;
  /** 답에 없거나 "안 보임"이라 비워 둔 칸 이름 */
  missing: string[];
};

const LABELS = FEATURE_KEYS.map((k) => ({ id: k.id, re: new RegExp(`^${k.ko.replace(/ /g, '\\s*')}\\s*[:：|]\\s*(.*)$`) }));

/** AI 답에서 "칸 이름: 값" 줄만 골라 읽는다. 목록 기호, 굵은 글씨 표시, 표 형식도 허용한다. */
export function parseFeatures(answer: string): ParsedFeatures {
  const features = emptyFeatures();
  for (const raw of answer.split(/\r?\n/)) {
    const line = raw
      .replace(/[*`_]/g, '')
      .replace(/^[\s|•·#>-]*(?:\d+[.)]\s*)?/, '')
      .replace(/[\s|]+$/, '');
    for (const { id, re } of LABELS) {
      const value = re.exec(line)?.[1].trim();
      if (value && !/^안\s*보임[.。]?$/.test(value)) features[id] = value;
    }
  }
  const missing = FEATURE_KEYS.filter((k) => features[k.id] === '').map((k) => k.ko);
  return { features, filled: FEATURE_KEYS.length - missing.length, missing };
}
