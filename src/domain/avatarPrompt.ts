import { FEATURE_KEYS, type Avatar } from '../data/samples';
import { STYLE_TEXT } from './buildPrompt';

/** 주민대표 사진과 적은 특징으로, 배경 없는 캐릭터 한 명 그림을 만드는 프롬프트 */
export function buildAvatarPrompt(avatar: Avatar): string {
  const features = FEATURE_KEYS.filter((k) => avatar.features[k.id].trim() !== '').map(
    (k) => `- ${k.en}: ${avatar.features[k.id].trim()}`,
  );
  return [
    'Recreate the player character in the attached photo as one clean character image.',
    '',
    `Style: ${STYLE_TEXT}`,
    '',
    'Keep these features exactly (written in Korean):',
    ...features,
    '',
    'The attached photo is the main reference: match its face, eyes, hairstyle, body proportions, colors, patterns, clothes and accessories. Do not beautify, enlarge the eyes, or add or remove any feature.',
    'Pose: standing, facing forward, the whole body visible from head to shoes, centered with a little space around.',
    'Background: plain light cream. Only this one character: no scenery, no other characters, no text, no logos.',
    '',
    'Output: square image (1:1).',
  ].join('\n');
}
