import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FEATURE_KEYS, type Avatar } from '../data/samples';
import { buildAvatarPrompt } from '../domain/avatarPrompt';
import { castHasAvatar } from '../domain/options';
import { useDraft } from '../state/AppState';
import { Button } from '../ui';
import { copyText } from './copyText';

/** S1 마지막 단계: 채운 특징으로 만든 변환 프롬프트를 복사하거나, 이 캐릭터로 배경화면 만들기로 간다 */
export function AvatarPromptCard({ avatar }: { avatar: Avatar }) {
  const { draft, update } = useDraft();
  const navigate = useNavigate();
  const prompt = buildAvatarPrompt(avatar);
  // 특징을 고치면 복사했다는 안내가 사라지도록, 복사한 글을 기억해 비교한다
  const [copied, setCopied] = useState<{ text: string; ok: boolean } | null>(null);
  const status = copied?.text === prompt ? copied : null;
  const ready = FEATURE_KEYS.some((k) => avatar.features[k.id].trim() !== '');
  const disabledReason = '특징을 한 칸 이상 채우면 쓸 수 있어요';

  function onMakeWallpaper() {
    // 고른 주민이 있으면 그대로 두고, 없으면 주민대표만 나오게 해서 바로 다음으로 갈 수 있게 한다
    if (!castHasAvatar(draft.cast) || draft.villagerIds.length === 0) update({ type: 'setCast', cast: 'avatar' });
    navigate('/create/villagers');
  }

  return (
    <section className="card stack" aria-labelledby="avatar-prompt-title">
      <span id="avatar-prompt-title" className="caption">
        변환 프롬프트 (캐릭터 그림 1장)
      </span>
      {ready && (
        <>
          <p className="body-sm" style={{ margin: 0 }}>
            복사해서 그림을 만드는 채팅에 캐릭터 사진과 함께 붙여 주세요.
          </p>
          <p className="pblock__text avatar-prompt" aria-label="변환 프롬프트">
            {prompt}
          </p>
        </>
      )}
      <Button
        block
        disabled={!ready}
        disabledReason={disabledReason}
        onClick={async () => setCopied({ text: prompt, ok: await copyText(prompt) })}
      >
        변환 프롬프트 복사
      </Button>
      <p className="copy-status" role="status">
        {status?.ok === true && '✓ 복사했어요. 사진도 함께 붙여 주세요.'}
        {status?.ok === false && '복사하지 못했어요. 프롬프트를 길게 눌러 직접 복사해 주세요.'}
      </p>
      <Button block variant="back" disabled={!ready} onClick={onMakeWallpaper}>
        이 캐릭터로 배경화면 만들기
      </Button>
    </section>
  );
}
