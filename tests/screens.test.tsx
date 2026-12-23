import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../src/App';
import { VILLAGERS, type Villager } from '../src/data/villagers';
import { Villagers } from '../src/screens/Villagers';
import { AppStateProvider } from '../src/state/AppState';

/** n번째 주민 카드의 선택 버튼 (즐겨찾기 버튼 제외) */
const cards = () => within(screen.getByRole('list', { name: '주민 목록' })).queryAllByRole('listitem');
const cardButton = (n: number) => within(cards()[n]).getAllByRole('button')[0];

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
    expect(screen.getByRole('heading', { name: '누가 나올까요?' })).toBeInTheDocument();

    // 주민을 고르기 전에는 다음으로 갈 수 없고, 이유를 보여 준다
    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
    expect(screen.getByText('주민을 1명 이상 골라 주세요')).toBeInTheDocument();

    await screen.findByRole('list', { name: '주민 목록' });
    await user.click(cardButton(0));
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
    await user.click(screen.getByRole('button', { name: '다른 사람' }));
    // 다른 사람은 아직 없어서 변환 버튼 대신 시작 안내가 보인다
    expect(screen.getByRole('button', { name: '사진 없이 특징만 입력하기' })).toBeInTheDocument();
  });
});

describe('누가 나올까요', () => {
  it('풍경만을 고르면 주민 없이 넘어가고, 구도 화면에서 캐릭터 설정을 숨긴다', async () => {
    const user = userEvent.setup();
    renderAt('/create/villagers');
    await user.click(screen.getByRole('radio', { name: '풍경만' }));
    expect(screen.queryByRole('textbox', { name: '주민 검색' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '다음' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: '다음' }));
    await user.click(screen.getByRole('button', { name: '다음' }));
    expect(screen.getByRole('heading', { name: '어떤 화면 비율로 담을까요?' })).toBeInTheDocument();
    expect(screen.queryByText('행동 · 하나만 선택')).not.toBeInTheDocument();
    expect(screen.queryByRole('radiogroup', { name: '캐릭터 크기' })).not.toBeInTheDocument();
    expect(screen.queryByText('캐릭터 자리')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '미리보기' }));
    expect(screen.getByText(/No characters: a pure landscape/)).toBeInTheDocument();
  });

  it('주민만을 고르면 주민 고르는 방식이 보이고, 1명 이상 골라야 넘어간다', async () => {
    const user = userEvent.setup();
    renderAt('/create/villagers');
    await user.click(screen.getByRole('radio', { name: '주민만' }));
    expect(screen.getByRole('radiogroup', { name: '주민 고르는 방식' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
    await screen.findByRole('list', { name: '주민 목록' });
    await user.click(cardButton(0));
    expect(screen.getByRole('button', { name: '다음' })).toBeEnabled();
  });
});

describe('주민 목록 상태', () => {
  it('불러오기 실패 → 다시 시도 → 목록 표시', async () => {
    const user = userEvent.setup();
    const loader = vi
      .fn<() => Promise<Villager[]>>()
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce(VILLAGERS);
    renderAt('/create/villagers', <Villagers loader={loader} />);
    expect(screen.getByLabelText('주민 목록을 불러오는 중')).toBeInTheDocument();
    expect(await screen.findByText(/주민 목록을 불러오지 못했어요/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(await screen.findByRole('list', { name: '주민 목록' })).toBeInTheDocument();
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it('검색 결과가 없으면 빈 상태와 검색어 지우기를 보여 준다', async () => {
    const user = userEvent.setup();
    renderAt('/create/villagers', <Villagers loader={() => Promise.resolve(VILLAGERS)} />);
    await screen.findByRole('list', { name: '주민 목록' });
    await user.type(screen.getByRole('searchbox'), '없는이름');
    expect(screen.getByText(/에 맞는 주민이 없어요/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '조건 지우기' }));
    expect(screen.getByRole('list', { name: '주민 목록' })).toBeInTheDocument();
  });

  it('4번째 주민을 고르면 한도 안내를 보여 준다', async () => {
    const user = userEvent.setup();
    renderAt('/create/villagers', <Villagers loader={() => Promise.resolve(VILLAGERS)} />);
    await screen.findByRole('list', { name: '주민 목록' });
    for (const n of [0, 1, 2, 3]) await user.click(cardButton(n));
    expect(screen.getByRole('alert')).toHaveTextContent('3명까지');
    expect(screen.getAllByRole('button', { pressed: true }).filter((b) => b.className.includes('vcard__select'))).toHaveLength(3);
  });
});

describe('주민 필터와 더 보기', () => {
  it('종족·성격으로 거르고, 24명씩 더 보여 주며, 출처를 표시한다', async () => {
    const user = userEvent.setup();
    renderAt('/create/villagers', <Villagers loader={() => Promise.resolve(VILLAGERS)} />);
    await screen.findByRole('list', { name: '주민 목록' });
    expect(cards()).toHaveLength(24);
    await user.click(screen.getByRole('button', { name: /더 보기/ }));
    expect(cards()).toHaveLength(48);

    await user.selectOptions(screen.getByRole('combobox', { name: '종족' }), 'Octopus');
    const octopus = VILLAGERS.filter((v) => v.species === 'Octopus');
    expect(cards()).toHaveLength(octopus.length);
    expect(screen.getByText(`413명 중 ${octopus.length}명`, { exact: false })).toBeInTheDocument();

    await user.selectOptions(screen.getByRole('combobox', { name: '성격' }), 'Lazy');
    const both = octopus.filter((v) => v.personality === 'Lazy');
    expect(both.length).toBeGreaterThan(0);
    expect(cards()).toHaveLength(both.length);

    // 맞는 주민이 없으면 빈 상태와 조건 지우기를 보여 준다
    await user.selectOptions(screen.getByRole('combobox', { name: '성격' }), 'Big Sister');
    expect(screen.getByText('조건에 맞는 주민이 없어요. 필터를 바꿔 보세요.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '조건 지우기' }));
    expect(cards()).toHaveLength(24);

    expect(screen.getByRole('link', { name: 'Norviah/animal-crossing' })).toHaveAttribute('href', 'https://github.com/Norviah/animal-crossing');
  });
});

describe('주민 이미지', () => {
  it('외부 주소에서 바로 불러오고, 실패하면 이름으로 표시하는 자리로 바뀐다', async () => {
    renderAt('/create/villagers', <Villagers loader={() => Promise.resolve(VILLAGERS)} />);
    await screen.findByRole('list', { name: '주민 목록' });
    const first = VILLAGERS[0];
    const img = within(cards()[0]).getByRole('img', { name: first.nameKo }) as HTMLImageElement;
    expect(img.src).toBe(`https://acnhcdn.com/latest/NpcIcon/${first.id}.png`);
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(img).toHaveAttribute('referrerpolicy', 'no-referrer');
    fireEvent.error(img);
    expect(within(cards()[0]).getByRole('img', { name: '이미지 로딩 실패 · 이름으로 표시' })).toBeInTheDocument();
    expect(within(cards()[0]).getByText(first.nameKo)).toBeInTheDocument();
    expect(screen.getByText(/개인용 화면 표시만/)).toBeInTheDocument();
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

describe('공개 사이트 빌드', () => {
  it('VITE_VILLAGER_ICONS=off면 외부 이미지를 불러오지 않고 이름 자리만 보여 준다', async () => {
    vi.stubEnv('VITE_VILLAGER_ICONS', 'off');
    vi.resetModules();
    const { VillagerImage: Img } = await import('../src/screens/VillagerImage');
    const { container } = render(<Img id="ant00" name="개미" />);
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByRole('img', { name: '개미' })).toBeInTheDocument();
    vi.unstubAllEnvs();
    vi.resetModules();
  });
});

describe('주민대표 없이 만들기', () => {
  it('처음에는 예시 주민대표가 없고, 함께를 골라도 주민만으로 다음 단계에 갈 수 있다', async () => {
    const user = userEvent.setup();
    renderAt('/avatars');
    await user.click(screen.getByRole('button', { name: '다른 사람' }));
    expect(screen.getByText('아직 주민대표가 없어요. 사진 1장으로 시작해요.')).toBeInTheDocument();
    expect(screen.queryByText(/예시/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '사진 없이 특징만 입력하기' }));
    expect(screen.getByText('나의 대표')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '변환 프롬프트 복사' })).toBeDisabled();
  });
});

describe('주민대표 사진', () => {
  it('주민대표 화면에서 사진을 올리면 미리보기가 보이고, 만들기 화면에서도 사진 올리기로 갈 수 있다', async () => {
    const user = userEvent.setup();
    const create = vi.fn(() => 'blob:photo');
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: vi.fn() });
    renderAt('/create/villagers');
    await user.click(screen.getByRole('button', { name: '다른 사람' }));
    await user.click(screen.getByRole('link', { name: '주민대표 사진 올리기' }));
    expect(screen.getByRole('heading', { name: '주민대표' })).toBeInTheDocument();
    const file = new File(['x'], 'me.png', { type: 'image/png' });
    await user.upload(screen.getByLabelText('주민대표 사진 올리기'), file);
    expect(create).toHaveBeenCalledWith(file);
    expect(screen.getByRole('img', { name: '올린 원본 사진' })).toHaveAttribute('src', 'blob:photo');
    await user.click(screen.getByRole('link', { name: '만들기' }));
    expect(screen.getByRole('link', { name: '주민대표 다듬기' })).toBeInTheDocument();
  });
});

describe('사진 → 수채화 엽서 (GPT용)', () => {
  it('홈에서 들어가 방향·느낌을 바꾸면 프롬프트가 바뀐다', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.click(screen.getByRole('link', { name: 'Canva 그림 → 수채화 엽서 (GPT용)' }));
    expect(screen.getByRole('heading', { name: '수채화 엽서로 바꾸기' })).toBeInTheDocument();
    expect(screen.getByText(/① Canva로 배경 그림 만들기 → ② 여기서 프롬프트 복사 → ③ ChatGPT/)).toBeInTheDocument();
    const box = screen.getByRole('region', { name: 'GPT용 프롬프트' });
    expect(box).toHaveTextContent('Landscape postcard, 3:2 ratio.');

    await user.click(screen.getByRole('radio', { name: '세로 2:3' }));
    expect(box).toHaveTextContent('Portrait postcard, 2:3 ratio.');
    await user.click(screen.getByRole('radio', { name: '일러스트' }));
    expect(box).toHaveTextContent('hand-drawn illustration');
    await user.click(screen.getByRole('radio', { name: '가을' }));
    expect(box).toHaveTextContent('Change the season to autumn');
    await user.click(screen.getByRole('button', { name: '계절 아무거나' }));
    expect(box).toHaveTextContent('Change the season to');

    await user.click(screen.getByRole('button', { name: '프롬프트 복사' }));
    expect(await screen.findByText('✓ 복사했어요')).toBeInTheDocument();
  });
});

describe('순서: Canva 먼저, 그다음 GPT', () => {
  it('프롬프트 미리보기 화면 끝에서 수채화 엽서 화면으로 이어진다', async () => {
    const user = userEvent.setup();
    renderAt('/create/prompt');
    await user.click(screen.getByRole('link', { name: 'Canva 그림 → 수채화 엽서 (GPT용)' }));
    expect(screen.getByRole('heading', { name: '수채화 엽서로 바꾸기' })).toBeInTheDocument();
  });
});

describe('계절 놀이 고르기', () => {
  it('구도 화면에 계절 놀이 10개가 보이고 고를 수 있다', async () => {
    const user = userEvent.setup();
    renderAt('/create/villagers');
    await screen.findByRole('list', { name: '주민 목록' });
    await user.click(cardButton(0));
    await user.click(screen.getByRole('button', { name: '다음' }));
    await user.click(screen.getByRole('button', { name: '다음' }));
    const group = screen.getByRole('group', { name: '계절 놀이' });
    expect(within(group).getAllByRole('button')).toHaveLength(10);
    await user.click(within(group).getByRole('button', { name: '겨울 · 눈사람 만들기' }));
    expect(within(group).getByRole('button', { name: '✓ 겨울 · 눈사람 만들기' })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('완성 장면으로 시작', () => {
  it('홈에서 풍경 장면을 고르고 PC와 맥 아이콘 자리를 고르면 글에 들어간다', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.click(screen.getByRole('button', { name: /봄 · 새벽 강가 벚꽃/ }));
    expect(screen.getByRole('heading', { name: '어떤 화면 비율로 담을까요?' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'PC' }));
    await user.click(screen.getByRole('button', { name: '오른쪽(맥)' }));
    await user.click(screen.getByRole('button', { name: '미리보기' }));
    expect(screen.getByText(/Keep the right half of the image/)).toBeInTheDocument();
    expect(screen.getByText(/at dawn just as the sky begins to brighten/)).toBeInTheDocument();
  });

  it('함께하는 장면은 주민을 골라 둔 채 주민 화면에서 시작한다', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.click(screen.getByRole('button', { name: /여름 · 저녁 캠핑장/ }));
    expect(screen.getByRole('heading', { name: '누가 나올까요?' })).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: '다음' })).toBeEnabled();
  });
});

describe('계절 고르기', () => {
  it('장면 화면 맨 위에서 계절을 고르면 미리보기 글에 들어간다', async () => {
    const user = userEvent.setup();
    renderAt('/create/villagers');
    await user.click(screen.getByRole('radio', { name: '풍경만' }));
    await user.click(screen.getByRole('button', { name: '다음' }));
    const group = screen.getByRole('group', { name: '계절' });
    expect(within(group).getAllByRole('button').map((b) => b.textContent)).toEqual(['봄', '여름', '가을', '겨울']);
    await user.click(within(group).getByRole('button', { name: '가을' }));
    expect(within(group).getByRole('button', { name: '✓ 가을' })).toHaveAttribute('aria-pressed', 'true');
    // 특별한 날을 고르면 계절 대신 그날이 골라진다
    const days = screen.getByRole('group', { name: '특별한 날' });
    expect(within(days).getAllByRole('button').map((b) => b.textContent)).toEqual(['크리스마스', '할로윈', '추수감사절']);
    await user.click(within(days).getByRole('button', { name: '크리스마스' }));
    expect(within(group).getByRole('button', { name: '가을' })).toHaveAttribute('aria-pressed', 'false');
    await user.click(screen.getByRole('button', { name: '다음' }));
    await user.click(screen.getByRole('button', { name: '미리보기' }));
    expect(screen.getByText(/Season: winter.*It is Christmas/)).toBeInTheDocument();
  });
});

describe('기본 주민대표', () => {
  it('여자 노아가 먼저 골라져 있고, 남자 노아를 고르면 글에 들어가고, 다시 열어도 남는다', async () => {
    const user = userEvent.setup();
    const first = renderAt('/create/villagers');
    await user.click(screen.getByRole('radio', { name: '주민대표만' }));
    const group = screen.getByRole('group', { name: '주민대표' });
    expect(within(group).getAllByRole('button').map((b) => b.textContent)).toEqual(['✓ 여자 노아', '남자 노아', '다른 사람']);
    await user.click(within(group).getByRole('button', { name: '남자 노아' }));
    await user.click(screen.getByRole('button', { name: '다음' }));
    await user.click(screen.getByRole('button', { name: '다음' }));
    await user.click(screen.getByRole('button', { name: '미리보기' }));
    expect(screen.getByText(/The player character, Noah \(the boy version\)/)).toBeInTheDocument();
    first.unmount();
    renderAt('/avatars');
    expect(screen.getByRole('button', { name: '✓ 남자 노아' })).toBeInTheDocument();
  });

  it('다른 사람을 고르고 아직 만들지 않았으면 주민대표만으로는 넘어갈 수 없다', async () => {
    const user = userEvent.setup();
    renderAt('/create/villagers');
    await user.click(screen.getByRole('radio', { name: '주민대표만' }));
    expect(screen.getByRole('button', { name: '다음' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: '다른 사람' }));
    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
  });
});

describe('완성 장면의 계절 바꾸기', () => {
  it('풍경 완성 장면에서 크리스마스를 골라도 장면이 그대로 남는다', async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.click(screen.getByRole('button', { name: /봄 · 새벽 강가 벚꽃/ }));
    expect(screen.getByRole('button', { name: '✓ 봄' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '크리스마스' }));
    await user.click(screen.getByRole('button', { name: '미리보기' }));
    expect(screen.getByText(/small wooden bridge over the river.*It is Christmas/)).toBeInTheDocument();
    expect(screen.queryByText(/cherry blossom/)).not.toBeInTheDocument();
  });
});
