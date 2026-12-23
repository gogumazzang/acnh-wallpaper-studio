import { NOAHS, findNoah } from '../data/noah';
import { useAppState } from '../state/AppState';
import { Pill } from '../ui';

/** 주민대표를 여자 노아 / 남자 노아 / 다른 사람 중에 고른다 */
export function PlayerPicker() {
  const { state, dispatch } = useAppState();
  const other = !findNoah(state.defaultAvatarId);
  return (
    <div className="row-wrap" role="group" aria-label="주민대표">
      {NOAHS.map((n) => (
        <Pill key={n.id} label={n.name} selected={n.id === state.defaultAvatarId} onClick={() => dispatch({ type: 'setDefaultAvatar', avatarId: n.id })} />
      ))}
      <Pill
        label="다른 사람"
        selected={other}
        onClick={() => {
          if (!other) dispatch({ type: 'setDefaultAvatar', avatarId: state.avatars[0]?.id ?? null });
        }}
      />
    </div>
  );
}
