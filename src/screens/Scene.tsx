import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getConflicts, randomScene } from '../domain/compatibility';
import { MODES, SCENE_CATEGORIES, SEASONS, findItem, findSeason, type SceneCategoryId } from '../domain/options';
import { findPreset } from '../domain/presets';
import { CUSTOM } from '../domain/sceneDraft';
import { useDraft } from '../state/AppState';
import { Button, Card, CardLine, LinkButton, OptionCell, Segmented, StatusBanner, StepBar } from '../ui';

/** S3 장면 옵션 */
export function Scene() {
  const navigate = useNavigate();
  const { draft, update } = useDraft();
  const [tab, setTab] = useState<SceneCategoryId>('place');
  const category = SCENE_CATEGORIES.find((c) => c.id === tab)!;
  const selected = draft.scene[tab];
  const preset = findPreset(draft.presetId);
  const conflicts = getConflicts(draft.scene, draft.season);

  function valueText(cat: SceneCategoryId): string | undefined {
    const ids = draft.scene[cat];
    if (ids.length === 0) return undefined;
    return ids
      .map((id) => (id === CUSTOM ? (draft.custom[cat] ?? '').trim() || '직접 입력(비어 있음)' : findItem(cat, id)?.ko ?? id))
      .join(', ');
  }

  return (
    <main className="screen">
      <header className="screen-head">
        <StepBar current={1} />
        <h1 className="screen-title">어떤 장면일까요?</h1>
        <div className="season-row" role="group" aria-label="계절">
          {SEASONS.map((s) => (
            <OptionCell key={s.id} label={s.ko} selected={draft.season === s.id} onClick={() => update({ type: 'setSeason', season: s.id })} />
          ))}
        </div>
        <div className="cat-tabs" role="tablist" aria-label="장면 옵션 분류">
          {SCENE_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              id={`tab-${c.id}`}
              aria-selected={tab === c.id}
              aria-controls="scene-panel"
              className="cat-tab"
              onClick={() => setTab(c.id)}
            >
              {c.label}
              {draft.scene[c.id].length > 0 ? ' ✓' : ''}
            </button>
          ))}
        </div>
      </header>

      <div className="screen-body">
        {preset && (
          <StatusBanner tone="info">
            {`완성 장면 "${preset.season} · ${preset.ko}"을 쓰고 있어요. 계절, 장소, 시간, 날씨를 고르면 완성 장면이 풀려요.`}
          </StatusBanner>
        )}
        <section id="scene-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="stack">
          <p className="caption" style={{ margin: 0 }}>
            {category.multi ? `여러 개 선택 · ${selected.length}개 선택됨` : '하나만 선택'}
          </p>
          <div className="chip-grid">
            {category.items.map((item) => (
              <OptionCell
                key={item.id}
                label={item.ko}
                selected={selected.includes(item.id)}
                onClick={() => update({ type: 'toggleSceneItem', category: tab, itemId: item.id })}
              />
            ))}
            {category.allowCustom && (
              <button
                type="button"
                className={selected.includes(CUSTOM) ? 'cell' : 'cell cell--custom'}
                aria-pressed={selected.includes(CUSTOM)}
                onClick={() => update({ type: 'toggleSceneItem', category: tab, itemId: CUSTOM })}
              >
                {selected.includes(CUSTOM) ? '✓ 직접 입력' : '+ 직접 입력'}
              </button>
            )}
          </div>
          {category.allowCustom && selected.includes(CUSTOM) && (
            <label className="field-label caption">
              <span>{category.label} 직접 입력</span>
              <input
                className="text-input"
                value={draft.custom[tab] ?? ''}
                placeholder="예: 벚꽃이 핀 언덕"
                onChange={(e) => update({ type: 'setCustom', category: tab, text: e.target.value })}
              />
            </label>
          )}
        </section>

        {conflicts.length > 0 && (
          <StatusBanner tone="info">
            {conflicts.join(' ')} 그대로 두어도 프롬프트는 만들 수 있어요.
          </StatusBanner>
        )}

        <Card label={draft.randomized.length ? '지금까지 고른 장면 · 일부는 랜덤으로 고름' : '지금까지 고른 장면'}>
          <CardLine name="계절" value={findSeason(draft.season)?.ko ?? preset?.season} />
          {SCENE_CATEGORIES.map((c) => (
            <CardLine key={c.id} name={c.label} value={valueText(c.id)} />
          ))}
        </Card>
        <p className="caption" style={{ margin: 0 }}>
          랜덤은 고른 계절은 그대로 두고 어울리는 조합만 골라요. 고른 뒤에도 하나씩 바꿀 수 있어요.
        </p>
        <section className="stack">
          <span className="caption">장면 종류</span>
          <Segmented
            label="장면 종류"
            options={MODES.map((m) => ({ id: m.id, label: m.ko }))}
            value={draft.mode}
            onChange={(mode) => update({ type: 'setMode', mode })}
          />
          <p className="caption" style={{ margin: 0 }}>
            {MODES.find((m) => m.id === draft.mode)!.hint}
          </p>
        </section>
      </div>

      <div className="bottom-bar">
        <LinkButton to="/create/villagers" variant="back">
          이전
        </LinkButton>
        <Button variant="random" className="grow" onClick={() => update({ type: 'applyRandomScene', scene: randomScene(Math.random, draft.season) })}>
          랜덤 조합
        </Button>
        <Button className="grow" onClick={() => navigate('/create/composition')}>
          다음
        </Button>
      </div>
    </main>
  );
}
