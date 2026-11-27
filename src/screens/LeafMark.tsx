/** 빈 화면용 자체 제작 장식 (잎사귀 1개). 외부·게임 자산 아님. */
export function LeafMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M10 38C10 20 22 9 40 8c0 18-11 30-28 30z" fill="var(--leaf)" />
      <path d="M12 36C20 27 27 20 34 14" fill="none" stroke="var(--leaf-deep)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
