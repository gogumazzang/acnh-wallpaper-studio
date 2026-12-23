import type { Avatar } from '../data/samples';
import { FEATURE_KEYS } from '../data/samples';
import type { Villager } from '../data/villagers';
import {
  ACTIONS,
  SEASON_ACTIONS,
  VALENTINE_ACTIONS,
  chocoBoxText,
  COMPOSITIONS,
  EXPRESSIONS,
  ICON_SIDES,
  LAYOUTS,
  POSITIONS,
  RATIOS,
  SCENE_CATEGORIES,
  CASTS,
  SIZES,
  castHasAvatar,
  castHasCharacters,
  castHasVillagers,
  findItem,
  findSeason,
  type SceneCategoryId,
} from './options';
import { findPose } from './poses';
import { findPreset } from './presets';
import { CUSTOM, effectiveSceneItems, type SceneDraft } from './sceneDraft';

export type PromptBlockKey = 'style' | 'characters' | 'scene' | 'composition' | 'output';

export type PromptBlock = { key: PromptBlockKey; label: string; text: string };

export type PromptBuild = {
  blocks: PromptBlock[];
  /** 복사용 전체 프롬프트 */
  fullText: string;
  /** 사용자에게 알려야 할 한계 (예: 참조 이미지 없음) */
  notes: string[];
};

export type PromptContext = {
  avatar?: Avatar;
  villagers: Villager[];
};

export const STYLE_TEXT =
  'Soft, rounded 3D game graphics in the style of Animal Crossing: New Horizons, with in-game materials, lighting, shadows, colors and camera. Not photorealistic, not anime, not watercolor, not a generic AI illustration.';

/** 장면 카테고리의 선택값을 영어 문구 목록으로 바꾼다. 직접 입력은 사용자가 쓴 그대로 넣는다. */
function sceneWords(draft: SceneDraft, category: SceneCategoryId): string[] {
  return effectiveSceneItems(draft, category).map((id) =>
    id === CUSTOM ? `"${(draft.custom[category] ?? '').trim()}"` : findItem(category, id)?.en ?? id,
  );
}

function joinList(words: string[]): string {
  if (words.length <= 1) return words.join('');
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}

function avatarText(avatar: Avatar): string {
  const filled = FEATURE_KEYS.filter((k) => avatar.features[k.id].trim() !== '').map(
    (k) => `${k.en}: "${avatar.features[k.id].trim()}"`,
  );
  const ref = avatar.refName
    ? `${avatar.refName}, exactly as in the reference image of ${avatar.refName}`
    : avatar.status === 'approved'
      ? 'exactly as in the approved player character reference image'
      : 'based on the player character reference image';
  const feats = filled.length ? ` Keep these features exactly — ${filled.join('; ')}.` : '';
  return `The player character, ${ref}.${feats} Do not beautify, enlarge the eyes, or add or remove any feature.`;
}

/** 고른 순서대로 주민을 찾는다 */
function pickVillagers(draft: SceneDraft, ctx: PromptContext): Villager[] {
  return draft.villagerIds.map((id) => ctx.villagers.find((v) => v.id === id)).filter((v): v is Villager => Boolean(v));
}

/**
 * 셀카: 위·아래 2단 휴대폰 셀카 구도 (2026-12-03 Canva 결과 MAHcqpDwtqs, 사용자 승인).
 * 위 칸 = 휴대폰을 든 손과 화면 속 셀카, 아래 칸 = 같은 순간을 멀리 앞에서 본 모습.
 * 'Taking a selfie'로 시작하는 긴 문장은 Canva 안전 필터에 한 번 걸려서, 통과한 짧은 문장 형태를 따름.
 */
function selfieText(draft: SceneDraft, holder: string, holderIsVillager: boolean, others: string[]): string {
  const ratio = RATIOS.find((r) => r.id === draft.ratio)!;
  const landscape = ratio.w > ratio.h;
  const [first, second] = landscape ? ['Left panel', 'Right panel'] : ['Top panel', 'Bottom panel'];
  const hand = holderIsVillager ? 'paw' : 'hand';
  const poss = (n: string) => (n.endsWith('s') ? `${n}'` : `${n}'s`);
  const faces = others.length ? `${poss(holder)} and ${others.map(poss).join(' and ')} smiling faces` : `${poss(holder)} smiling face`;
  const together = others.length ? ` with ${joinList(others)} beside them, all smiling` : ', smiling';
  const parts = [
    `Two-panel image ${landscape ? 'side by side' : 'stacked vertically'} with a thin white border between and around the panels.`,
    `${first}: close view of ${poss(holder)} ${hand} holding up a simple white smartphone in front of the viewer. The phone screen shows the selfie camera preview: ${faces} close up with the same scenery behind, a round white shutter button at the bottom of the screen. Generic phone, no logos or text.`,
    `${second}: the same moment seen from the front at a distance: ${holder} standing in the scene holding the phone up high with one arm to take a selfie${together}. Whole body visible, feet on the ground.`,
  ];
  if (ratio.clockZone > 0)
    parts.push(
      `Keep the top ${Math.round(ratio.clockZone * 100)}% of the whole image as empty sky for the clock; the phone in the ${first.toLowerCase()} stays smaller and lower so it does not reach the top edge.`,
    );
  return parts.join(' ');
}

/** 상장 선물 행동 (2026-12-09 사용자 요청) */
export const AWARD_ACTIONS = ['awardgive', 'awardhop'] as const;
const isAward = (id: string | null) => id !== null && (AWARD_ACTIONS as readonly string[]).includes(id);

/**
 * 상장 건네기 / 상장 받고 방방 (2026-12-09, Canva 패치 예시 A=MAHdM6UVlLc, B=MAHdM-_6nQI).
 * AI는 한글을 깨뜨리므로 상장은 글자 없는 빈 종이(크림색+남색 이중 테두리+금색 월계관 도장)로 그리고,
 * 실제 상장 그림은 나중에 그 자리에 겹쳐 붙인다. 그래서 정면으로 반듯하게, 크게 들게 한다.
 * 상장을 드는 캐릭터: 고른 첫 주민, 주민이 없으면 주민대표.
 */
/** 행동 영어 문장. 발렌타인 행동의 {BOX}는 고른 초콜릿 상자로 바꾼다 */
const actionEn = (draft: SceneDraft) => ACTIONS.find((a) => a.id === draft.actionId)?.en.replace('{BOX}', chocoBoxText(draft.chocoBox));

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

function awardText(actionId: string, holder: string, holderIsVillager: boolean, others: string[]): string {
  const hands = holderIsVillager ? 'paws' : 'hands';
  const Holder = holder.charAt(0).toUpperCase() + holder.slice(1);
  const paper =
    'The certificate is a landscape blank cream-colored paper with a double navy-blue border and a small round gold laurel seal in the lower right corner, with no text, letters or numbers on it.';
  const parts: string[] = [];
  if (actionId === 'awardgive') {
    parts.push(
      `${Holder} stands close to the viewer, smiling warmly, as if presenting an award to the person looking at the screen. ${Holder} holds out a large landscape award certificate straight toward the viewer with both ${hands}, held flat and perfectly facing forward so the whole sheet is clearly visible. The certificate is wider than ${holder.endsWith('s') ? `${holder}'` : `${holder}'s`} body, covering the chest and belly.`,
    );
  } else {
    parts.push(
      `${Holder} has just received an award and is hopping happily in the air, both feet off the ground, with an open joyful smile and eyes closed in happy ^^ arcs. ${Holder} holds a landscape award certificate up high with both ${hands}, facing forward and as flat as possible. A few small sparkles around.`,
    );
  }
  parts.push(paper);
  if (others.length) parts.push(`${cap(joinList(others))} stand${others.length > 1 ? '' : 's'} beside, smiling and clapping.`);
  return parts.join(' ');
}

/**
 * 화면별 자리 비우기 (2026-12-22).
 * - 폰: Canva는 9:16으로 그리고 폰은 9:19.5라 양옆이 잘린다 → 중요한 것은 가운데 75% 안에
 * - 잠금 화면: 아래쪽 손전등·카메라 버튼 자리도 단순하게
 * - PC: 고른 아이콘 자리를 하늘·땅·물로만 채운다. '비워 둔다'고만 쓰면 흰 여백이 생긴다
 */
function frameText(draft: SceneDraft, withChars: boolean, people: number): string[] {
  const parts: string[] = [];
  const things = withChars ? 'the characters and main objects' : 'the main objects';
  if (draft.ratio === 'mobile' || draft.ratio === 'lock')
    parts.push(`Keep ${things} inside the middle 75% of the width, because phone screens crop the left and right edges.`);
  // 75%만 적으면 두 명이 화면 끝에 닿았다 (2026-12-22 은행잎 산책 시험).
  // 1명일 때는 넣지 않는다: 'group'이라는 말 때문에 AI가 없는 캐릭터를 지어낸다
  if (people >= 2 && (draft.ratio === 'mobile' || draft.ratio === 'lock'))
    parts.push(`The whole group together is only about ${people === 2 ? 60 : 70}% as wide as the image, with clear background on both sides.`);
  if (draft.ratio === 'lock') parts.push('Keep the bottom 12% simple, only ground or water, for the lock screen buttons.');
  if (draft.ratio === 'pc' && draft.iconSide !== 'none') {
    const calm = 'calm and simple for desktop icons, filled only with open sky, ground, water or soft distant scenery, with no objects';
    parts.push(
      draft.iconSide === 'both'
        ? `Keep the far left quarter and the far right quarter of the image ${calm}; place ${things} in the middle.`
        : `Keep the ${draft.iconSide} half of the image ${calm}; place ${things} in the ${draft.iconSide === 'left' ? 'right' : 'left'} half.`,
    );
  }
  parts.push('The picture fills the whole frame from edge to edge: no white margins, no frame, no border.');
  return parts;
}

/** 지금 고른 값으로 그림에 나오는 인원 */
export function castCount(draft: SceneDraft, hasAvatar: boolean): number {
  return (hasAvatar && castHasAvatar(draft.cast) ? 1 : 0) + (castHasVillagers(draft.cast) ? draft.villagerIds.length : 0);
}

export function buildPrompt(input: SceneDraft, ctx: PromptContext): PromptBuild {
  const notes: string[] = [];
  const count = castCount(input, Boolean(ctx.avatar));
  // 함께하는 포즈는 (solo 말고는) 2명부터. 1명이면 AI가 없는 캐릭터를 지어내므로 포즈를 뺀다
  const picked = findPose(input.actionId);
  const tooFew = picked !== undefined && !picked.solo && count < 2;
  const draft = tooFew ? { ...input, actionId: null } : input;
  const pose = findPose(draft.actionId);
  if (tooFew) notes.push('고른 포즈는 2명 이상일 때만 쓸 수 있어서 프롬프트에서 뺐어요. 주민대표나 주민을 더 골라 주세요.');
  const blocks: PromptBlock[] = [];

  // 1. 스타일
  const modeText =
    draft.mode === 'game' && !pose?.imaginary
      ? 'Game screenshot: a scene, objects and camera that are possible in the actual game.'
      : 'Imagination: a scene that would be hard to create in the game, still rendered in the same soft 3D game style.';
  blocks.push({ key: 'style', label: '스타일', text: `${STYLE_TEXT} ${modeText}` });

  // 2. 캐릭터 · 형태 보존 (누가 나오는지에 따라)
  const withChars = castHasCharacters(draft.cast);
  const charParts: string[] = [];
  const avatar = castHasAvatar(draft.cast) ? ctx.avatar : undefined;
  if (avatar) {
    charParts.push(avatarText(avatar));
    if (avatar.refName) notes.push(`프롬프트에는 ${avatar.name}의 이름만 들어가요. 다른 곳에 붙일 때는 ${avatar.name} 사진도 함께 붙여 주세요.`);
    else if (avatar.status !== 'approved') notes.push('주민대표 참조 이미지가 아직 없어요. 프롬프트를 붙일 때 캐릭터 사진도 함께 붙여 주세요.');
    if (avatar.isExample) notes.push('주민대표 특징은 예시 값이에요.');
  }
  const chosen = castHasVillagers(draft.cast) ? pickVillagers(draft, ctx) : [];
  if (chosen.length > 0) {
    const names = chosen.map((v) => `${v.nameEn} (the ${v.species.toLowerCase()} villager)`);
    charParts.push(
      `${joinList(names)}: keep each one's own species, face, eyes, ears, tail, body proportions, colors, patterns, outfit and accessories exactly as in their official in-game design. Do not mix features between characters or redesign them.`,
    );
    notes.push('주민 참조 이미지는 아직 없어요. 프롬프트에는 주민의 영어 이름과 종족만 들어가요.');
  }
  if (!withChars) {
    charParts.push('No characters: a pure landscape with no player character, no villagers, no people and no animals.');
  } else {
    if (draft.cast === 'avatar') charParts.push('Only the player character appears; no villagers.');
    if (draft.cast === 'villagers' || (draft.cast === 'both' && !avatar && chosen.length > 0))
      charParts.push('Only the villagers above appear; no player character.');
    if (charParts.length === 0) charParts.push('No characters selected yet.');
  }
  const expr = withChars ? EXPRESSIONS.find((e) => e.id === draft.expression) : undefined;
  if (expr?.en) charParts.push(`Expression: ${expr.en}; every other feature stays exactly the same.`);
  blocks.push({ key: 'characters', label: '캐릭터 · 형태 보존', text: charParts.join(' ') });

  // 3. 장면
  const place = sceneWords(draft, 'place');
  const time = sceneWords(draft, 'time');
  const weather = sceneWords(draft, 'weather');
  const mood = sceneWords(draft, 'mood');
  const props = sceneWords(draft, 'props');
  const sceneParts: string[] = [];
  const preset = findPreset(draft.presetId);
  const season = findSeason(draft.season);
  // 완성 장면에는 원래 계절이 적혀 있으므로, 다른 계절을 고르면 계절을 뺀 글을 쓴다
  const ownSeason = preset !== undefined && (!season || season.ko === preset.season);
  if (preset) sceneParts.push(`${ownSeason ? preset.en : preset.any.en}.`);
  if (season && !ownSeason) sceneParts.push(`Season: ${season.en}.`);
  const setting = [place.join(''), time.join('')].filter(Boolean).join(' ');
  if (setting) sceneParts.push(`${setting.charAt(0).toUpperCase()}${setting.slice(1)}.`);
  if (weather.length) sceneParts.push(`Weather: ${weather.join('')}.`);
  if (mood.length) sceneParts.push(`Mood: ${mood.join('')}.`);
  if (props.length) sceneParts.push(`Props: ${joinList(props)}, each keeping its original shape and structure without extra details.`);
  const play = withChars ? SEASON_ACTIONS.find((a) => a.id === draft.actionId) : undefined;
  if (season && play && !play.anySeason && play.season !== findSeason(season.base)!.ko)
    notes.push(`고른 계절은 ${season.ko}인데 "${play.ko}"은(는) ${play.season} 놀이예요. 그림이 섞일 수 있으니 하나를 바꿔 주세요.`);
  blocks.push({ key: 'scene', label: '장면', text: sceneParts.length ? sceneParts.join(' ') : 'No scene options selected yet.' });

  // 4. 상호작용 · 구도 (풍경만이면 캐릭터 문장을 넣지 않는다)
  const compParts: string[] = [];
  const comp = COMPOSITIONS.find((c) => c.id === draft.composition)!;
  const layout = withChars ? draft.layout : 'single';
  const ratioInfo = RATIOS.find((r) => r.id === draft.ratio)!;
  const clockPct = Math.round(ratioInfo.clockZone * 100);
  if (layout === 'story4') {
    // 4컷 이야기 (2026-12-03 승인): 2×2, 얇은 흰 테두리, 칸마다 장면, 글자·말풍선 없음
    const spots = ['top left', 'top right', 'bottom left', 'bottom right'];
    compParts.push('Four-panel story in a 2x2 grid with thin white borders between and around the panels. No text, no speech bubbles, no captions.');
    draft.panels.forEach((t, i) => {
      const text = t.trim();
      compParts.push(`Panel ${i + 1} (${spots[i]}): ${text ? `"${text}"` : 'a moment that continues the story'}.`);
    });
    if (draft.actionId) {
      const act = draft.actionId === CUSTOM ? draft.actionCustom.trim() && `"${draft.actionCustom.trim()}"` : actionEn(draft);
      if (act) compParts.push(`Throughout the story: ${act}.`);
    }
    compParts.push('The same characters keep identical designs and outfits in every panel. Whole bodies visible, feet on the ground, no distorted joints.');
  } else if (layout === 'dialogue') {
    // 대사창 배경 (2026-12-03 승인): 배경만 생성하고 대사창은 앱이 따로 그려 겹친다
    if (draft.actionId) {
      const act = draft.actionId === CUSTOM ? draft.actionCustom.trim() && `"${draft.actionCustom.trim()}"` : actionEn(draft);
      if (act) compParts.push(`${act.charAt(0).toUpperCase()}${act.slice(1)}, with natural poses.`);
    }
    compParts.push('Characters medium-sized in the lower part of the image, whole bodies visible, no distorted joints.');
    compParts.push(`Keep the upper part of the image, from the top down to about 60%, calm and simple (open sky or a plain wall) with no characters or important objects, because dialogue boxes will be placed there later.`);
  } else if (withChars && draft.actionId === 'selfie') {
    // 휴대폰을 드는 사람: 고른 첫 주민, 주민이 없으면 주민대표
    const names = chosen.map((v) => v.nameEn);
    const holderIsVillager = names.length > 0;
    const holder = holderIsVillager ? names[0] : 'the player character';
    const others = [...(holderIsVillager ? names.slice(1) : []), ...(holderIsVillager && avatar ? ['the player character'] : [])];
    compParts.push(selfieText(draft, holder, holderIsVillager, others));
    compParts.push('Consistent lighting and shadows on every character, no overlapping faces or hands, no distorted joints.');
  } else if (withChars && isAward(draft.actionId)) {
    const names = chosen.map((v) => v.nameEn);
    const holderIsVillager = names.length > 0;
    const holder = holderIsVillager ? names[0] : 'the player character';
    const others = [...(holderIsVillager ? names.slice(1) : []), ...(holderIsVillager && avatar ? ['the player character'] : [])];
    compParts.push(awardText(draft.actionId!, holder, holderIsVillager, others));
    compParts.push('Consistent lighting and shadows on every character, no distorted hands or joints.');
    const pos = POSITIONS.find((p) => p.id === draft.position)!;
    compParts.push(
      draft.actionId === 'awardgive'
        ? `Characters large, ${pos.en}, from head to knees; the background stays visible around them.`
        : `Characters medium-sized, ${pos.en}, whole body visible; the background stays clearly visible.`,
    );
    notes.push('상장은 글자 없는 빈 종이로 그려져요. AI는 한글을 깨뜨려서, 실제 상장 그림은 만든 뒤에 그 자리에 겹쳐 붙여요.');
  } else if (withChars) {
    const castCount = (avatar ? 1 : 0) + chosen.length;
    if (draft.actionId && VALENTINE_ACTIONS.includes(draft.actionId))
      notes.push('편지지는 글자 없이 그려져요. AI는 한글을 깨뜨려서, 편지 글은 필요하면 나중에 겹쳐 넣어요.');
    if (play?.groupEn && castCount < 3)
      notes.push('고른 인원만 나와요. 더 북적이게 하고 싶으면 여러 주민에서 3명을 골라도 돼요(선택). 주민대표와 둘이 나오려면 "함께"를 고르세요.');
    if (draft.actionId) {
      const act =
        draft.actionId === CUSTOM
          ? draft.actionCustom.trim() && `"${draft.actionCustom.trim()}"`
          : actionEn(draft);
      if (act) compParts.push(`${act.charAt(0).toUpperCase()}${act.slice(1)}${pose ? '' : ', with natural poses'}.`);
      if (pose?.solo && castCount > 1) compParts.push('Everyone does the same, side by side, each with their own.');
      if (pose?.pair && castCount > 2) compParts.push('Everyone else stays close beside the two, watching with a smile.');
      if (play?.groupEn && castCount >= 2) compParts.push(`${play.groupEn}.`);
      if (play?.posesEn && castCount >= 2) compParts.push(`${castCount === 2 ? play.posesEn.two : play.posesEn.many}.`);
      if (play || pose)
        compParts.push(
          castCount === 1
            ? 'Only this one character appears; no other animals, villagers or people.'
            : `Only these ${castCount} characters appear; no other animals, villagers or people.`,
        );
    }
    compParts.push(`${pose?.imaginary ? 'Consistent' : 'Feet on the ground, consistent'} lighting and shadows on every character, no overlapping faces or hands, no distorted joints.`);
    const size = SIZES.find((s) => s.id === draft.size)!;
    const pos = POSITIONS.find((p) => p.id === draft.position)!;
    compParts.push(`Characters ${size.en}, ${pos.en}, ${comp.en}; the background stays clearly visible.`);
  } else {
    compParts.push('A wide scenic composition with a clear focal point in the landscape itself.');
  }
  const camera = sceneWords(draft, 'camera');
  if (camera.length) compParts.push(`Camera: ${camera.join('')}.`);
  blocks.push({ key: 'composition', label: withChars ? '상호작용 · 구도' : '구도', text: compParts.join(' ') });

  // 5. 출력 · 금지
  const ratio = RATIOS.find((r) => r.id === draft.ratio)!;
  const outParts = [`Output: ${ratio.en}.`];
  if (layout === 'story4' && ratio.clockZone > 0)
    outParts.push(`Keep a plain band of open sky across the top ${clockPct}% of the whole image, above the 2x2 grid, for the clock; the panels start below it.`);
  if (layout === 'dialogue') outParts.push('No text, letters, speech bubbles or dialogue boxes in the image.');
  if (ratio.clockZone > 0 && layout === 'single' && !(withChars && draft.actionId === 'selfie'))
    outParts.push(
      withChars
        ? `Keep the top ${Math.round(ratio.clockZone * 100)}% of the image free of characters for the clock.`
        : `Keep the top ${Math.round(ratio.clockZone * 100)}% of the image calm and simple, such as open sky, for the clock.`,
    );
  if (layout === 'single' && !(withChars && draft.actionId === 'selfie')) outParts.push(...frameText(draft, withChars, (avatar ? 1 : 0) + chosen.length));
  if (withChars) {
    outParts.push('Characters must not be cut off by the frame.');
    outParts.push('Avoid: distorted hands or joints, merged characters, changed character designs, objects turned into other objects, added details, text or watermarks.');
  } else {
    outParts.push('Avoid: any characters, people or animals, objects turned into other objects, added details, text or watermarks.');
  }
  blocks.push({ key: 'output', label: '출력 · 금지', text: outParts.join(' ') });

  // 장면을 안 골랐다는 안내는 화면에만 보이고, 복사하는 글에는 넣지 않는다
  const fullText = blocks.filter((b) => b.key !== 'scene' || sceneParts.length > 0).map((b) => b.text).join('\n\n');
  return { blocks, fullText, notes };
}

/** 한국어 한 줄 요약 (S5 상단) */
export function koreanSummary(draft: SceneDraft, ctx: PromptContext): string {
  const parts: string[] = [];
  const chosen = castHasVillagers(draft.cast) ? pickVillagers(draft, ctx).map((v) => v.nameKo) : [];
  const who: string[] = [];
  if (castHasAvatar(draft.cast) && ctx.avatar) who.push(ctx.avatar.name.trim() || '나의 대표');
  who.push(...chosen);
  parts.push(castHasCharacters(draft.cast) ? who.join(' + ') || CASTS.find((c) => c.id === draft.cast)!.label : '풍경만');
  const preset = findPreset(draft.presetId);
  const season = findSeason(draft.season);
  if (preset) parts.push(season && season.ko !== preset.season ? `${season.ko} ${preset.any.ko}` : `${preset.season} ${preset.ko}`);
  else if (season) parts.push(season.ko);
  for (const cat of SCENE_CATEGORIES) {
    const items = effectiveSceneItems(draft, cat.id).map((id) =>
      id === CUSTOM ? (draft.custom[cat.id] ?? '').trim() : findItem(cat.id, id)?.ko ?? id,
    );
    if (items.length) parts.push(items.join(', '));
  }
  const withChars = castHasCharacters(draft.cast);
  if (withChars && draft.actionId) {
    const a = draft.actionId === CUSTOM ? draft.actionCustom.trim() : ACTIONS.find((x) => x.id === draft.actionId)?.ko;
    if (a) parts.push(a);
  }
  if (withChars && draft.layout !== 'single') parts.push(LAYOUTS.find((l) => l.id === draft.layout)!.label);
  if (withChars && draft.expression !== 'default') parts.push(EXPRESSIONS.find((e) => e.id === draft.expression)?.ko ?? '');
  if (withChars) {
    parts.push(SIZES.find((s) => s.id === draft.size)!.label);
    parts.push(POSITIONS.find((p) => p.id === draft.position)!.label);
  }
  parts.push(RATIOS.find((r) => r.id === draft.ratio)!.label);
  if (draft.ratio === 'pc' && draft.iconSide !== 'none') parts.push(`아이콘 자리 ${ICON_SIDES.find((s) => s.id === draft.iconSide)!.label}`);
  return parts.join(' · ');
}
