import { describe, expect, it } from 'vitest';
import { EXAMPLE_AVATAR } from '../src/data/samples';
import { POSES } from '../src/domain/poses';
import { PERSONALITY_KO, SPECIES_KO, VILLAGERS, findVillager } from '../src/data/villagers';
import { buildPrompt, koreanSummary } from '../src/domain/buildPrompt';
import { dialogueBoxes } from '../src/domain/dialogueOverlay';
import { getConflicts, randomScene } from '../src/domain/compatibility';
import { getFrameLayout } from '../src/domain/layout';
import { PRESETS } from '../src/domain/presets';
import { ACTIONS, HOLIDAYS, RATIOS, SCENE_CATEGORIES, SEASONS, findItem } from '../src/domain/options';
import { CUSTOM, draftReducer, emptyScene, initialDraft, type DraftAction, type SceneDraft } from '../src/domain/sceneDraft';

const apply = (actions: DraftAction[], start: SceneDraft = initialDraft()) => actions.reduce(draftReducer, start);

/** 시드 고정 난수 (mulberry32) */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('draftReducer', () => {
  it('여러 주민 모드는 최대 3명까지만 고른다', () => {
    const d = apply(['a', 'b', 'c', 'd'].map((id) => ({ type: 'toggleVillager', id }) as DraftAction));
    expect(d.villagerIds).toEqual(['a', 'b', 'c']);
  });

  it('최애 1명 모드는 새로 고르면 바꿔 끼운다', () => {
    const d = apply([
      { type: 'setVillagerMode', mode: 'favorite' },
      { type: 'toggleVillager', id: 'a' },
      { type: 'toggleVillager', id: 'b' },
    ]);
    expect(d.villagerIds).toEqual(['b']);
  });

  it('주민대표만·풍경만으로 바꾸면 고른 주민을 비우고, 풍경만이면 행동도 비운다', () => {
    const a = apply([{ type: 'toggleVillager', id: 'a' }, { type: 'setCast', cast: 'avatar' }]);
    expect(a.villagerIds).toEqual([]);
    const s = apply([{ type: 'toggleVillager', id: 'a' }, { type: 'setAction', id: 'hug' }, { type: 'setCast', cast: 'scenery' }]);
    expect(s.villagerIds).toEqual([]);
    expect(s.actionId).toBeNull();
    const v = apply([{ type: 'toggleVillager', id: 'a' }, { type: 'setCast', cast: 'villagers' }]);
    expect(v.villagerIds).toEqual(['a']);
  });

  it('단일 선택 카테고리는 하나만, 소품은 여러 개 고른다', () => {
    const d = apply([
      { type: 'toggleSceneItem', category: 'place', itemId: 'beach' },
      { type: 'toggleSceneItem', category: 'place', itemId: 'forest' },
      { type: 'toggleSceneItem', category: 'props', itemId: SCENE_CATEGORIES.find((c) => c.id === 'props')!.items[0].id },
      { type: 'toggleSceneItem', category: 'props', itemId: SCENE_CATEGORIES.find((c) => c.id === 'props')!.items[1].id },
    ]);
    expect(d.scene.place).toEqual(['forest']);
    expect(d.scene.props).toHaveLength(2);
  });

  it('직접 고치면 해당 카테고리의 랜덤 표시를 지운다', () => {
    const d = apply([
      { type: 'applyRandomScene', scene: randomScene(seeded(1)) },
      { type: 'toggleSceneItem', category: 'place', itemId: 'beach' },
    ]);
    expect(d.randomized).not.toContain('place');
    expect(d.randomized).toContain('time');
  });
});

describe('compatibility', () => {
  it('어울리지 않는 조합을 알려 준다', () => {
    const scene = { ...emptyScene(), weather: ['rain'], props: ['campfire'] };
    expect(getConflicts(scene)).toHaveLength(1);
  });

  it('랜덤 조합은 항상 충돌이 없고 모든 값이 실제 옵션이다', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const scene = randomScene(seeded(seed));
      expect(getConflicts(scene)).toEqual([]);
      for (const cat of SCENE_CATEGORIES) {
        expect(scene[cat.id].length).toBeGreaterThan(0);
        for (const id of scene[cat.id]) expect(findItem(cat.id, id), `${cat.id}:${id}`).toBeDefined();
      }
      expect(scene.props.length).toBeLessThanOrEqual(2);
    }
  });

  it('랜덤 실패 시 기본 조합도 실제 옵션이다', () => {
    const fallback = randomScene(() => 0.999999); // 항상 같은 값을 고르므로 충돌할 수도, 아닐 수도 있음
    for (const cat of SCENE_CATEGORIES) for (const id of fallback[cat.id]) expect(findItem(cat.id, id)).toBeDefined();
  });
});

describe('buildPrompt', () => {
  const ctx = { avatar: EXAMPLE_AVATAR, villagers: VILLAGERS };

  it('고른 값만 프롬프트에 들어가고 다섯 블록 순서를 지킨다', () => {
    const d = apply([
      { type: 'toggleVillager', id: VILLAGERS[0].id },
      { type: 'toggleSceneItem', category: 'place', itemId: 'beach' },
    ]);
    const p = buildPrompt(d, ctx);
    expect(p.blocks.map((b) => b.key)).toEqual(['style', 'characters', 'scene', 'composition', 'output']);
    expect(p.fullText.toLowerCase()).toContain(findItem('place', 'beach')!.en.toLowerCase());
    expect(p.fullText).toContain(VILLAGERS[0].nameEn);
    expect(p.fullText).not.toContain(VILLAGERS[1].nameEn);
    expect(p.fullText.toLowerCase()).not.toContain(findItem('place', 'forest')!.en.toLowerCase());
    expect(p.fullText).not.toMatch(/Weather:|Mood:|Props:|Camera:/);
  });

  it('형태 보존 문장과 주민대표 특징을 그대로 넣는다', () => {
    const p = buildPrompt(apply([{ type: 'toggleVillager', id: VILLAGERS[0].id }]), ctx);
    const chars = p.blocks.find((b) => b.key === 'characters')!.text;
    expect(chars).toContain('Do not mix features between characters');
    expect(chars).toContain(`"${EXAMPLE_AVATAR.features.eyes}"`);
  });

  it('참조 이미지가 없다는 점과 예시 값임을 숨기지 않는다', () => {
    const p = buildPrompt(initialDraft(), ctx);
    expect(p.notes.some((n) => n.includes('참조 이미지가 아직 없어요'))).toBe(true);
    expect(p.notes.some((n) => n.includes('예시 값'))).toBe(true);
  });

  it('직접 입력은 글이 있을 때만, 사용자가 쓴 그대로 들어간다', () => {
    const empty = buildPrompt(apply([{ type: 'toggleSceneItem', category: 'place', itemId: CUSTOM }]), ctx);
    expect(empty.blocks.find((b) => b.key === 'scene')!.text).toBe('No scene options selected yet.');
    const filled = buildPrompt(
      apply([
        { type: 'toggleSceneItem', category: 'place', itemId: CUSTOM },
        { type: 'setCustom', category: 'place', text: '벚꽃 언덕' },
      ]),
      ctx,
    );
    expect(filled.fullText).toContain('"벚꽃 언덕"');
  });

  it('풍경만이면 캐릭터 없이 풍경만 그리라고 쓰고, 캐릭터 문장은 넣지 않는다', () => {
    const p = buildPrompt(
      apply([{ type: 'toggleVillager', id: VILLAGERS[0].id }, { type: 'setCast', cast: 'scenery' }, { type: 'toggleSceneItem', category: 'place', itemId: 'beach' }]),
      ctx,
    );
    expect(p.blocks.map((b) => b.key)).toEqual(['style', 'characters', 'scene', 'composition', 'output']);
    expect(p.fullText).toContain('No characters: a pure landscape');
    expect(p.fullText).toContain('Avoid: any characters, people or animals');
    expect(p.fullText).not.toContain(VILLAGERS[0].nameEn);
    expect(p.fullText).not.toContain('player character reference');
    expect(p.fullText).not.toMatch(/Feet on the ground|Characters (small|medium|large)|cut off/);
    expect(p.fullText).toContain('calm and simple');
    expect(p.notes).toEqual([]);
  });

  it('주민대표만이면 주민을, 주민만이면 주민대표를 넣지 않는다', () => {
    const avatarOnly = buildPrompt(apply([{ type: 'setCast', cast: 'avatar' }]), ctx).fullText;
    expect(avatarOnly).toContain('player character reference');
    expect(avatarOnly).toContain('Only the player character appears');
    const villagersOnly = buildPrompt(apply([{ type: 'setCast', cast: 'villagers' }, { type: 'toggleVillager', id: VILLAGERS[0].id }]), ctx).fullText;
    expect(villagersOnly).toContain(VILLAGERS[0].nameEn);
    expect(villagersOnly).not.toContain('player character reference');
    expect(villagersOnly).toContain('no player character');
  });

  it('모바일 비율에는 시계 영역을, PC에는 넣지 않는다', () => {
    expect(buildPrompt(initialDraft(), ctx).fullText).toContain('top 26%');
    expect(buildPrompt(apply([{ type: 'setRatio', ratio: 'pc' }]), ctx).fullText).not.toContain('for the clock');
  });

  it('함께를 골라도 주민대표가 없으면 예시 특징 없이 주민만 넣는다', () => {
    const p = buildPrompt(apply([{ type: 'toggleVillager', id: VILLAGERS[0].id }, { type: 'toggleVillager', id: VILLAGERS[1].id }]), {
      villagers: VILLAGERS,
    }).fullText;
    expect(p).not.toContain('The player character');
    expect(p).not.toContain(EXAMPLE_AVATAR.features.hair);
    expect(p).toContain('Only the villagers above appear; no player character.');
    expect(p).toContain(VILLAGERS[1].nameEn);
  });

  it('포옹을 고르면 팔·얼굴 위치까지 적힌 포옹 문장이 들어간다', () => {
    const p = buildPrompt(
      apply([{ type: 'toggleVillager', id: VILLAGERS[0].id }, { type: 'setAction', id: 'hug' }]),
      ctx,
    ).fullText;
    expect(p).toContain("A warm tight hug: arms wrapped around each other's shoulders and neck, cheeks gently nuzzling");
    expect(p).toContain('both faces turned toward the camera');
  });
});

describe('셀카 2단 구도', () => {
  const ctx = { avatar: EXAMPLE_AVATAR, villagers: VILLAGERS };
  it('주민이 있으면 첫 주민이 휴대폰을 들고, 위·아래 2단으로 적힌다', () => {
    const v = VILLAGERS[0];
    const p = buildPrompt(apply([{ type: 'toggleVillager', id: v.id }, { type: 'setAction', id: 'selfie' }, { type: 'setRatio', ratio: 'lock' }]), ctx).fullText;
    expect(p).toContain('Two-panel image stacked vertically with a thin white border');
    expect(p).toContain(`Top panel: close view of ${v.nameEn}'s paw holding up a simple white smartphone`);
    expect(p).toContain('round white shutter button');
    expect(p).toContain('Generic phone, no logos or text.');
    expect(p).toContain(`Bottom panel: the same moment seen from the front at a distance: ${v.nameEn} standing`);
    expect(p).toContain('with the player character beside them');
    expect(p).toContain('Keep the top 30% of the whole image as empty sky');
    expect(p).not.toContain('Taking a selfie');
    expect(p.match(/Keep the top/g)).toHaveLength(1);
  });

  it('주민대표만이면 주민대표가 손으로 휴대폰을 든다', () => {
    const p = buildPrompt(apply([{ type: 'setCast', cast: 'avatar' }, { type: 'setAction', id: 'selfie' }]), ctx).fullText;
    expect(p).toContain("Top panel: close view of the player character's hand holding up");
    expect(p).toContain('Keep the top 26%');
  });

  it('PC 비율은 좌우 2단으로 적힌다', () => {
    const p = buildPrompt(apply([{ type: 'toggleVillager', id: VILLAGERS[0].id }, { type: 'setAction', id: 'selfie' }, { type: 'setRatio', ratio: 'pc' }]), ctx).fullText;
    expect(p).toContain('side by side');
    expect(p).toContain('Left panel:');
    expect(p).not.toContain('Keep the top');
  });
});

describe('getFrameLayout', () => {
  it('캐릭터 자리는 항상 프레임 안에 있다', () => {
    for (const r of RATIOS)
      for (const s of ['small', 'medium', 'large'] as const)
        for (const p of ['center', 'lower', 'left', 'right', 'inscene'] as const) {
          const { box } = getFrameLayout(r.id, s, p);
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.y).toBeGreaterThanOrEqual(0);
          expect(box.x + box.w).toBeLessThanOrEqual(1);
          expect(box.y + box.h).toBeLessThanOrEqual(1);
        }
  });

  it('시계 영역과 겹칠 때만 경고한다', () => {
    expect(getFrameLayout('mobile', 'medium', 'lower').warning).toBeUndefined();
    expect(getFrameLayout('mobile', 'large', 'center').warning).toBeDefined();
    expect(getFrameLayout('pc', 'large', 'center').warning).toBeUndefined();
  });
});

describe('주민 데이터', () => {
  it('413명 모두 id·이름·종족·성격이 있고 id가 겹치지 않는다', () => {
    expect(VILLAGERS).toHaveLength(413);
    expect(new Set(VILLAGERS.map((v) => v.id)).size).toBe(413);
    for (const v of VILLAGERS) {
      expect(v.nameKo && v.nameEn && v.species && v.personality).toBeTruthy();
      expect(SPECIES_KO[v.species], v.species).toBeDefined();
      expect(PERSONALITY_KO[v.personality], v.personality).toBeDefined();
    }
  });

  it('이미지 주소는 들어 있지 않다', () => {
    expect(JSON.stringify(VILLAGERS)).not.toMatch(/https?:|\.png/);
  });

  it('프롬프트에는 고른 순서대로 영어 이름과 종족이 들어간다', () => {
    const ace = VILLAGERS.find((v) => v.nameEn === 'Ace')!;
    const kid = VILLAGERS.find((v) => v.nameEn === 'Kid Cat')!;
    const d = apply([
      { type: 'toggleVillager', id: kid.id },
      { type: 'toggleVillager', id: ace.id },
    ]);
    const text = buildPrompt(d, { villagers: VILLAGERS }).blocks.find((b) => b.key === 'characters')!.text;
    expect(text).toContain('Kid Cat (the cat villager) and Ace (the bird villager)');
    expect(findVillager(ace.id)?.nameKo).toBe('페더');
  });
});

describe('셀카 소유격', () => {
  it('s로 끝나는 이름은 Stitches\' paw 처럼 적는다', () => {
    const st = VILLAGERS.find((v) => v.nameEn === 'Stitches')!;
    const p = buildPrompt(apply([{ type: 'toggleVillager', id: st.id }, { type: 'setAction', id: 'selfie' }]), { avatar: EXAMPLE_AVATAR, villagers: VILLAGERS }).fullText;
    expect(p).toContain("close view of Stitches' paw");
  });
});

describe('2026-12-03 추가: 4컷·대사창·표정·포즈', () => {
  const ctx = { avatar: EXAMPLE_AVATAR, villagers: VILLAGERS };
  const st = () => VILLAGERS.find((v) => v.nameEn === 'Stitches')!;

  it('4컷 이야기는 2×2 칸, 칸마다 장면, 글자 없음, 시계 자리 하늘 띠가 들어간다', () => {
    const d = apply([
      { type: 'toggleVillager', id: st().id },
      { type: 'setLayout', layout: 'story4' },
      { type: 'setPanel', index: 0, text: 'Stitches builds a snowman' },
      { type: 'setRatio', ratio: 'lock' },
    ]);
    const p = buildPrompt(d, ctx).fullText;
    expect(p).toContain('Four-panel story in a 2x2 grid with thin white borders');
    expect(p).toContain('No text, no speech bubbles, no captions.');
    expect(p).toContain('Panel 1 (top left): "Stitches builds a snowman".');
    expect(p).toContain('Panel 4 (bottom right)');
    expect(p).toContain('plain band of open sky across the top 30% of the whole image');
    expect(p.match(/Keep the top/g)).toBeNull();
  });

  it('대사창은 위쪽을 비우고 그림 속 글자·말풍선을 막는다', () => {
    const p = buildPrompt(apply([{ type: 'toggleVillager', id: st().id }, { type: 'setLayout', layout: 'dialogue' }]), ctx).fullText;
    expect(p).toContain('dialogue boxes will be placed there later');
    expect(p).toContain('No text, letters, speech bubbles or dialogue boxes in the image.');
  });

  it('대사 상자: 빈 칸은 빼고 말버릇은 마지막 상자에 새 줄로 붙는다', () => {
    expect(dialogueBoxes({ name: '패치', lines: ['하나', '', '셋'], catchphrase: '그런거죠' })).toEqual(['하나', '셋\n그런거죠']);
    expect(dialogueBoxes({ name: '', lines: ['', '', ''], catchphrase: '' })).toEqual([]);
  });

  it('표정을 고르면 표정 문장이 들어가고, 기본이면 안 들어간다', () => {
    const teary = buildPrompt(apply([{ type: 'toggleVillager', id: st().id }, { type: 'setExpression', id: 'teary' }]), ctx).fullText;
    expect(teary).toContain('Expression: teary-eyed and about to cry');
    const plain = buildPrompt(apply([{ type: 'toggleVillager', id: st().id }]), ctx).fullText;
    expect(plain).not.toContain('Expression:');
  });

  it('총총 뛰기·노트 적기 행동과 이른 새벽이 있다', () => {
    const p = buildPrompt(
      apply([{ type: 'toggleVillager', id: st().id }, { type: 'setAction', id: 'writenote' }, { type: 'toggleSceneItem', category: 'time', itemId: 'earlydawn' }]),
      ctx,
    ).fullText;
    expect(p).toContain('calendar pages flying away one by one');
    expect(p).toContain('very early dawn');
    expect(findItem('time', 'earlydawn')?.ko).toBe('이른 새벽');
  });

  it('상장 건네기: 고른 주민이 글자 없는 큰 상장을 정면으로 내밀고, 겹치기 안내가 붙는다', () => {
    const b = buildPrompt(apply([{ type: 'toggleVillager', id: st().id }, { type: 'setAction', id: 'awardgive' }]), ctx);
    expect(b.fullText).toContain(`${st().nameEn} holds out a large landscape award certificate straight toward the viewer with both paws`);
    expect(b.fullText).toContain('no text, letters or numbers on it');
    expect(b.fullText).toContain('Characters large');
    expect(b.fullText).toContain('Keep the top 26%');
    expect(b.notes.some((n) => n.includes('겹쳐 붙여요'))).toBe(true);
  });

  it('상장 받고 방방: 두 발이 떠 있고 ^^ 눈, 주민이 없으면 주민대표가 손으로 든다', () => {
    const v = buildPrompt(apply([{ type: 'toggleVillager', id: st().id }, { type: 'setAction', id: 'awardhop' }]), ctx).fullText;
    expect(v).toContain('both feet off the ground');
    expect(v).toContain('^^');
    const a = buildPrompt(apply([{ type: 'setCast', cast: 'avatar' }, { type: 'setAction', id: 'awardhop' }]), ctx).fullText;
    expect(a).toContain('The player character holds a landscape award certificate up high with both hands');
  });

  it('풍경만으로 바꾸면 그림 구성이 한 장으로 돌아간다', () => {
    const d = apply([{ type: 'setLayout', layout: 'story4' }, { type: 'setCast', cast: 'scenery' }]);
    expect(d.layout).toBe('single');
  });
});

import { buildPaintingPrompt } from '../src/domain/paintingPrompt';

describe('사진 → 수채화 엽서 (GPT용) 프롬프트', () => {
  it('기본(가로·수채화)은 3:2 가로 엽서이고 기본 조건이 모두 들어간다', () => {
    const t = buildPaintingPrompt({ orientation: 'landscape', style: 'watercolor' });
    expect(t).toContain('soft watercolor illustration');
    expect(t).toContain('Keep the exact same composition, objects, and positions.');
    expect(t).toContain('Soft bleeding paint edges, light pastel colors, visible paper texture.');
    expect(t).toContain('No text, no letters, no signature.');
    expect(t.endsWith('Landscape postcard, 3:2 ratio.')).toBe(true);
  });

  it('세로·일러스트를 고르면 2:3 세로와 일러스트 문장으로 바뀐다', () => {
    const t = buildPaintingPrompt({ orientation: 'portrait', style: 'illustration' });
    expect(t).toContain('hand-drawn illustration');
    expect(t).not.toContain('watercolor');
    expect(t.endsWith('Portrait postcard, 2:3 ratio.')).toBe(true);
    expect(t).not.toContain('3:2');
  });
});

describe('수채화 엽서: 계절과 훼손 방지', () => {
  it('늘 동숲 캐릭터·물건 모양 유지와 포근한 손그림 문장이 들어간다', () => {
    const t = buildPaintingPrompt({ orientation: 'landscape', style: 'watercolor' });
    expect(t).toContain('Do not change or distort any Animal Crossing character');
    expect(t).toContain('cozy and warm, as if an artist painted it by hand');
    expect(t).not.toContain('Change the season');
  });

  it('계절을 고르면 그 계절 문장과 "나무·풀·땅·하늘만" 문장이 들어간다', () => {
    const t = buildPaintingPrompt({ orientation: 'portrait', style: 'watercolor', season: 'winter' });
    expect(t).toContain('Change the season to winter');
    expect(t).toContain('change only the trees, grass, ground, and sky');
    expect(buildPaintingPrompt({ orientation: 'portrait', style: 'watercolor', season: 'keep' })).not.toContain('season');
  });

  it('계절 아무거나는 네 계절 중 하나만 고른다', async () => {
    const { randomSeason } = await import('../src/domain/paintingPrompt');
    expect(randomSeason(() => 0)).toBe('spring');
    expect(randomSeason(() => 0.99)).toBe('winter');
  });
});

describe('계절 놀이 (2026-12-14)', () => {
  const ctx = { avatar: EXAMPLE_AVATAR, villagers: VILLAGERS };
  const withAction = (id: string) =>
    buildPrompt(apply([{ type: 'toggleVillager', id: VILLAGERS[0].id }, { type: 'setAction', id }]), ctx).fullText;

  it('눈사람은 게임 속 모양(눈덩이 2개, 빨간 세모 코)으로 적는다', () => {
    const t = withAction('snowman');
    expect(t).toContain('two stacked round snowballs');
    expect(t).toContain('red triangle nose');
  });

  it('눈사람은 2명일 때와 3명 이상일 때 같이 만드는 자세가 다르고, 1명이면 넣지 않는다', () => {
    const build = (n: number) =>
      buildPrompt(
        apply([
          { type: 'setCast', cast: 'villagers' },
          { type: 'setVillagerMode', mode: 'multiple' },
          ...VILLAGERS.slice(0, n).map((v) => ({ type: 'toggleVillager', id: v.id }) as DraftAction),
          { type: 'setAction', id: 'snowman' },
        ]),
        { villagers: VILLAGERS },
      ).fullText;
    expect(build(1)).not.toMatch(/build it together/);
    expect(build(2)).toContain('Both characters build it together');
    expect(build(3)).toContain('gathered close around the snowman in a half circle');
    expect(build(3)).not.toContain('Both characters');
  });

  it('크리스마스 리스는 게임 속 초록·빨강 리스를 문에 단다', () => {
    const t = withAction('wreath');
    expect(t).toContain('stepladder');
    expect(t).toContain('festive wreath on the front door');
    expect(t).toContain('never seen from behind');
    expect(t).toContain('whole villager house is fully visible');
    expect(t).toContain('gold jingle bells');
  });

  it('추수감사절은 주민들이 요리하고, 칠면조 요리는 넣지 않는다', () => {
    expect(withAction('harvest').toLowerCase()).toContain('cooking an autumn harvest feast outdoors');
    expect(withAction('harvest')).not.toContain('Franklin');
    expect(withAction('harvest')).toContain('No roast turkey');
  });

  it('봄 꽃놀이·여름 물놀이·단풍놀이 문장이 들어간다', () => {
    expect(withAction('hanami')).toContain('cherry blossom');
    expect(withAction('splash')).toContain('keeping the usual outfits');
    expect(withAction('maple')).toContain('maple leaves');
  });
});

describe('꽃놀이·추수감사절: 고른 인원만 나온다', () => {
  const ctx = { avatar: EXAMPLE_AVATAR, villagers: VILLAGERS };
  const villagersOnly = { type: 'setCast', cast: 'villagers' } as DraftAction;
  it('주민 1명이면 1명만 나오고, 각자 다른 동작 문장은 넣지 않는다', () => {
    const p = buildPrompt(apply([villagersOnly, { type: 'toggleVillager', id: VILLAGERS[0].id }, { type: 'setAction', id: 'harvest' }]), ctx);
    expect(p.fullText).toContain('Only this one character appears');
    expect(p.fullText).not.toContain('Each character');
    expect(p.fullText).toContain('Props:');
    expect(p.notes.some((n) => n.includes('선택'))).toBe(true);
  });
  it('주민대표와 함께면 2명만 나오고 각자 다른 동작을 한다', () => {
    const p = buildPrompt(apply([{ type: 'setCast', cast: 'both' } as DraftAction, { type: 'toggleVillager', id: VILLAGERS[0].id }, { type: 'setAction', id: 'hanami' }]), ctx);
    expect(p.fullText).toContain('Only these 2 characters appear');
    expect(p.fullText).toContain('Each character does something different');
  });
  it('주민 3명이면 안내 없이 3명이 각자 다른 동작을 한다', () => {
    const p = buildPrompt(
      apply([
        villagersOnly,
        { type: 'setVillagerMode', mode: 'multiple' } as DraftAction,
        ...[0, 1, 2].map((i) => ({ type: 'toggleVillager', id: VILLAGERS[i].id }) as DraftAction),
        { type: 'setAction', id: 'hanami' },
      ]),
      ctx,
    );
    expect(p.fullText).toContain('Only these 3 characters appear');
    expect(p.notes.some((n) => n.includes('선택'))).toBe(false);
  });
});

describe('계절 놀이 전체: 고른 인원만', () => {
  const ctx = { avatar: EXAMPLE_AVATAR, villagers: VILLAGERS };
  it.each(['hanami', 'splash', 'maple', 'harvest', 'wreath', 'snowman'])('%s: 주민 1명이면 그 주민만', (id) => {
    const t = buildPrompt(apply([{ type: 'setCast', cast: 'villagers' } as DraftAction, { type: 'toggleVillager', id: VILLAGERS[0].id }, { type: 'setAction', id }]), ctx).fullText;
    expect(t).toContain('Only this one character appears');
    expect(t).not.toMatch(/Each character|together/);
  });
});

describe('발렌타인 (2026-12-15)', () => {
  const ctx = { avatar: EXAMPLE_AVATAR, villagers: VILLAGERS };
  const build = (id: string, extra: DraftAction[] = []) =>
    buildPrompt(apply([{ type: 'setCast', cast: 'villagers' } as DraftAction, { type: 'toggleVillager', id: VILLAGERS[0].id }, { type: 'setAction', id }, ...extra]), ctx);
  it('초콜릿 만들기는 기본으로 밀크초코+빨간 리본 하트 상자를 넣는다', () => {
    const t = build('valentinemake').fullText;
    expect(t).toContain('heart-shaped mold');
    expect(t).toContain('milk-chocolate-brown box with a red ribbon band');
    expect(t).not.toContain('{BOX}');
    expect(t).toContain('Only this one character appears');
  });
  it('편지 쓰기는 손에 초콜릿이 묻고 편지지는 글자 없이', () => {
    const p = build('valentineletter', [{ type: 'setChocoBox', id: 'pink' } as DraftAction]);
    expect(p.fullText).toContain('smudges of melted chocolate');
    expect(p.fullText).toContain('completely blank');
    expect(p.fullText).toContain('pastel pink box with a pale sky-blue ribbon');
    expect(p.notes.some((n) => n.includes('편지지'))).toBe(true);
  });
});

describe('함께하는 포즈 (2026-12-22)', () => {
  const ctx = { avatar: EXAMPLE_AVATAR, villagers: VILLAGERS };
  const build = (id: string, villagers: number, cast: 'both' | 'villagers' = 'both') =>
    buildPrompt(
      apply([
        { type: 'setCast', cast },
        { type: 'setVillagerMode', mode: 'multiple' },
        ...VILLAGERS.slice(0, villagers).map((v) => ({ type: 'toggleVillager', id: v.id }) as DraftAction),
        { type: 'setAction', id },
      ]),
      ctx,
    );

  it.each(POSES.map((p) => [p.id, p] as const))('%s: 주민대표와 주민 1명이면 포즈와 인원이 들어간다', (id, pose) => {
    const t = build(id, 1).fullText;
    expect(t).toContain(pose.en);
    expect(t).toContain('Only these 2 characters appear');
    expect(t).not.toContain('Everyone else');
    expect(t.includes('Feet on the ground')).toBe(!pose.imaginary);
    expect(t.includes('Game screenshot')).toBe(!pose.imaginary);
  });

  it('둘이 하는 포즈에 3명이면 나머지는 옆에서 지켜본다', () => {
    expect(build('pose-tree', 2).fullText).toContain('Everyone else stays close beside the two');
    expect(build('pose-quilt', 2).fullText).not.toContain('Everyone else');
  });

  it('상어 인형 포즈는 1명도 되고, 여럿이면 나란히 한다', () => {
    const one = build('pose-shark', 1, 'villagers').fullText;
    expect(one).toContain('shark plush');
    expect(one).toContain('Only this one character appears');
    expect(one).not.toContain('Everyone does the same');
    expect(build('pose-shark', 1).fullText).toContain('Everyone does the same');
  });

  it('1명이면 포즈를 빼고 이유를 알려 준다', () => {
    const p = build('pose-tree', 1, 'villagers');
    expect(p.fullText).not.toContain('Christmas tree');
    expect(p.notes.some((n) => n.includes('2명 이상'))).toBe(true);
  });
});

describe('완성 장면', () => {
  const ctx = { avatar: { ...EXAMPLE_AVATAR, isExample: false }, villagers: VILLAGERS };

  it('모든 완성 장면의 주민과 행동이 실제로 있고, 모든 비율에서 장면 글이 들어간다', () => {
    for (const p of PRESETS) {
      for (const id of p.villagerIds) expect(findVillager(id)).toBeDefined();
      if (p.actionId) expect(ACTIONS.some((a) => a.id === p.actionId)).toBe(true);
      for (const r of RATIOS) {
        const text = buildPrompt(apply([{ type: 'applyPreset', id: p.id }, { type: 'setRatio', ratio: r.id }]), ctx).fullText;
        expect(text).toContain(p.en);
        expect(text).toContain('no white margins');
        expect(text.includes('for the clock')).toBe(r.clockZone > 0);
        expect(text.includes('phone screens crop')).toBe(r.id === 'mobile' || r.id === 'lock');
        expect(text.includes('The whole group')).toBe(p.cast !== 'scenery' && (r.id === 'mobile' || r.id === 'lock'));
        expect(text.includes('lock screen buttons')).toBe(r.id === 'lock');
        expect(text.includes('for desktop icons')).toBe(r.id === 'pc');
      }
    }
  });

  it('윈도우는 왼쪽, 맥은 오른쪽을 비우고 물건은 반대쪽에 둔다', () => {
    const base: DraftAction[] = [{ type: 'applyPreset', id: 'spring-river' }, { type: 'setRatio', ratio: 'pc' }];
    expect(buildPrompt(apply(base), ctx).fullText).toMatch(/Keep the left half.*main objects in the right half/);
    expect(buildPrompt(apply([...base, { type: 'setIconSide', side: 'right' }]), ctx).fullText).toMatch(/Keep the right half.*main objects in the left half/);
  });

  it('아이콘 자리와 캐릭터 위치가 겹치지 않는다', () => {
    const left = apply([{ type: 'setIconSide', side: 'left' }]);
    expect(left.position).toBe('right');
    expect(draftReducer(left, { type: 'setPosition', position: 'left' }).iconSide).toBe('none');
  });

  it('장소·시간·날씨를 직접 고르면 완성 장면이 풀리고, 소품은 함께 쓸 수 있다', () => {
    const p: DraftAction = { type: 'applyPreset', id: 'winter-night' };
    expect(apply([p, { type: 'toggleSceneItem', category: 'place', itemId: 'beach' }]).presetId).toBeNull();
    expect(apply([p, { type: 'toggleSceneItem', category: 'props', itemId: 'bench' }]).presetId).toBe('winter-night');
  });
});

describe('계절 고르기 (2026-12-23)', () => {
  const scenery: SceneDraft = { ...initialDraft(), cast: 'scenery', scene: { ...emptyScene(), place: ['plaza'] } };

  it('고른 계절이 프롬프트와 요약에 들어가고, 안 고르면 들어가지 않는다', () => {
    const words = {
      spring: 'cherry blossom', summer: 'deep-green', autumn: 'maple leaves', winter: 'snow',
      christmas: 'Christmas tree', halloween: "jack-o'-lantern", thanksgiving: 'cornucopia',
    };
    for (const s of [...SEASONS, ...HOLIDAYS]) {
      const draft = { ...scenery, season: s.id };
      const text = buildPrompt(draft, { villagers: [] }).fullText;
      expect(text).toContain(`Season: ${s.base},`);
      expect(text).toContain(words[s.id]);
      expect(koreanSummary(draft, { villagers: [] })).toContain(`풍경만 · ${s.ko} · 광장`);
    }
    expect(buildPrompt(scenery, { villagers: [] }).fullText).not.toContain('Season:');
  });

  it('다시 누르면 풀리고, 완성 장면은 계절을 바꿔도 남는다', () => {
    const on = draftReducer(initialDraft(), { type: 'setSeason', season: 'autumn' });
    expect(on.season).toBe('autumn');
    expect(draftReducer(on, { type: 'setSeason', season: 'autumn' }).season).toBeNull();
    const preset = draftReducer(on, { type: 'applyPreset', id: 'winter-night' });
    expect(preset.season).toBeNull();
    expect(draftReducer(preset, { type: 'setSeason', season: 'spring' }).presetId).toBe('winter-night');
  });

  it('완성 장면은 다른 계절이면 계절을 뺀 글과 맞는 행동으로 바뀌고, 되돌리면 원래대로 돌아온다', () => {
    const ctx = { villagers: VILLAGERS };
    for (const p of PRESETS)
      for (const s of [...SEASONS, ...HOLIDAYS]) {
        const start = draftReducer(initialDraft(), { type: 'applyPreset', id: p.id });
        const changed = draftReducer(start, { type: 'setSeason', season: s.id });
        const { fullText, notes } = buildPrompt(changed, ctx);
        expect(fullText.includes(p.en)).toBe(s.ko === p.season);
        expect(fullText.includes(p.any.en)).toBe(s.ko !== p.season);
        expect(fullText.includes('Season: ')).toBe(s.ko !== p.season);
        expect(notes.join(' ')).not.toContain('고른 계절은');
        expect(draftReducer(changed, { type: 'setSeason', season: s.id })).toEqual(start);
      }
    for (const p of PRESETS) expect(p.any.en).not.toMatch(/spring|summer|autumn|winter|blossom|maple|ginkgo|snow/i);
  });

  it('랜덤 조합은 고른 계절과 부딪히지 않고 계절을 그대로 둔다', () => {
    for (const s of [...SEASONS, ...HOLIDAYS])
      for (let seed = 1; seed <= 50; seed++) expect(getConflicts(randomScene(seeded(seed), s.id), s.id)).toEqual([]);
    expect(getConflicts({ ...emptyScene(), weather: ['snow'] }, 'summer')).toHaveLength(1);
    expect(getConflicts({ ...emptyScene(), weather: ['snow'] })).toEqual([]);
    const draft = draftReducer({ ...scenery, season: 'winter' }, { type: 'applyRandomScene', scene: randomScene(seeded(1), 'winter') });
    expect(draft.season).toBe('winter');
  });

  it('계절과 계절 놀이가 다르면 알려 주고, 계절이 없는 놀이는 알리지 않는다', () => {
    const notes = (actionId: string) =>
      buildPrompt({ ...initialDraft(), cast: 'villagers', villagerIds: ['cbr05'], season: 'winter', actionId }, { villagers: VILLAGERS }).notes.join(' ');
    expect(notes('hanami')).toContain('고른 계절은 겨울인데');
    expect(notes('snowman')).not.toContain('고른 계절은');
    expect(notes('campfire')).not.toContain('고른 계절은');
  });

  it('특별한 날은 그날이 들어 있는 계절로 날씨와 놀이를 맞춰 본다', () => {
    const notes = (actionId: string) =>
      buildPrompt({ ...initialDraft(), cast: 'villagers', villagerIds: ['cbr05'], season: 'christmas', actionId }, { villagers: VILLAGERS }).notes.join(' ');
    expect(notes('wreath')).not.toContain('고른 계절은');
    expect(notes('hanami')).toContain('고른 계절은 크리스마스인데');
    expect(getConflicts({ ...emptyScene(), weather: ['snow'] }, 'christmas')).toEqual([]);
    expect(getConflicts({ ...emptyScene(), weather: ['snow'] }, 'halloween')).toHaveLength(1);
  });
});
