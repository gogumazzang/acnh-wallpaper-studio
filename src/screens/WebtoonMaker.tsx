import { useState } from 'react';
import { findVillager, VILLAGERS } from '../data/villagers';
import { buildWebtoonPrompt, WEBTOONS, type WebtoonId } from '../domain/webtoons';
import { useAppState, useDefaultAvatar } from '../state/AppState';
import { Button, LinkButton, Segmented, TabBar } from '../ui';
import { findNoah } from '../data/noah';
import { AvatarPicker } from './AvatarPicker';
import { PlayerPicker } from './PlayerPicker';
import { copyText } from './copyText';

const STITCHES = 'cbr05';
const VILLAGERS_BY_NAME = [...VILLAGERS].sort((a, b) => a.nameKo.localeCompare(b.nameKo, 'ko'));

/** 글자 없는 웹툰: 컷마다 그림 만드는 글을 복사한다 */
export function WebtoonMaker() {
  const avatar = useDefaultAvatar();
  const { state } = useAppState();
  const isNoah = Boolean(findNoah(state.defaultAvatarId));
  const [webtoonId, setWebtoonId] = useState<WebtoonId>('birthday');
  const [cutId, setCutId] = useState<string | null>(null);
  const [villagerId, setVillagerId] = useState(STITCHES);
  // 고른 것이 바뀌면 복사했다는 안내가 사라지도록, 복사한 글을 기억해 비교한다
  const [copied, setCopied] = useState<{ text: string; ok: boolean } | null>(null);

  const webtoon = WEBTOONS.find((w) => w.id === webtoonId) ?? WEBTOONS[0];
  const cut = webtoon.cuts.find((c) => c.id === cutId) ?? webtoon.cuts[0];
  const villager = findVillager(villagerId) ?? VILLAGERS[0];
  const cutText = buildWebtoonPrompt([cut], villager, avatar);
  const allText = buildWebtoonPrompt(webtoon.cuts, villager, avatar);
  const status = copied && (copied.text === cutText || copied.text === allText) ? copied : null;

  const copy = async (text: string) => setCopied({ text, ok: await copyText(text) });

  return (
    <main className="screen">
      <header className="screen-head">
        <h1 className="screen-title">글자 없는 웹툰</h1>
        <p className="body-sm" style={{ margin: 0, color: 'var(--ink-soft)' }}>
          주민이 준비하고 주민대표가 주인공인 세로 웹툰이에요. 말풍선과 효과음은 없어요.
        </p>
      </header>
      <div className="screen-body">
        <Segmented
          label="웹툰"
          options={WEBTOONS.map((w) => ({ id: w.id, label: w.ko }))}
          value={webtoon.id}
          onChange={(id) => {
            setWebtoonId(id);
            setCutId(null);
          }}
        />
        <p className="caption" style={{ margin: 0 }}>
          {webtoon.hint} · {webtoon.cuts.length}컷
        </p>

        <section className="card stack" aria-label="나오는 캐릭터">
          <span className="caption">주인공 (주민대표)</span>
          <PlayerPicker />
          {!isNoah && (
            <>
              {avatar ? <AvatarPicker /> : <span className="body-sm">아직 만든 사람이 없어요. 특징을 적어 두면 글에 함께 들어가요.</span>}
              <LinkButton to="/avatars" variant="back">
                {avatar ? '주민대표 추가하거나 고치기' : '주민대표 만들기'}
              </LinkButton>
            </>
          )}
          <label className="feature-row">
            <span>주민</span>
            <select className="webtoon-select" value={villager.id} onChange={(e) => setVillagerId(e.target.value)}>
              {VILLAGERS_BY_NAME.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.nameKo}
                </option>
              ))}
            </select>
          </label>
        </section>

        <section className="stack" aria-labelledby="cuts-title">
          <h2 id="cuts-title" className="section-title">
            컷 고르기
          </h2>
          <div className="preset-grid">
            {webtoon.cuts.map((c, i) => (
              <button key={c.id} type="button" className="preset-card" aria-pressed={c.id === cut.id} onClick={() => setCutId(c.id)}>
                <span className="preset-card__title">{`${c.id === cut.id ? '✓ ' : ''}${i + 1}. ${c.ko}`}</span>
                <span className="caption">{c.ratio}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="card" aria-label="컷 프롬프트">
          <span className="caption">{cut.ko} 프롬프트</span>
          <p className="pblock__text avatar-prompt">{cutText}</p>
        </section>

        <Button block onClick={() => copy(cutText)}>
          이 컷 복사
        </Button>
        <Button block variant="back" onClick={() => copy(allText)}>
          {`${webtoon.cuts.length}컷 모두 복사`}
        </Button>
        <p className="copy-status" role="status">
          {status?.ok === true && '✓ 복사했어요. 캐릭터 사진도 함께 붙여 주세요.'}
          {status?.ok === false && '복사하지 못했어요. 프롬프트를 길게 눌러 직접 복사해 주세요.'}
        </p>

        <section className="card stack" aria-label="쓰는 방법">
          <span className="caption">쓰는 방법</span>
          <ol className="notes">
            <li>복사한 글을 그림 만드는 채팅에 캐릭터 사진과 함께 붙여요.</li>
            <li>한 컷씩 만들면 캐릭터가 더 잘 닮아요.</li>
            <li>다 만든 컷은 번호 순서대로 위에서 아래로 이어 붙여요.</li>
          </ol>
        </section>
      </div>
      <TabBar />
    </main>
  );
}
