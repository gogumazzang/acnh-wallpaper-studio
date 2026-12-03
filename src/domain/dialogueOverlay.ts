/**
 * 대사창 그리기 (2026-12-03 사용자 승인 완성본 기준).
 * 동숲 말풍선 모양: 하늘색 이름표 + 반투명 흰 둥근 상자 + 파란 ▼.
 * AI는 한글을 깨뜨리므로 대사창은 이미지 생성에 넣지 않고 앱이 직접 그린다.
 */
export type DialogueInput = { name: string; lines: string[]; catchphrase: string };

export const DIALOGUE_COLORS = {
  box: 'rgba(255, 253, 246, 0.72)',
  boxEdge: 'rgba(170, 200, 220, 0.9)',
  tag: 'rgba(205, 226, 238, 0.95)',
  tagInk: '#3E5A86',
  ink: '#3F3A36',
  arrow: '#4F86D9',
};

/** 대사 상자에 들어갈 글 목록. 빈 칸은 빼고, 말버릇은 마지막 상자 끝에 새 줄로 붙인다. */
export function dialogueBoxes(d: DialogueInput): string[] {
  const boxes = d.lines.map((l) => l.trim()).filter(Boolean);
  const cp = d.catchphrase.trim();
  if (cp) {
    if (boxes.length === 0) boxes.push(cp);
    else boxes[boxes.length - 1] = `${boxes[boxes.length - 1]}\n${cp}`;
  }
  return boxes;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const ch of [...para]) {
      if (ctx.measureText(line + ch).width > maxWidth && line) {
        // 가능하면 띄어쓰기에서 자른다
        const cut = line.lastIndexOf(' ');
        if (cut > 0) {
          out.push(line.slice(0, cut));
          line = line.slice(cut + 1) + ch;
        } else {
          out.push(line);
          line = ch;
        }
      } else line += ch;
    }
    out.push(line);
  }
  return out;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * 캔버스에 대사창을 그린다. 배경 그림이 있으면 먼저 꽉 차게 그린다.
 * 상자는 위에서 약 25% 지점부터 아래로 쌓는다 (위쪽은 시계 자리).
 */
export function drawDialogue(canvas: HTMLCanvasElement, d: DialogueInput, background?: CanvasImageSource & { width: number; height: number }) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  if (background) {
    const scale = Math.max(W / background.width, H / background.height);
    const bw = background.width * scale;
    const bh = background.height * scale;
    ctx.drawImage(background, (W - bw) / 2, (H - bh) / 2, bw, bh);
  }
  const boxes = dialogueBoxes(d);
  const unit = W / 1000;
  const font = `${Math.round(34 * unit)}px "Gowun Dodum", sans-serif`;
  const x = 105 * unit;
  const w = W - 2 * x;
  const padX = 95 * unit;
  const lineH = 42 * unit;
  let y = H * 0.25;
  for (const text of boxes) {
    ctx.font = font;
    const lines = wrap(ctx, text, w - padX - 80 * unit);
    const h = Math.max(3, lines.length) * lineH + 62 * unit;
    // 상자
    roundRect(ctx, x, y, w, h, 34 * unit);
    ctx.fillStyle = DIALOGUE_COLORS.box;
    ctx.fill();
    ctx.lineWidth = 3 * unit;
    ctx.strokeStyle = DIALOGUE_COLORS.boxEdge;
    ctx.stroke();
    // 이름표
    if (d.name.trim()) {
      ctx.font = `${Math.round(26 * unit)}px "Gowun Dodum", sans-serif`;
      const tw = Math.max(150 * unit, ctx.measureText(d.name.trim()).width + 70 * unit);
      const th = 44 * unit;
      roundRect(ctx, x + 35 * unit, y - th / 2, tw, th, th / 2);
      ctx.fillStyle = DIALOGUE_COLORS.tag;
      ctx.fill();
      ctx.fillStyle = DIALOGUE_COLORS.tagInk;
      ctx.textBaseline = 'middle';
      ctx.fillText(d.name.trim(), x + 35 * unit + 35 * unit, y + 1 * unit);
    }
    // 대사
    ctx.font = font;
    ctx.fillStyle = DIALOGUE_COLORS.ink;
    ctx.textBaseline = 'alphabetic';
    lines.forEach((l, i) => ctx.fillText(l, x + padX, y + 52 * unit + i * lineH + 26 * unit));
    // ▼
    const ax = x + w - 70 * unit;
    const ay = y + h - 60 * unit;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax + 30 * unit, ay);
    ctx.lineTo(ax + 15 * unit, ay + 26 * unit);
    ctx.closePath();
    ctx.fillStyle = DIALOGUE_COLORS.arrow;
    ctx.fill();
    y += h + 38 * unit;
  }
}
