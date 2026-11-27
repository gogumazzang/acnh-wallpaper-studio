import { RATIOS, type PositionId, type RatioId, type SizeId } from './options';

/** 0~1 비율 좌표. 왼쪽 위가 (0,0). */
export type Box = { x: number; y: number; w: number; h: number };

export type FrameLayout = {
  ratioW: number;
  ratioH: number;
  /** 위쪽 시계 영역 비율 (0이면 없음) */
  clockZone: number;
  /** 캐릭터 자리 */
  box: Box;
  /** 시계 영역과 겹치면 안내 문구 */
  warning?: string;
};

/** 캐릭터 자리의 세로 크기(프레임 높이 대비). 가로는 프레임 모양에 맞춰 계산한다. */
const SIZE_HEIGHT: Record<SizeId, number> = { small: 0.22, medium: 0.34, large: 0.52 };

/** 캐릭터 자리의 세로 중심(프레임 높이 대비) */
const POSITION_CENTER: Record<PositionId, { cx: number; cy: number }> = {
  center: { cx: 0.5, cy: 0.5 },
  lower: { cx: 0.5, cy: 0.7 },
  left: { cx: 0.28, cy: 0.62 },
  right: { cx: 0.72, cy: 0.62 },
  inscene: { cx: 0.62, cy: 0.66 },
};

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

/**
 * 구도 안내 도형 계산. 그림이 아니라 배치 안내용이다.
 * 캐릭터 자리는 실제 화면에서 대략 가로:세로 = 1:1.2 모양이 되도록 맞추고, 프레임 밖으로 나가지 않게 한다.
 */
export function getFrameLayout(ratio: RatioId, size: SizeId, position: PositionId): FrameLayout {
  const r = RATIOS.find((x) => x.id === ratio)!;
  const h = SIZE_HEIGHT[size];
  // 화면상 가로 = h * (ratioH/ratioW) / 1.2 (프레임 폭 대비)
  const w = clamp((h * r.h) / r.w / 1.2, 0.2, 0.9);
  const { cx, cy } = POSITION_CENTER[position];
  const x = clamp(cx - w / 2, 0.02, 0.98 - w);
  const y = clamp(cy - h / 2, 0.02, 0.98 - h);
  const box = { x, y, w, h };
  const overlap = r.clockZone > 0 && y < r.clockZone;
  return {
    ratioW: r.w,
    ratioH: r.h,
    clockZone: r.clockZone,
    box,
    warning: overlap ? '캐릭터 자리가 시계 영역과 겹쳐요. 위치를 아래로 옮기거나 크기를 줄여 보세요.' : undefined,
  };
}
