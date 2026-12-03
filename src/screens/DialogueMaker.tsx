import { useEffect, useRef, useState } from 'react';
import { dialogueBoxes, drawDialogue, type DialogueInput } from '../domain/dialogueOverlay';
import { Button } from '../ui';

/** Canva 결과가 9:16으로 나오므로 기본 크기는 1080×1920 */
const DEFAULT_SIZE = { w: 1080, h: 1920 };

type Bg = HTMLImageElement | null;

function download(canvas: HTMLCanvasElement, name: string) {
  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = name;
  a.click();
}

/** S5 대사창: 미리보기 + 배경 그림 고르기(선택) + PNG 저장. 그림은 기기 안에서만 처리하고 올리지 않는다. */
export function DialogueMaker({ dialogue }: { dialogue: DialogueInput }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [bg, setBg] = useState<Bg>(null);
  const [fontReady, setFontReady] = useState(false);
  const empty = dialogueBoxes(dialogue).length === 0;

  useEffect(() => {
    let alive = true;
    const f = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (f?.load) f.load('30px "Gowun Dodum"').finally(() => alive && setFontReady(true));
    else setFontReady(true);
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const c = ref.current;
    if (!c || !c.getContext) return;
    c.width = bg ? bg.naturalWidth : DEFAULT_SIZE.w;
    c.height = bg ? bg.naturalHeight : DEFAULT_SIZE.h;
    try {
      drawDialogue(c, dialogue, bg ?? undefined);
    } catch {
      /* 캔버스를 못 쓰는 환경(테스트 등) */
    }
  }, [dialogue, bg, fontReady]);

  function onFile(file?: File) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => setBg(img);
    img.src = url;
  }

  function save(withBg: boolean) {
    const c = ref.current;
    if (!c) return;
    if (withBg) return download(c, 'wallpaper-dialogue.png');
    const only = document.createElement('canvas');
    only.width = c.width;
    only.height = c.height;
    drawDialogue(only, dialogue);
    download(only, 'dialogue-boxes.png');
  }

  return (
    <section className="card stack" aria-label="대사창">
      <span className="caption">대사창 · 앱이 직접 그려요</span>
      <p className="body-sm" style={{ margin: 0 }}>
        AI는 한글을 깨뜨려서, 배경 그림은 위쪽을 비워 만들고 대사창은 여기서 겹쳐요. 배경 그림은 이 기기 안에서만 쓰고 어디에도 올리지 않아요.
      </p>
      <div className="dialogue-preview">
        <canvas ref={ref} aria-label="대사창 미리보기" />
      </div>
      <label className="field-label caption">
        <span>배경 그림 고르기 (선택)</span>
        <input type="file" accept="image/*" onChange={(e) => onFile(e.target.files?.[0])} />
      </label>
      {empty && <p className="caption" style={{ margin: 0 }}>앞 화면에서 대사를 한 칸 이상 적어 주세요.</p>}
      <div className="row-wrap">
        <Button variant="back" disabled={empty} onClick={() => save(false)}>
          대사창만 PNG
        </Button>
        <Button disabled={empty || !bg} disabledReason={bg ? undefined : '배경 그림을 고르면 쓸 수 있어요'} onClick={() => save(true)}>
          배경과 합친 PNG
        </Button>
      </div>
    </section>
  );
}
