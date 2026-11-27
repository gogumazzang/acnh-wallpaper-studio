import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadVillagers as defaultLoader, type Villager } from '../data/samples';
import { MAX_VILLAGERS, VILLAGER_MODES } from '../domain/options';
import { villagerLimit } from '../domain/sceneDraft';
import { useAppState, useDefaultAvatar, useDraft } from '../state/AppState';
import { Button, Placeholder, Segmented, StatusBanner, StepBar } from '../ui';

type LoadState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; villagers: Villager[] };

/** S2 주민 선택 */
export function Villagers({ loader = defaultLoader }: { loader?: () => Promise<Villager[]> }) {
  const navigate = useNavigate();
  const { state, dispatch } = useAppState();
  const { draft, update } = useDraft();
  const avatar = useDefaultAvatar();
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [query, setQuery] = useState('');
  const [favOnly, setFavOnly] = useState(false);
  const [limitHit, setLimitHit] = useState(false);

  const fetchList = useCallback(() => {
    setLoad({ status: 'loading' });
    loader()
      .then((villagers) => setLoad({ status: 'ready', villagers }))
      .catch(() => setLoad({ status: 'error' }));
  }, [loader]);

  useEffect(() => fetchList(), [fetchList]);

  const limit = villagerLimit(draft.villagerMode);
  const all = load.status === 'ready' ? load.villagers : [];
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter(
      (v) =>
        (!favOnly || state.favorites.includes(v.id)) &&
        (q === '' || v.nameKo.toLowerCase().includes(q) || v.nameEn.toLowerCase().includes(q)),
    );
  }, [all, query, favOnly, state.favorites]);

  function toggle(id: string) {
    const selected = draft.villagerIds.includes(id);
    if (!selected && limit > 1 && draft.villagerIds.length >= limit) {
      setLimitHit(true);
      return;
    }
    setLimitHit(false);
    update({ type: 'toggleVillager', id });
  }

  function pickRandom() {
    if (all.length === 0) return;
    const shuffled = [...all].sort(() => Math.random() - 0.5);
    const count = 1 + Math.floor(Math.random() * 2);
    update({ type: 'setVillagers', ids: shuffled.slice(0, count).map((v) => v.id) });
  }

  const needsVillager = draft.villagerMode !== 'avatarOnly' && draft.villagerIds.length === 0;
  const needsAvatar = draft.villagerMode === 'avatarOnly' && !avatar;
  const canNext = !needsVillager && !needsAvatar;
  const selectedNames = all.filter((v) => draft.villagerIds.includes(v.id)).map((v) => v.nameKo);

  return (
    <main className="screen">
      <header className="screen-head">
        <StepBar current={0} />
        <h1 className="screen-title">누구와 함께할까요?</h1>
        <Segmented
          label="주민 선택 방식"
          options={VILLAGER_MODES.map((m) => ({ id: m.id, label: m.label }))}
          value={draft.villagerMode}
          onChange={(mode) => {
            setLimitHit(false);
            update({ type: 'setVillagerMode', mode });
          }}
        />
      </header>

      <div className="screen-body">
        {draft.villagerMode === 'avatarOnly' ? (
          <div className="card">
            <span>주민대표만 월페이퍼에 넣어요.</span>
            <span className="caption">{avatar ? `기본 대표: ${avatar.name}` : '아직 주민대표가 없어요. 주민대표 탭에서 먼저 만들어 주세요.'}</span>
          </div>
        ) : (
          <>
            <label className="field-label caption">
              <span>주민 검색</span>
              <input
                className="text-input"
                type="search"
                placeholder="한국어 또는 영어 이름"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <div className="row-wrap">
              <button type="button" className="pill" disabled title="주민 데이터 연결 후 사용할 수 있어요">
                종족 ▾
              </button>
              <button type="button" className="pill" disabled title="주민 데이터 연결 후 사용할 수 있어요">
                성격 ▾
              </button>
              <button type="button" className="pill" aria-pressed={favOnly} onClick={() => setFavOnly((f) => !f)}>
                {favOnly ? '✓ 즐겨찾기만' : '즐겨찾기만'}
              </button>
              {draft.villagerMode === 'random' && (
                <button type="button" className="pill pill--butter" onClick={pickRandom} disabled={all.length === 0}>
                  랜덤으로 고르기
                </button>
              )}
            </div>
            <p className="caption" style={{ margin: 0 }}>
              종족·성격 필터는 주민 데이터 연결 후 사용할 수 있어요. 아래는 예시 카드예요.
            </p>

            {load.status === 'loading' && (
              <div className="villager-grid" aria-busy="true" aria-label="주민 목록을 불러오는 중">
                {[0, 1, 2].map((i) => (
                  <Placeholder key={i} kind="loading" text="불러오는 중" />
                ))}
              </div>
            )}

            {load.status === 'error' && (
              <StatusBanner
                tone="warn"
                action={
                  <Button variant="primary" onClick={fetchList}>
                    다시 시도
                  </Button>
                }
              >
                주민 목록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
              </StatusBanner>
            )}

            {load.status === 'ready' && visible.length === 0 && (
              <div className="card empty">
                <span>
                  {favOnly && query.trim() === ''
                    ? '아직 즐겨찾기한 주민이 없어요. 카드의 ♡를 눌러 추가해요.'
                    : `‘${query.trim()}’에 맞는 주민이 없어요. 한국어 또는 영어 이름으로 다시 찾아보세요.`}
                </span>
                {query && (
                  <Button variant="back" onClick={() => setQuery('')}>
                    검색어 지우기
                  </Button>
                )}
              </div>
            )}

            {load.status === 'ready' && visible.length > 0 && (
              <ul className="villager-grid" style={{ listStyle: 'none', margin: 0, padding: 0 }} aria-label="주민 목록">
                {visible.map((v) => {
                  const on = draft.villagerIds.includes(v.id);
                  const fav = state.favorites.includes(v.id);
                  return (
                    <li key={v.id} className={`vcard${on ? ' vcard--on' : ''}`}>
                      <button type="button" className="vcard__select" aria-pressed={on} onClick={() => toggle(v.id)}>
                        <Placeholder kind={v.imageState === 'failed' ? 'fail' : 'image'} />
                        <span className="vcard__name">{on ? `✓ ${v.nameKo}` : v.nameKo}</span>
                        <span className="vcard__meta">{v.imageState === 'failed' ? '예시: 로딩 실패 상태' : '종족 · 성격'}</span>
                      </button>
                      <button
                        type="button"
                        className="vcard__fav"
                        aria-pressed={fav}
                        aria-label={`${v.nameKo} 즐겨찾기`}
                        onClick={() => dispatch({ type: 'toggleFavorite', villagerId: v.id })}
                      >
                        {fav ? '♥' : '♡'}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {limitHit && <p className="limit-note" role="alert">주민은 {MAX_VILLAGERS}명까지 고를 수 있어요.</p>}
            {draft.villagerMode === 'multiple' && (
              <StatusBanner tone="info">함께 넣는 주민은 {MAX_VILLAGERS}명까지 권장해요. 많을수록 주민끼리 특징이 섞일 위험이 커져요.</StatusBanner>
            )}
          </>
        )}
      </div>

      <div className="bottom-bar">
        <span className="grow body-sm">
          {avatar ? '나의 대표' : '대표 없음'}
          {draft.villagerMode !== 'avatarOnly' && selectedNames.length > 0 ? ` + ${selectedNames.join(', ')}` : ''}
        </span>
        <Button
          disabled={!canNext}
          disabledReason={needsAvatar ? '주민대표가 필요해요' : '주민을 1명 이상 골라 주세요'}
          onClick={() => navigate('/create/scene')}
        >
          다음
        </Button>
      </div>
    </main>
  );
}
