import { useMemo, useState } from 'react';
import { VILLAGERS } from '../data/villagers';
import { buildPrompt, koreanSummary } from '../domain/buildPrompt';
import { useDefaultAvatar, useDraft } from '../state/AppState';
import { Button, LinkButton, StatusBanner, StepBar } from '../ui';
import { Link } from 'react-router-dom';
import { castHasCharacters } from '../domain/options';
import { DialogueMaker } from './DialogueMaker';
import { copyText } from './copyText';

type CopyState = 'idle' | 'done' | 'failed';

/** S5 프롬프트 미리보기 */
export function PromptPreview() {
  const { draft } = useDraft();
  const avatar = useDefaultAvatar();
  const ctx = useMemo(() => ({ avatar, villagers: VILLAGERS }), [avatar]);
  const build = useMemo(() => buildPrompt(draft, ctx), [draft, ctx]);
  const summary = useMemo(() => koreanSummary(draft, ctx), [draft, ctx]);
  const [copy, setCopy] = useState<CopyState>('idle');
  const showDialogue = draft.layout === 'dialogue' && castHasCharacters(draft.cast);
  const dialogue = useMemo(
    () => ({ ...draft.dialogue, name: draft.dialogue.name.trim() || (VILLAGERS.find((v) => v.id === draft.villagerIds[0])?.nameKo ?? '') }),
    [draft.dialogue, draft.villagerIds],
  );

  async function onCopy() {
    setCopy((await copyText(build.fullText)) ? 'done' : 'failed');
  }

  return (
    <main className="screen">
      <header className="screen-head">
        <StepBar current={3} />
        <h1 className="screen-title">프롬프트 미리보기</h1>
      </header>
      <div className="screen-body">
        <section className="card" aria-label="고른 내용 요약">
          <span className="caption">고른 내용</span>
          <span className="body-sm">{summary}</span>
          <Link to="/create/scene" className="text-link">
            수정
          </Link>
        </section>

        <StatusBanner tone="warn">이미지 생성은 아직 연결되지 않았어요. 아래 프롬프트를 복사해 다른 도구에서 쓸 수 있어요.</StatusBanner>

        <section className="card" aria-label="프롬프트">
          {build.blocks.map((b) => (
            <div key={b.key} className="pblock">
              <span className={`pblock__tag pblock__tag--${b.key}`}>{b.label}</span>
              <p className="pblock__text">{b.text}</p>
            </div>
          ))}
        </section>

        {build.notes.length > 0 && (
          <section aria-label="알아 둘 점">
            <span className="caption">알아 둘 점</span>
            <ul className="notes">
              {build.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </section>
        )}

        <Button block onClick={onCopy}>
          프롬프트 복사
        </Button>
        <p className="copy-status" role="status" aria-live="polite">
          {copy === 'done' && '✓ 복사했어요'}
          {copy === 'failed' && '복사하지 못했어요. 프롬프트를 길게 눌러 직접 복사해 주세요.'}
        </p>
        {showDialogue && <DialogueMaker dialogue={dialogue} />}
        <section className="card stack" aria-label="다음 순서">
          <span className="caption">다음 순서 (선택)</span>
          <p className="body-sm" style={{ margin: 0 }}>Canva로 그림을 만든 뒤, 수채화 엽서로 바꾸고 싶으면 이어서 해요.</p>
          <LinkButton to="/painting" variant="back">
            Canva 그림 → 수채화 엽서 (GPT용)
          </LinkButton>
        </section>
      </div>
      <div className="bottom-bar">
        <LinkButton to="/create/composition" variant="back">
          이전
        </LinkButton>
        <Button variant="back" className="grow" disabled disabledReason="다음 단계에서 연결해요">
          프리셋 저장
        </Button>
        <Button className="grow" disabled disabledReason="이미지 API 연결 후 사용 가능">
          이미지 생성
        </Button>
      </div>
    </main>
  );
}
