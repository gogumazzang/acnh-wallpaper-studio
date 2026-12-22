import { useNavigate } from 'react-router-dom';
import { castHasCharacters } from '../domain/options';
import { PRESETS, type ScenePreset } from '../domain/presets';
import { LinkButton, TabBar } from '../ui';
import { LeafMark } from './LeafMark';
import { useDefaultAvatar, useDraft } from '../state/AppState';

/** S0 홈 */
export function Home() {
  const avatar = useDefaultAvatar();
  const navigate = useNavigate();
  const { update } = useDraft();

  /** 풍경은 바로 비율을 고르고, 함께하는 장면은 누가 나올지부터 확인한다 */
  function start(preset: ScenePreset) {
    update({ type: 'applyPreset', id: preset.id });
    navigate(castHasCharacters(preset.cast) ? '/create/villagers' : '/create/composition');
  }
  return (
    <main className="screen">
      <header className="screen-head">
        <h1 className="screen-title">Wallpaper Studio</h1>
        <p className="body-sm" style={{ margin: 0, color: 'var(--ink-soft)' }}>
          좋아하는 주민과 장면을 골라 월페이퍼 프롬프트를 만들어요.
        </p>
        <span className="status-badge status-badge--off">이미지 생성 미연결 · 프롬프트까지 만들 수 있어요</span>
      </header>
      <div className="screen-body">
        <div className="home-hero">
          <LinkButton to="/create/villagers" className="btn--block">
            새 월페이퍼 만들기
          </LinkButton>
          <LinkButton to="/painting" variant="back" className="btn--block">
            Canva 그림 → 수채화 엽서 (GPT용)
          </LinkButton>
          <LinkButton to="/webtoon" variant="back" className="btn--block">
            글자 없는 웹툰 (생일 · 크리스마스)
          </LinkButton>
          {!avatar && (
            <p className="caption" style={{ margin: 0 }}>
              아직 주민대표가 없어요. 사진 1장으로 시작해요.
            </p>
          )}
        </div>
        <section className="stack" aria-labelledby="preset-title">
          <h2 id="preset-title" className="section-title">
            완성 장면으로 시작
          </h2>
          <p className="caption" style={{ margin: 0 }}>
            장면을 고르면 폰, 잠금 화면, 태블릿, PC 크기에 맞춰 글을 만들어요.
          </p>
          <div className="preset-grid">
            {PRESETS.map((p) => (
              <button key={p.id} type="button" className="preset-card" onClick={() => start(p)}>
                <span className="preset-card__title">{`${p.season} · ${p.ko}`}</span>
                <span className="caption">{p.hint}</span>
              </button>
            ))}
          </div>
        </section>
        <section className="stack" aria-labelledby="recent-title">
          <h2 id="recent-title" className="section-title">
            최근 월페이퍼
          </h2>
          <div className="card empty">
            <LeafMark />
            <span>아직 만든 월페이퍼가 없어요</span>
            <span className="caption">이미지 생성이 연결되면 만든 결과가 여기에 모여요.</span>
          </div>
        </section>
      </div>
      <TabBar />
    </main>
  );
}
