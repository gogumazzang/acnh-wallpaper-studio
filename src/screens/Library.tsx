import { LinkButton, TabBar } from '../ui';
import { LeafMark } from './LeafMark';

/** S7 보관함 (이번 단계는 빈 화면만. 저장 기능은 다음 단계) */
export function Library() {
  return (
    <main className="screen">
      <header className="screen-head">
        <h1 className="screen-title">보관함</h1>
      </header>
      <div className="screen-body">
        <div className="card empty">
          <LeafMark />
          <span>아직 저장한 월페이퍼가 없어요</span>
          <span className="caption">프리셋 저장과 기록은 다음 단계에서 연결돼요.</span>
          <LinkButton to="/create/villagers">새 월페이퍼 만들기</LinkButton>
        </div>
      </div>
      <TabBar />
    </main>
  );
}
