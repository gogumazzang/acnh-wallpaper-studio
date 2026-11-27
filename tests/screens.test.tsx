import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../src/App';
import { SAMPLE_VILLAGERS, type Villager } from '../src/data/samples';
import { Villagers } from '../src/screens/Villagers';
import { AppStateProvider } from '../src/state/AppState';

/** 카드 선택 버튼 (즐겨찾기 버튼 제외) */
const pickName = (nameKo: string) => new RegExp(`${nameKo}(?! 즐겨찾기)`);

function renderAt(path: string, ui = <AppRoutes />) {
  return render(
    <AppStateProvider>
      <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>{ui}</MemoryRouter>
    </AppStateProvider>,
  );
}

describe('화면 이동', () => {
  it('홈 → 주민 → 장면 → 구도 → 미리보기 순서로 이동한다', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.click(screen.getByRole('link', { name: '새 월페이퍼 만들기' }));
    expect(screen.getByRole('heading', { name: '누구와 함께할까요?' })).toBeInTheDocument();

    // 주민을 고르기 전에는 다음으로 갈 수 없고, 이유를 보여 준다
    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
    expect(screen.getByText('주민을 1명 이상 골라 주세요')).toBeInTheDocument();

    await user.click(await screen.findByRole('button', { name: pickName(SAMPLE_VILLAGERS[0].nameKo) }));
    await user.click(screen.getByRole('button', { name: '다음' }));
    expect(screen.getByRole('heading', { name: '어떤 장면일까요?' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '해변' }));
    expect(screen.getByRole('button', { name: '✓ 해변' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: '다음' }));
    expect(screen.getByRole('heading', { name: '무엇을 하고, 어디에 둘까요?' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '미리보기' }));
    expect(screen.getByRole('heading', { name: '프롬프트 미리보기' })).toBeInTheDocument();
    expect(screen.getByText(/a sandy beach/i)).toBeInTheDocument();
  });

  it('하단 탭으로 보관함과 주민대표 화면에 간다', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.click(screen.getByRole('link', { name: '보관함' }));
    expect(screen.getByText('아직 저장한 월페이퍼가 없어요')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: '주민대표' }));
    expect(screen.getByRole('heading', { name: '주민대표' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '변환하기 (연결 필요)' })).toBeDisabled();
  });
});

describe('주민 목록 상태', () => {
  it('불러오기 실패 → 다시 시도 → 목록 표시', async () => {
    const user = userEvent.setup();
    const loader = vi
      .fn<() => Promise<Villager[]>>()
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce(SAMPLE_VILLAGERS);
    renderAt('/create/villagers', <Villagers loader={loader} />);
    expect(screen.getByLabelText('주민 목록을 불러오는 중')).toBeInTheDocument();
    expect(await screen.findByText(/주민 목록을 불러오지 못했어요/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(await screen.findByRole('list', { name: '주민 목록' })).toBeInTheDocument();
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it('검색 결과가 없으면 빈 상태와 검색어 지우기를 보여 준다', async () => {
    const user = userEvent.setup();
    renderAt('/create/villagers', <Villagers loader={() => Promise.resolve(SAMPLE_VILLAGERS)} />);
    await screen.findByRole('list', { name: '주민 목록' });
    await user.type(screen.getByRole('searchbox'), '없는이름');
    expect(screen.getByText(/에 맞는 주민이 없어요/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '검색어 지우기' }));
    expect(screen.getByRole('list', { name: '주민 목록' })).toBeInTheDocument();
  });

  it('4번째 주민을 고르면 한도 안내를 보여 준다', async () => {
    const user = userEvent.setup();
    renderAt('/create/villagers', <Villagers loader={() => Promise.resolve(SAMPLE_VILLAGERS)} />);
    await screen.findByRole('list', { name: '주민 목록' });
    for (const v of SAMPLE_VILLAGERS.slice(0, 4)) await user.click(screen.getByRole('button', { name: pickName(v.nameKo), pressed: false }));
    expect(screen.getByRole('alert')).toHaveTextContent('3명까지');
    expect(screen.getAllByRole('button', { pressed: true }).filter((b) => b.className.includes('vcard__select'))).toHaveLength(3);
  });
});

describe('프롬프트 미리보기', () => {
  it('복사 버튼은 클립보드에 전체 프롬프트를 넣고, 생성·저장은 막혀 있다', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    renderAt('/create/prompt');
    await user.click(screen.getByRole('button', { name: '프롬프트 복사' }));
    expect(await screen.findByText('✓ 복사했어요')).toBeInTheDocument();
    expect(writeText.mock.calls[0][0]).toContain('Animal Crossing');
    expect(screen.getByRole('button', { name: '이미지 생성' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '프리셋 저장' })).toBeDisabled();
  });
});
