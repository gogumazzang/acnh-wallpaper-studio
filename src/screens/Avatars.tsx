import { useEffect, useRef } from 'react';
import { FEATURE_KEYS } from '../data/samples';
import { newAvatar, useAppState } from '../state/AppState';
import { Button, Placeholder, StatusBanner, TabBar } from '../ui';

/** S1 주민대표 관리 */
export function Avatars() {
  const { state, dispatch } = useAppState();
  const avatar = state.avatars.find((a) => a.id === state.defaultAvatarId) ?? state.avatars[0];
  const urls = useRef<string[]>([]);

  // 화면을 떠날 때 임시 미리보기 주소 정리
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const filledCount = avatar ? FEATURE_KEYS.filter((k) => avatar.features[k.id].trim() !== '').length : 0;

  function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    urls.current.push(url);
    if (avatar) dispatch({ type: 'setAvatarPhoto', avatarId: avatar.id, photoUrl: url });
    else dispatch({ type: 'addAvatar', avatar: newAvatar(url) });
  }

  return (
    <main className="screen">
      <header className="screen-head">
        <h1 className="screen-title">주민대표</h1>
        <p className="body-sm" style={{ margin: 0, color: 'var(--ink-soft)' }}>
          사진으로 내 캐릭터를 만들고, 승인한 모습을 모든 월페이퍼에 그대로 써요.
        </p>
      </header>
      <div className="screen-body">
        <StatusBanner tone="warn">
          이미지 API가 아직 연결되지 않았어요. 사진 올리기와 특징 입력은 지금 할 수 있고, 변환은 연결 후 가능해요.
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
              <span className={filledCount > 0 ? 'on' : 'off'}>{filledCount > 0 ? '✓ ' : '② '}특징 확인</span>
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
              사진은 이 기기 화면에서만 보여요. 이번 단계에서는 저장하거나 어디로도 보내지 않아요.
            </p>

            <section className="card" aria-labelledby="features-title">
              <span id="features-title" className="caption">
                지켜야 할 특징{avatar.isExample ? ' · 예시 값' : ''} (프롬프트에 그대로 들어가요)
              </span>
              {FEATURE_KEYS.map((k) => (
                <label key={k.id} className="feature-row">
                  <span>{k.ko}</span>
                  <input
                    value={avatar.features[k.id]}
                    placeholder="미입력"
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
