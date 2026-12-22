import { useAppState } from '../state/AppState';
import { Pill } from '../ui';

/** 이름을 비워 두어도 고를 수 있게 보여 주는 이름 */
export const avatarLabel = (name: string) => name.trim() || '이름 없음';

/** 저장한 주민대표 중 지금 쓸 한 명을 고른다 */
export function AvatarPicker() {
  const { state, dispatch } = useAppState();
  return (
    <div className="row-wrap" role="group" aria-label="주민대표 고르기">
      {state.avatars.map((a) => (
        <Pill
          key={a.id}
          label={avatarLabel(a.name)}
          selected={a.id === state.defaultAvatarId}
          onClick={() => dispatch({ type: 'setDefaultAvatar', avatarId: a.id })}
        />
      ))}
    </div>
  );
}
