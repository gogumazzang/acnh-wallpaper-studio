import { HOLIDAYS, SEASONS } from '../domain/options';
import { findPreset } from '../domain/presets';
import { useDraft } from '../state/AppState';
import { OptionCell } from '../ui';

/** 계절이나 특별한 날 하나를 고른다. 완성 장면을 쓰는 중이면 그 장면의 계절이 골라져 보인다 */
export function SeasonPicker() {
  const { draft, update } = useDraft();
  const presetSeason = SEASONS.find((s) => s.ko === findPreset(draft.presetId)?.season)?.id;
  const now = draft.season ?? presetSeason;
  const rows = [
    { label: '계절', className: 'season-row', items: SEASONS },
    { label: '특별한 날', className: 'holiday-row', items: HOLIDAYS },
  ];
  return (
    <>
      {rows.map((r) => (
        <div key={r.label} className={r.className} role="group" aria-label={r.label}>
          {r.items.map((s) => (
            <OptionCell key={s.id} label={s.ko} selected={now === s.id} onClick={() => update({ type: 'setSeason', season: s.id })} />
          ))}
        </div>
      ))}
    </>
  );
}
