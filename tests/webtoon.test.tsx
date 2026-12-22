import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../src/App';
import { emptyFeatures, type Avatar } from '../src/data/samples';
import { findVillager } from '../src/data/villagers';
import { buildWebtoonPrompt, WEBTOONS } from '../src/domain/webtoons';
import { AppStateProvider } from '../src/state/AppState';

const stitches = findVillager('cbr05')!;
const avatar: Avatar = { id: 'a', name: '비밀이름', status: 'draft', features: { ...emptyFeatures(), hair: '빨간 단발' }, isExample: false };
const cut = (story: number, id: string) => WEBTOONS[story].cuts.find((c) => c.id === id)!;

describe('웹툰 프롬프트', () => {
  it('생일 14컷과 크리스마스 8컷이 있고 id가 겹치지 않는다', () => {
    expect(WEBTOONS.map((w) => w.cuts.length)).toEqual([14, 8]);
    WEBTOONS.forEach((w) => expect(new Set(w.cuts.map((c) => c.id)).size).toBe(w.cuts.length));
  });

  it('풍경 컷에는 캐릭터를 넣지 않는다', () => {
    const text = buildWebtoonPrompt([cut(0, 'morning')], stitches, avatar);
    expect(text).toContain('No characters: a pure landscape');
    expect(text).not.toMatch(/Stitches|player character|빨간 단발/);
  });

  it('준비하는 컷에는 주민만 나오고, 산타 컷에는 특징과 산타 옷이 들어간다', () => {
    const prep = buildWebtoonPrompt([cut(0, 'wallpaper')], stitches, avatar);
    expect(prep).toContain('Only Stitches appears');
    expect(prep).not.toContain('빨간 단발');
    const santa = buildWebtoonPrompt([cut(1, 'santa')], stitches, avatar);
    expect(santa).toContain('hair: "빨간 단발"');
    expect(santa).toContain('Santa costume');
    expect(santa).toContain('Output: portrait image (4:5).');
    expect(santa).not.toContain('비밀이름');
  });

  it('전체 복사는 컷마다 그림을 따로 만들라고 적는다', () => {
    const text = buildWebtoonPrompt(WEBTOONS[1].cuts, stitches);
    expect(text).toContain('Create 8 separate images');
    expect(text.match(/^Output:/gm)).toHaveLength(8);
  });
});

describe('웹툰 화면', () => {
  it('홈에서 들어가 웹툰, 주민, 컷을 고르고 복사한다', async () => {
    const user = userEvent.setup();
    render(
      <AppStateProvider>
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <AppRoutes />
        </MemoryRouter>
      </AppStateProvider>,
    );
    await user.click(screen.getByRole('link', { name: '글자 없는 웹툰 (생일 · 크리스마스)' }));
    expect(screen.getByLabelText('주민')).toHaveValue('cbr05');
    await user.click(screen.getByRole('radio', { name: '산타의 크리스마스' }));
    await user.selectOptions(screen.getByLabelText('주민'), 'cat23');
    await user.click(screen.getByRole('button', { name: /2\. 트리 꾸미기/ }));
    expect(within(screen.getByLabelText('컷 프롬프트')).getByText(/Only Raymond appears/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '이 컷 복사' }));
    expect(await screen.findByText(/복사했어요/)).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toContain('gold garland');
    await user.click(screen.getByRole('button', { name: '8컷 모두 복사' }));
    expect(await navigator.clipboard.readText()).toContain('Create 8 separate images');
  });
});
