import { useState } from 'react';
import { FEATURE_KEYS, type FeatureKey } from '../data/samples';
import { FEATURE_REQUEST_TEXT, parseFeatures } from '../domain/photoFeatures';
import { Button } from '../ui';
import { copyText } from './copyText';

/** S1 사진에서 특징 읽기: 부탁글 복사 → AI 채팅에 사진과 함께 붙이기 → 답 붙여 넣기 */
export function FeatureReader({ onRead }: { onRead: (features: Record<FeatureKey, string>) => void }) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'done' | 'failed'>('idle');
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState('');

  async function onCopy() {
    setCopyStatus((await copyText(FEATURE_REQUEST_TEXT)) ? 'done' : 'failed');
  }

  function onFill() {
    const { features, filled, missing } = parseFeatures(answer);
    if (filled === 0) {
      setResult('특징을 찾지 못했어요. "눈 모양: …"처럼 적힌 답을 통째로 붙여 넣어 주세요.');
      return;
    }
    onRead(features);
    setAnswer('');
    setResult(
      `✓ ${FEATURE_KEYS.length}칸 중 ${filled}칸을 채웠어요. 아래에서 고칠 수 있어요.` +
        (missing.length ? ` 비어 있는 칸: ${missing.join(', ')}` : ''),
    );
  }

  return (
    <section className="card stack" aria-labelledby="reader-title">
      <span id="reader-title" className="caption">
        사진에서 특징 읽기
      </span>
      <p className="body-sm" style={{ margin: 0 }}>
        ① 부탁글을 복사해요. ② Claude나 ChatGPT 채팅에 사진과 함께 붙여 보내요. ③ 받은 답을 아래에 붙여 넣어요.
      </p>
      <Button block onClick={onCopy}>
        특징 읽기 부탁글 복사
      </Button>
      <p className="copy-status" role="status">
        {copyStatus === 'done' && '✓ 복사했어요. 사진과 함께 채팅에 붙여 주세요.'}
        {copyStatus === 'failed' && '복사하지 못했어요. 아래 글을 길게 눌러 직접 복사해 주세요.'}
      </p>
      {copyStatus === 'failed' && (
        <textarea className="text-input reader-text" readOnly rows={6} aria-label="특징 읽기 부탁글" value={FEATURE_REQUEST_TEXT} />
      )}
      <textarea
        className="text-input reader-text"
        rows={4}
        aria-label="받은 답 붙여 넣기"
        placeholder="받은 답을 여기에 붙여 넣어 주세요"
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
      />
      <Button block disabled={answer.trim() === ''} disabledReason="받은 답을 붙여 넣으면 누를 수 있어요" onClick={onFill}>
        특징 칸 채우기
      </Button>
      <span className="caption">누르면 {FEATURE_KEYS.length}칸이 모두 이 답으로 바뀌어요.</span>
      <p className="copy-status" role="status">
        {result}
      </p>
    </section>
  );
}
