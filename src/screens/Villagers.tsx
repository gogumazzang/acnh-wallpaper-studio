import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PERSONALITY_OPTIONS,
  SPECIES_OPTIONS,
  VILLAGER_DATA_SOURCE,
  VILLAGER_IMAGE_SOURCE,
  loadVillagers as defaultLoader,
  personalityKo,
  speciesKo,
  type Villager,
} from '../data/villagers';
import { CASTS, MAX_VILLAGERS, VILLAGER_MODES, castHasAvatar, castHasVillagers } from '../domain/options';
import { villagerLimit } from '../domain/sceneDraft';
import { findNoah } from '../data/noah';
import { avatarLabel, AvatarPicker } from './AvatarPicker';
import { PlayerPicker } from './PlayerPicker';
import { useAppState, useDefaultAvatar, useDraft } from '../state/AppState';
import { Button, Placeholder, Segmented, StatusBanner, StepBar } from '../ui';
import { VillagerImage } from './VillagerImage';

/** 한 번에 보여 줄 카드 수 */
const PAGE = 24;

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
  const [species, setSpecies] = useState('');
  const [personality, setPersonality] = useState('');
  const [shown, setShown] = useState(PAGE);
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
        (species === '' || v.species === species) &&
        (personality === '' || v.personality === personality) &&
        (q === '' || v.nameKo.toLowerCase().includes(q) || v.nameEn.toLowerCase().includes(q)),
    );
  }, [all, query, favOnly, species, personality, state.favorites]);
  const filtered = query.trim() !== '' || favOnly || species !== '' || personality !== '';

  function clearFilters() {
    setQuery('');
    setFavOnly(false);
    setSpecies('');
    setPersonality('');
  }

  // 조건이 바뀌면 처음 한 페이지부터 다시 보여 준다
  useEffect(() => setShown(PAGE), [query, favOnly, species, personality]);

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

  const withAvatar = castHasAvatar(draft.cast);
  const withVillagers = castHasVillagers(draft.cast);
  const needsVillager = withVillagers && draft.villagerIds.length === 0;
  // '함께'인데 주민대표가 없으면 주민만 나온다. '주민대표만'일 때만 주민대표가 꼭 필요하다.
  const needsAvatar = draft.cast === 'avatar' && !avatar;
  const canNext = !needsVillager && !needsAvatar;
  const cast = CASTS.find((c) => c.id === draft.cast)!;
  const selectedNames = draft.villagerIds.map((id) => all.find((v) => v.id === id)?.nameKo).filter(Boolean);

  return (
    <main className="screen">
      <header className="screen-head">
        <StepBar current={0} />
        <h1 className="screen-title">누가 나올까요?</h1>
        <Segmented
          label="등장 캐릭터"
          options={CASTS.map((c) => ({ id: c.id, label: c.label }))}
          value={draft.cast}
          onChange={(c) => {
            setLimitHit(false);
            update({ type: 'setCast', cast: c });
          }}
        />
      </header>

      <div className="screen-body">
        {!withVillagers ? (
          <div className="card">
            <span>{cast.hint}</span>
            {withAvatar ? (
              <AvatarChoice />
            ) : (
              <span className="caption">다음 화면에서 장소·시간·날씨를 고르고, 마지막에 화면 비율만 정해요.</span>
            )}
          </div>
        ) : (
          <>
            <span className="caption">{cast.hint}</span>
            {withAvatar && <AvatarChoice />}
            <Segmented
              label="주민 고르는 방식"
              options={VILLAGER_MODES.map((m) => ({ id: m.id, label: m.label }))}
              value={draft.villagerMode}
              onChange={(mode) => {
                setLimitHit(false);
                update({ type: 'setVillagerMode', mode });
              }}
            />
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
              <select
                className={`pill pill-select${species ? ' pill-select--on' : ''}`}
                aria-label="종족"
                value={species}
                onChange={(e) => setSpecies(e.target.value)}
              >
                <option value="">종족 전체</option>
                {SPECIES_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {speciesKo(s)}
                  </option>
                ))}
              </select>
              <select
                className={`pill pill-select${personality ? ' pill-select--on' : ''}`}
                aria-label="성격"
                value={personality}
                onChange={(e) => setPersonality(e.target.value)}
              >
                <option value="">성격 전체</option>
                {PERSONALITY_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {personalityKo(p)}
                  </option>
                ))}
              </select>
              <button type="button" className="pill" aria-pressed={favOnly} onClick={() => setFavOnly((f) => !f)}>
                {favOnly ? '✓ 즐겨찾기만' : '즐겨찾기만'}
              </button>
              {draft.villagerMode === 'random' && (
                <button type="button" className="pill pill--butter" onClick={pickRandom} disabled={all.length === 0}>
                  랜덤으로 고르기
                </button>
              )}
            </div>
            {load.status === 'ready' && (
              <p className="caption" style={{ margin: 0 }} aria-live="polite">
                {filtered ? `${all.length}명 중 ${visible.length}명` : `주민 ${all.length}명`}
              </p>
            )}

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
                  {favOnly && state.favorites.length === 0
                    ? '아직 즐겨찾기한 주민이 없어요. 카드의 ♡를 눌러 추가해요.'
                    : query.trim() !== ''
                      ? `‘${query.trim()}’에 맞는 주민이 없어요. 한국어 또는 영어 이름으로 다시 찾아보세요.`
                      : '조건에 맞는 주민이 없어요. 필터를 바꿔 보세요.'}
                </span>
                {filtered && (
                  <Button variant="back" onClick={clearFilters}>
                    조건 지우기
                  </Button>
                )}
              </div>
            )}

            {load.status === 'ready' && visible.length > 0 && (
              <ul className="villager-grid" style={{ listStyle: 'none', margin: 0, padding: 0 }} aria-label="주민 목록">
                {visible.slice(0, shown).map((v) => {
                  const on = draft.villagerIds.includes(v.id);
                  const fav = state.favorites.includes(v.id);
                  return (
                    <li key={v.id} className={`vcard${on ? ' vcard--on' : ''}`}>
                      <button type="button" className="vcard__select" aria-pressed={on} onClick={() => toggle(v.id)}>
                        <VillagerImage id={v.id} name={v.nameKo} />
                        <span className="vcard__name">{on ? `✓ ${v.nameKo}` : v.nameKo}</span>
                        <span className="vcard__meta">{`${speciesKo(v.species)} · ${personalityKo(v.personality)}`}</span>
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

            {load.status === 'ready' && visible.length > shown && (
              <Button variant="back" block onClick={() => setShown((n) => n + PAGE)}>
                더 보기 ({visible.length - shown}명 남음)
              </Button>
            )}

            {limitHit && <p className="limit-note" role="alert">주민은 {MAX_VILLAGERS}명까지 고를 수 있어요.</p>}
            {draft.villagerMode === 'multiple' && (
              <StatusBanner tone="info">함께 넣는 주민은 {MAX_VILLAGERS}명까지 권장해요. 많을수록 주민끼리 특징이 섞일 위험이 커져요.</StatusBanner>
            )}
            <p className="caption source-note">
              주민 데이터: <a href={VILLAGER_DATA_SOURCE.url} target="_blank" rel="noreferrer">{VILLAGER_DATA_SOURCE.name}</a> (
              {VILLAGER_DATA_SOURCE.license}). {VILLAGER_DATA_SOURCE.rights} {VILLAGER_DATA_SOURCE.koLabelsNote} {VILLAGER_IMAGE_SOURCE.note}
            </p>
          </>
        )}
      </div>

      <div className="bottom-bar">
        <span className="grow body-sm">
          {draft.cast === 'scenery'
            ? '풍경만'
            : [withAvatar && avatar ? avatarLabel(avatar.name) : null, ...(withVillagers ? selectedNames : [])].filter(Boolean).join(' + ') ||
              '주민을 골라 주세요'}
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

/** 주민대표 고르기. 다른 사람이면 저장한 사람과 만들기 링크도 보여 준다 */
function AvatarChoice() {
  const { state } = useAppState();
  const avatar = useDefaultAvatar();
  return (
    <div className="stack">
      <span className="caption">주민대표</span>
      <PlayerPicker />
      {!findNoah(state.defaultAvatarId) && (
        <>
          {state.avatars.length > 1 && <AvatarPicker />}
          <AvatarLine name={avatar?.name} hasPhoto={Boolean(avatar?.photoUrl)} />
        </>
      )}
    </div>
  );
}

/** 주민대표 상태와 사진 올리기 화면으로 가는 링크 (만들기 흐름에서 주민대표 탭을 찾지 않아도 되게) */
function AvatarLine({ name, hasPhoto }: { name?: string; hasPhoto: boolean }) {
  return (
    <span className="caption">
      {name ? `기본 대표: ${name} · 사진 ${hasPhoto ? '있음' : '없음'} · ` : '아직 주민대표가 없어서 고른 주민만 나와요. '}
      <Link to="/avatars" className="text-link" style={{ minHeight: 0, display: 'inline' }}>
        {hasPhoto ? '주민대표 다듬기' : '주민대표 사진 올리기'}
      </Link>
    </span>
  );
}
