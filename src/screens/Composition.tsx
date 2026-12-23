import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BASE_ACTIONS, SEASON_ACTIONS, CHOCO_BOXES, VALENTINE_ACTIONS, COMPOSITIONS, EXPRESSIONS, ICON_SIDES, LAYOUTS, POSITIONS, RATIOS, SIZES, castHasCharacters } from '../domain/options';
import { VILLAGERS } from '../data/villagers';
import { castCount } from '../domain/buildPrompt';
import { POSES } from '../domain/poses';
import { CUSTOM } from '../domain/sceneDraft';
import { getFrameLayout } from '../domain/layout';
import { SeasonPicker } from './SeasonPicker';
import { useDefaultAvatar, useDraft } from '../state/AppState';
import { Button, LinkButton, Pill, Segmented, StepBar } from '../ui';

const FIRST_ACTIONS = 5;

/** S4 상호작용·구도 */
export function Composition() {
  const navigate = useNavigate();
  const { draft, update } = useDraft();
  const [showAll, setShowAll] = useState(false);
  const actions = showAll ? BASE_ACTIONS : BASE_ACTIONS.slice(0, FIRST_ACTIONS);
  const withChars = castHasCharacters(draft.cast);
  const canPose = castCount(draft, Boolean(useDefaultAvatar())) >= 2;
  // 1명이면 혼자 할 수 있는 포즈만 보여 준다
  const poses = canPose ? POSES : POSES.filter((p) => p.solo);
  const frame = getFrameLayout(draft.ratio, draft.size, draft.position);
  const warning = withChars ? frame.warning : undefined;
  const frameWidth = 140;
  const frameHeight = Math.round((frameWidth * frame.ratioH) / frame.ratioW);
  const firstName = VILLAGERS.find((v) => v.id === draft.villagerIds[0])?.nameKo ?? '';

  return (
    <main className="screen">
      <header className="screen-head">
        <StepBar current={2} />
        <h1 className="screen-title">{withChars ? '무엇을 하고, 어디에 둘까요?' : '어떤 화면 비율로 담을까요?'}</h1>
      </header>
      <div className="screen-body">
        {draft.presetId && (
          <section className="stack">
            <span className="caption">계절 · 바꿔도 완성 장면은 그대로예요</span>
            <SeasonPicker />
          </section>
        )}
        {!withChars && <p className="caption" style={{ margin: 0 }}>풍경만 만들기라서 행동·캐릭터 크기·위치·구도는 고르지 않아요. 카메라는 앞 장면 화면에서 골라요.</p>}
        {withChars && (
          <section className="stack">
            <span className="caption">그림 구성</span>
            <Segmented
              label="그림 구성"
              options={LAYOUTS.map((l) => ({ id: l.id, label: l.label }))}
              value={draft.layout}
              onChange={(layout) => update({ type: 'setLayout', layout })}
            />
            <p className="caption" style={{ margin: 0 }}>
              {LAYOUTS.find((l) => l.id === draft.layout)!.hint}
            </p>
            {draft.layout === 'story4' && (
              <div className="stack">
                {draft.panels.map((t, i) => (
                  <label key={i} className="field-label caption">
                    <span>{`${i + 1}컷 장면`}</span>
                    <input
                      className="text-input"
                      value={t}
                      placeholder={['예: 패치가 눈사람을 만들어요', '예: 손이 시려서 호호 불어요', '예: 장갑을 선물 받아요', '예: 집에서 장갑을 말리며 감사 편지를 써요'][i]}
                      onChange={(e) => update({ type: 'setPanel', index: i, text: e.target.value })}
                    />
                  </label>
                ))}
              </div>
            )}
            {draft.layout === 'dialogue' && (
              <div className="stack">
                <label className="field-label caption">
                  <span>이름표</span>
                  <input
                    className="text-input"
                    value={draft.dialogue.name}
                    placeholder={`비우면 ${firstName || '첫 주민 이름'}`}
                    onChange={(e) => update({ type: 'setDialogueName', text: e.target.value })}
                  />
                </label>
                {draft.dialogue.lines.map((t, i) => (
                  <label key={i} className="field-label caption">
                    <span>{`대사 ${i + 1}`}</span>
                    <textarea
                      className="text-input"
                      rows={3}
                      value={t}
                      placeholder="줄을 바꾸면 대사창에서도 줄이 바뀌어요"
                      onChange={(e) => update({ type: 'setDialogueLine', index: i, text: e.target.value })}
                    />
                  </label>
                ))}
                <label className="field-label caption">
                  <span>말버릇 · 마지막 대사 끝에 붙여요</span>
                  <input
                    className="text-input"
                    value={draft.dialogue.catchphrase}
                    placeholder="예: 그런거죠"
                    onChange={(e) => update({ type: 'setCatchphrase', text: e.target.value })}
                  />
                </label>
              </div>
            )}
          </section>
        )}
        {withChars && (
          <section className="stack">
            <span className="caption">표정 · 하나만 선택</span>
            <div className="row-wrap">
              {EXPRESSIONS.map((e) => (
                <Pill key={e.id} label={e.ko} selected={draft.expression === e.id} onClick={() => update({ type: 'setExpression', id: e.id })} />
              ))}
            </div>
          </section>
        )}
        {withChars && (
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
                {showAll ? '접기' : `더보기 +${BASE_ACTIONS.length - FIRST_ACTIONS}`}
              </button>
            </div>
            <span className="caption">계절 놀이</span>
            <div className="row-wrap" role="group" aria-label="계절 놀이">
              {SEASON_ACTIONS.map((a) => (
                <Pill key={a.id} label={`${a.season} · ${a.ko}`} selected={draft.actionId === a.id} onClick={() => update({ type: 'setAction', id: a.id })} />
              ))}
            </div>
            <span className="caption">함께하는 포즈</span>
            <div className="row-wrap" role="group" aria-label="함께하는 포즈">
              {poses.map((p) => (
                <Pill key={p.id} label={p.ko} selected={draft.actionId === p.id} onClick={() => update({ type: 'setAction', id: p.id })} />
              ))}
            </div>
            {!canPose && (
              <p className="caption" style={{ margin: 0 }}>
                주민대표와 주민을 합쳐 2명 이상 고르면 포즈 {POSES.length}가지를 모두 쓸 수 있어요.
              </p>
            )}
            {draft.actionId && VALENTINE_ACTIONS.includes(draft.actionId) && (
              <>
                <span className="caption">초콜릿 상자 · 하나만 선택</span>
                <div className="row-wrap" role="group" aria-label="초콜릿 상자">
                  {CHOCO_BOXES.map((b) => (
                    <Pill key={b.id} label={b.ko} selected={draft.chocoBox === b.id} onClick={() => update({ type: 'setChocoBox', id: b.id })} />
                  ))}
                </div>
              </>
            )}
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
        )}

        <div className="comp-layout">
          <div
            className="frame"
            style={{ height: frameHeight }}
            role="img"
            aria-label={`구도 안내 도형: ${withChars ? warning ?? '시계 영역과 겹치지 않아요' : '캐릭터 없이 풍경만'}`}
          >
            {frame.clockZone > 0 && (
              <div className="frame__clock" style={{ height: `${frame.clockZone * 100}%` }}>
                시계 영역
                <br />
                (비워 둠)
              </div>
            )}
            {draft.ratio === 'pc' && (draft.iconSide === 'left' || draft.iconSide === 'both') && (
              <div className="frame__icons" style={{ left: 0, width: draft.iconSide === 'both' ? '25%' : '50%' }}>아이콘</div>
            )}
            {draft.ratio === 'pc' && (draft.iconSide === 'right' || draft.iconSide === 'both') && (
              <div className="frame__icons" style={{ right: 0, width: draft.iconSide === 'both' ? '25%' : '50%' }}>아이콘</div>
            )}
            <div className="frame__horizon" style={{ top: '62%' }} />
            {withChars && (
            <div
              className={`frame__char${warning ? ' frame__char--warn' : ''}`}
              style={{
                left: `${frame.box.x * 100}%`,
                top: `${frame.box.y * 100}%`,
                width: `${frame.box.w * 100}%`,
                height: `${frame.box.h * 100}%`,
              }}
            >
              캐릭터 자리
            </div>
            )}
          </div>
          <div className="comp-controls">
            <span className="caption">비율</span>
            <div className="pill-row">
              {RATIOS.map((r) => (
                <Pill key={r.id} label={r.label} selected={draft.ratio === r.id} onClick={() => update({ type: 'setRatio', ratio: r.id })} />
              ))}
            </div>
            {draft.ratio === 'pc' && (
              <>
                <span className="caption">비워 둘 아이콘 자리</span>
                <div className="pill-row" role="group" aria-label="비워 둘 아이콘 자리">
                  {ICON_SIDES.map((s) => (
                    <Pill key={s.id} label={s.label} selected={draft.iconSide === s.id} onClick={() => update({ type: 'setIconSide', side: s.id })} />
                  ))}
                </div>
              </>
            )}
            {withChars && (
              <>
                <span className="caption">위치</span>
                <div className="pill-row">
                  {POSITIONS.map((p) => (
                    <Pill key={p.id} label={p.label} selected={draft.position === p.id} onClick={() => update({ type: 'setPosition', position: p.id })} />
                  ))}
                </div>
              </>
            )}
            {withChars && (
              <>
                <span className="caption">구도</span>
                <div className="pill-row">
                  {COMPOSITIONS.map((c) => (
                    <Pill key={c.id} label={c.label} selected={draft.composition === c.id} onClick={() => update({ type: 'setComposition', composition: c.id })} />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {warning && (
          <p className="limit-note" role="alert">
            {warning}
          </p>
        )}

        {withChars && (
          <section className="stack">
            <span className="caption">캐릭터 크기</span>
            <Segmented
              label="캐릭터 크기"
              options={SIZES.map((s) => ({ id: s.id, label: s.label }))}
              value={draft.size}
              onChange={(size) => update({ type: 'setSize', size })}
            />
          </section>
        )}
        <p className="caption" style={{ margin: 0 }}>
          {withChars
            ? '왼쪽 도형은 그림이 아니라 배치 안내예요. 이미지 생성이 연결되면 현재·10%·15%·20% 축소 결과를 나란히 비교할 수 있어요.'
            : '왼쪽 도형은 그림이 아니라 비율 안내예요. 모바일 비율에서는 위쪽 시계 영역을 단순하게 비워 둬요.'}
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
