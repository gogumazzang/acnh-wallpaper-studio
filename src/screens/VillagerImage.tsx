import { useState } from 'react';
import { SHOW_VILLAGER_ICONS, villagerIconUrl } from '../data/villagers';
import { Placeholder } from '../ui';

/**
 * 주민 아이콘. 개인용 화면 표시만 한다 (라이선스 B: 이용 허락 미확인 Nintendo 이미지).
 * 앱에 저장하거나 내려받지 않고, 외부 주소에서 바로 불러온다. 실패하면 이름으로 표시하는 자리로 바꾼다.
 */
export function VillagerImage({ id, name }: { id: string; name: string }) {
  const [state, setState] = useState<'loading' | 'ok' | 'failed'>('loading');
  if (!SHOW_VILLAGER_ICONS) return <Placeholder kind="image" text={name} />;
  if (state === 'failed') return <Placeholder kind="fail" />;
  return (
    <div className={`vimg${state === 'ok' ? ' vimg--ok' : ''}`}>
      {state === 'loading' && <Placeholder kind="image" text="불러오는 중" />}
      <img
        src={villagerIconUrl(id)}
        alt={name}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        draggable={false}
        onLoad={() => setState('ok')}
        onError={() => setState('failed')}
      />
    </div>
  );
}
