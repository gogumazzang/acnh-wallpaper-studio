import { useState } from 'react';
import { FEATURE_KEYS } from '../data/samples';
import { newAvatar, useAppState } from '../state/AppState';
import { FeatureReader } from './FeatureReader';
import { Button, Placeholder, StatusBanner, TabBar } from '../ui';

/** S1 주민대표 관리 */
export function Avatars() {
  const { state, dispatch, avatarsSaved } = useAppState();
  const avatar = state.avatars.find((a) => a.id === state.defaultAvatarId) ?? state.avatars[0];
  const [confirmReset, setConfirmReset] = useState(false);

  const filledCount = avatar ? FEATURE_KEYS.filter((k) => avatar.features[k.id].trim() !== '').length : 0;

  function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    // 다른 화면에 다녀와도 사진이 보이도록, 주소는 사진을 바꾸거나 비울 때만 정리한다
    if (avatar) {
      if (avatar.photoUrl) URL.revokeObjectURL(avatar.photoUrl);
      dispatch({ type: 'setAvatarPhoto', avatarId: avatar.id, photoUrl: url });
    } else dispatch({ type: 'addAvatar', avatar: newAvatar(url) });
  }

  function onReset() {
    if (!avatar) return;
    if (avatar.photoUrl) URL.revokeObjectURL(avatar.photoUrl);
    dispatch({ type: 'removeAvatar', avatarId: avatar.id });
    setConfirmReset(false);
  }

  return (
    <main className="screen">
      <header className="screen-head">
        <h1 className="screen-title">주민대표</h1>
        <p className="body-sm" style={{ margin: 0, color: 'var(--ink-soft)' }}>
          캐릭터의 특징을 적어 두면 프롬프트에 그대로 들어가요.
        </p>
      </header>
      <div className="screen-body">
        <StatusBanner tone="warn">
          사진만 올리면 특징이 저절로 채워지지 않아요. ‘사진에서 특징 읽기’를 쓰거나 칸에 직접 적어 주세요.
        </StatusBanner>

        {avatar ? (
          <section className="card avatar-card" aria-label="기본 주민대표">
            <Placeholder kind="not-generated" shape="round" text="변환 전" />
            <div className="avatar-card__info">
              <span className="avatar-card__name">{avatar.name}</span>
              <span className="caption">
                사진 {avatar.photoUrl ? '1장' : '없음'} · 특징 {FEATURE_KEYS.length}개 중 {filledCount}개 입력
              </span>
            </div>
            <span className={`badge badge--${avatar.status}`}>{avatar.status === 'approved' ? '승인됨' : '초안'}</span>
          </section>
        ) : (
          <div className="card empty">
            <span>아직 주민대표가 없어요. 사진 1장으로 시작해요.</span>
            <span className="caption">주민대표 없이 주민만, 풍경만 만들어도 괜찮아요.</span>
            <label className="photo-pick">
              <span className="btn btn--primary" aria-hidden="true">
                사진 올리기
              </span>
              <input className="visually-hidden" type="file" accept="image/*" aria-label="주민대표 사진 올리기" onChange={onPhoto} />
            </label>
            <Button variant="back" onClick={() => dispatch({ type: 'addAvatar', avatar: newAvatar() })}>
              사진 없이 특징만 입력하기
            </Button>
          </div>
        )}

        {avatar && (
          <>
            <h2 className="section-title">대표 다듬기</h2>
            <div className="mini-steps" aria-label="주민대표 만들기 단계">
              <span className={avatar.photoUrl ? 'on' : 'off'}>{avatar.photoUrl ? '✓ ' : '① '}사진</span>
              <span className={filledCount > 0 ? 'on' : 'off'}>{filledCount > 0 ? '✓ ' : '② '}특징 적기</span>
              <span className="off">③ 변환·승인</span>
            </div>

            <label className="photo-pick">
              {avatar.photoUrl ? (
                <img className="photo-preview" src={avatar.photoUrl} alt="올린 원본 사진" />
              ) : null}
              {/* 눌러야 하는 곳임이 보이도록 버튼 모양으로 표시 (실제 입력은 아래 숨은 파일 선택) */}
              <span className="btn btn--primary" aria-hidden="true">
                {avatar.photoUrl ? '사진 바꾸기' : '사진 올리기'}
              </span>
              <span className="caption">
                {avatar.photoUrl ? '새로 고침하면 사진이 지워져요. 다시 올려 주세요.' : '얼굴이 정면으로 잘 보이는 밝은 사진 1장'}
              </span>
              <input className="visually-hidden" type="file" accept="image/*" aria-label="주민대표 사진 올리기" onChange={onPhoto} />
            </label>
            <p className="caption" style={{ margin: 0 }}>
              {avatarsSaved
                ? '적은 특징은 이 브라우저에 저장돼서 새로 고침해도 남아요. 사진은 저장하지 않고, 앱이 어디로도 보내지 않아요.'
                : '이 브라우저에서는 특징을 저장할 수 없어서 새로 고침하면 지워져요. 사진도 저장하지 않아요.'}
            </p>

            {/* 다른 사람의 캐릭터를 만들 때 앞사람 특징이 섞이지 않게 */}
            <section className="card stack" aria-label="다른 캐릭터로 바꾸기">
              {confirmReset ? (
                <>
                  <p className="body-sm" style={{ margin: 0 }}>
                    지금 사진과 적은 특징이 모두 지워지고 되돌릴 수 없어요. 비울까요?
                  </p>
                  <div className="row-wrap">
                    <Button variant="back" onClick={() => setConfirmReset(false)}>
                      그대로 두기
                    </Button>
                    <Button onClick={onReset}>모두 비우기</Button>
                  </div>
                </>
              ) : (
                <>
                  <span className="caption">다른 분의 캐릭터를 만들 때는 먼저 비워 주세요. 앞 캐릭터의 특징이 섞이지 않아요.</span>
                  <Button variant="back" onClick={() => setConfirmReset(true)}>
                    비우고 새로 시작하기
                  </Button>
                </>
              )}
            </section>

            <FeatureReader key={avatar.id} onRead={(features) => dispatch({ type: 'setFeatures', avatarId: avatar.id, features })} />

            <section className="card" aria-labelledby="features-title">
              <span id="features-title" className="caption">
                지켜야 할 특징{avatar.isExample ? ' · 예시 값' : ''} (프롬프트에 그대로 들어가요)
              </span>
              {FEATURE_KEYS.map((k) => (
                <label key={k.id} className="feature-row">
                  <span>{k.ko}</span>
                  <input
                    value={avatar.features[k.id]}
                    placeholder="직접 적을 수 있어요"
                    onChange={(e) => dispatch({ type: 'updateFeature', avatarId: avatar.id, key: k.id, value: e.target.value })}
                  />
                </label>
              ))}
            </section>

            <div className="convert-box">
              <Placeholder kind="not-generated" shape="wide" text="아직 변환되지 않았어요" />
              <Button disabled block disabledReason="사진 변환은 이미지 API 연결 후 사용할 수 있어요.">
                변환하기 (연결 필요)
              </Button>
            </div>
          </>
        )}
      </div>
      <TabBar />
    </main>
  );
}
