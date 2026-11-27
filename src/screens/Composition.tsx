import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ACTIONS, COMPOSITIONS, POSITIONS, RATIOS, SIZES } from '../domain/options';
import { CUSTOM } from '../domain/sceneDraft';
import { getFrameLayout } from '../domain/layout';
import { useDraft } from '../state/AppState';
import { Button, LinkButton, Pill, Segmented, StepBar } from '../ui';

const FIRST_ACTIONS = 5;

/** S4 상호작용·구도 */
export function Composition() {
  const navigate = useNavigate();
  const { draft, update } = useDraft();
  const [showAll, setShowAll] = useState(false);
  const actions = showAll ? ACTIONS : ACTIONS.slice(0, FIRST_ACTIONS);
  const frame = getFrameLayout(draft.ratio, draft.size, draft.position);
  const frameWidth = 140;
  const frameHeight = Math.round((frameWidth * frame.ratioH) / frame.ratioW);

  return (
    <main className="screen">
      <header className="screen-head">
        <StepBar current={2} />
        <h1 className="screen-title">무엇을 하고, 어디에 둘까요?</h1>
      </header>
      <div className="screen-body">
        <section className="stack" aria-labelledby="action-title">
          <span id="action-title" className="caption">
            행동 · 하나만 선택
          </span>
          <div className="row-wrap">
            {actions.map((a) => (
              <Pill key={a.id} label={a.ko} selected={draft.actionId === a.id} onClick={() => update({ type: 'setAction', id: a.id })} />
            ))}
            <Pill label="직접 입력" selected={draft.actionId === CUSTOM} onClick={() => update({ type: 'setAction', id: CUSTOM })} />
            <button type="button" className="pill pill--butter" onClick={() => setShowAll((s) => !s)} aria-expanded={showAll}>
              {showAll ? '접기' : `더보기 +${ACTIONS.length - FIRST_ACTIONS}`}
            </button>
          </div>
          {draft.actionId === CUSTOM && (
            <label className="field-label caption">
              <span>행동 직접 입력</span>
              <input
                className="text-input"
                value={draft.actionCustom}
                placeholder="예: 함께 연을 날리기"
                onChange={(e) => update({ type: 'setActionCustom', text: e.target.value })}
              />
            </label>
          )}
        </section>

        <div className="comp-layout">
          <div
            className="frame"
            style={{ height: frameHeight }}
            role="img"
            aria-label={`구도 안내 도형: ${frame.warning ?? '시계 영역과 겹치지 않아요'}`}
          >
            {frame.clockZone > 0 && (
              <div className="frame__clock" style={{ height: `${frame.clockZone * 100}%` }}>
                시계 영역
                <br />
                (비워 둠)
              </div>
            )}
            <div className="frame__horizon" style={{ top: '62%' }} />
            <div
              className={`frame__char${frame.warning ? ' frame__char--warn' : ''}`}
              style={{
                left: `${frame.box.x * 100}%`,
                top: `${frame.box.y * 100}%`,
                width: `${frame.box.w * 100}%`,
                height: `${frame.box.h * 100}%`,
              }}
            >
              캐릭터 자리
            </div>
          </div>
          <div className="comp-controls">
            <span className="caption">비율</span>
            <div className="pill-row">
              {RATIOS.map((r) => (
                <Pill key={r.id} label={r.label} selected={draft.ratio === r.id} onClick={() => update({ type: 'setRatio', ratio: r.id })} />
              ))}
            </div>
            <span className="caption">위치</span>
            <div className="pill-row">
              {POSITIONS.map((p) => (
                <Pill key={p.id} label={p.label} selected={draft.position === p.id} onClick={() => update({ type: 'setPosition', position: p.id })} />
              ))}
            </div>
            <span className="caption">구도</span>
            <div className="pill-row">
              {COMPOSITIONS.map((c) => (
                <Pill key={c.id} label={c.label} selected={draft.composition === c.id} onClick={() => update({ type: 'setComposition', composition: c.id })} />
              ))}
            </div>
          </div>
        </div>

        {frame.warning && (
          <p className="limit-note" role="alert">
            {frame.warning}
          </p>
        )}

        <section className="stack">
          <span className="caption">캐릭터 크기</span>
          <Segmented
            label="캐릭터 크기"
            options={SIZES.map((s) => ({ id: s.id, label: s.label }))}
            value={draft.size}
            onChange={(size) => update({ type: 'setSize', size })}
          />
        </section>
        <p className="caption" style={{ margin: 0 }}>
          왼쪽 도형은 그림이 아니라 배치 안내예요. 이미지 생성이 연결되면 현재·10%·15%·20% 축소 결과를 나란히 비교할 수 있어요.
        </p>
      </div>
      <div className="bottom-bar">
        <LinkButton to="/create/scene" variant="back">
          이전
        </LinkButton>
        <Button className="grow" onClick={() => navigate('/create/prompt')}>
          미리보기
        </Button>
      </div>
    </main>
  );
}
