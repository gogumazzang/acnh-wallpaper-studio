import { useMemo, useState } from 'react';
import {
  buildPaintingPrompt,
  PAINTING_ORIENTATIONS,
  PAINTING_SEASONS,
  PAINTING_STYLES,
  randomSeason,
  type PaintingSeason,
  type PaintingOrientation,
  type PaintingStyle,
} from '../domain/paintingPrompt';
import { Button, Segmented, TabBar } from '../ui';
import { copyText } from './copyText';

type CopyState = 'idle' | 'done' | 'failed';

/** 사진 → 수채화 엽서: ChatGPT에 사진과 함께 붙여 넣을 프롬프트를 만든다 */
export function PhotoToPainting() {
  const [orientation, setOrientation] = useState<PaintingOrientation>('landscape');
  const [style, setStyle] = useState<PaintingStyle>('watercolor');
  const [season, setSeason] = useState<PaintingSeason>('keep');
  const [copy, setCopy] = useState<CopyState>('idle');
  const text = useMemo(() => buildPaintingPrompt({ orientation, style, season }), [orientation, style, season]);

  async function onCopy() {
    setCopy((await copyText(text)) ? 'done' : 'failed');
  }

  return (
    <main className="screen">
      <header className="screen-head">
        <h1 className="screen-title">수채화 엽서로 바꾸기</h1>
        <p className="body-sm" style={{ margin: 0, color: 'var(--ink-soft)' }}>
          Canva로 먼저 만든 배경 그림을 ChatGPT에서 부드러운 그림 엽서로 바꿔요.
        </p>
      </header>
      <div className="screen-body">
        <p className="caption" style={{ margin: 0 }}>
          순서: ① Canva로 배경 그림 만들기 → ② 여기서 프롬프트 복사 → ③ ChatGPT에서 엽서로 바꾸기
        </p>
        <section className="card stack" aria-label="고르기">
          <span className="caption">방향</span>
          <Segmented label="방향" options={PAINTING_ORIENTATIONS} value={orientation} onChange={(v) => { setOrientation(v); setCopy('idle'); }} />
          <span className="caption">느낌</span>
          <Segmented label="느낌" options={PAINTING_STYLES} value={style} onChange={(v) => { setStyle(v); setCopy('idle'); }} />
          <span className="caption">계절</span>
          <Segmented label="계절" options={PAINTING_SEASONS} value={season} onChange={(v) => { setSeason(v); setCopy('idle'); }} />
          <Button variant="random" onClick={() => { setSeason(randomSeason()); setCopy('idle'); }}>
            계절 아무거나
          </Button>
          <span className="caption">계절을 바꾸면 나무·풀·땅·하늘만 바뀌고, 캐릭터와 물건 모양은 그대로 두라고 적어요.</span>
          <span className="caption">포근한 손그림 느낌 · 번진 물감 · 연한 파스텔 · 종이 질감 · 구도 그대로 · 글자 없음은 늘 들어가요.</span>
        </section>

        <section className="card" aria-label="GPT용 프롬프트">
          <span className="caption">GPT용 프롬프트</span>
          <p className="pblock__text" style={{ whiteSpace: 'pre-line' }}>
            {text}
          </p>
        </section>

        <Button block onClick={onCopy}>
          프롬프트 복사
        </Button>
        <p className="copy-status" role="status" aria-live="polite">
          {copy === 'done' && '✓ 복사했어요'}
          {copy === 'failed' && '복사하지 못했어요. 프롬프트를 길게 눌러 직접 복사해 주세요.'}
        </p>

        <section className="card stack" aria-label="쓰는 방법">
          <span className="caption">쓰는 방법</span>
          <ol className="notes">
            <li>먼저 Canva로 배경 그림을 만들고 내려받아요. (홈 → 새 월페이퍼 만들기)</li>
            <li>ChatGPT를 열고 Canva에서 만든 그림을 올려요.</li>
            <li>복사한 프롬프트를 붙여 넣고 보내요.</li>
            <li>캐릭터 얼굴이나 무늬가 달라졌으면 "캐릭터는 원래 그림 그대로"라고 한 번 더 말해요.</li>
          </ol>
        </section>
      </div>
      <TabBar />
    </main>
  );
}
