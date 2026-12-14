import { LinkButton, TabBar } from '../ui';
import { LeafMark } from './LeafMark';
import { useDefaultAvatar } from '../state/AppState';

/** S0 홈 */
export function Home() {
  const avatar = useDefaultAvatar();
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
          {!avatar && (
            <p className="caption" style={{ margin: 0 }}>
              아직 주민대표가 없어요. 사진 1장으로 시작해요.
            </p>
          )}
        </div>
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
