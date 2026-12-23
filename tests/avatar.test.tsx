import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../src/App';
import { FEATURE_KEYS } from '../src/data/samples';
import { FEATURE_REQUEST_TEXT, parseFeatures } from '../src/domain/photoFeatures';
import { AppStateProvider } from '../src/state/AppState';
import { AVATAR_STORAGE_KEY, loadAvatars } from '../src/state/avatarStorage';

/** 주민대표 화면을 연다. 처음에는 기본 주민대표가 골라져 있어서 '다른 사람'을 누른다 */
function open() {
  const view = render(
    <AppStateProvider>
      <MemoryRouter initialEntries={['/avatars']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AppRoutes />
      </MemoryRouter>
    </AppStateProvider>,
  );
  fireEvent.click(screen.getByRole('button', { name: /다른 사람/ }));
  return view;
}

const ANSWER = `얼굴형: 둥근 얼굴
눈 모양: 큰 눈
피부색: 안 보임
헤어: 빨간 단발: 앞머리 있음
안경: 없음
액세서리: 노란 모자
의상: 파란 외투`;

afterEach(() => vi.restoreAllMocks());

describe('사진에서 읽은 답 풀기', () => {
  it('칸 이름대로 나누고, 안 보임은 비우고, 없음은 그대로 둔다', () => {
    const r = parseFeatures(ANSWER);
    expect(r.features.hair).toBe('빨간 단발: 앞머리 있음');
    expect(r.features.glasses).toBe('없음');
    expect(r.features.skin).toBe('');
    expect(r.filled).toBe(6);
    expect(r.missing).toEqual(['피부색']);
  });

  it('목록, 굵은 글씨, 표로 온 답도 읽는다', () => {
    const r = parseFeatures('네, 적어 볼게요.\n- **얼굴형:** 둥근 얼굴\n2. **눈모양**： 큰 눈\n| 헤어 | 빨간 단발 |');
    expect(r.features).toMatchObject({ faceShape: '둥근 얼굴', eyes: '큰 눈', hair: '빨간 단발' });
    expect(r.filled).toBe(3);
  });

  it('부탁글에 모든 칸 이름이 있고, 빈 양식을 그대로 붙이면 아무것도 채우지 않는다', () => {
    FEATURE_KEYS.forEach((k) => expect(FEATURE_REQUEST_TEXT).toContain(`${k.ko}:`));
    expect(parseFeatures(FEATURE_REQUEST_TEXT).filled).toBe(0);
  });
});

describe('주민대표 특징 저장', () => {
  it('답을 붙여 넣으면 칸이 채워지고, 고칠 수 있고, 다시 열어도 남는다', async () => {
    const user = userEvent.setup();
    const first = open();
    await user.click(screen.getByRole('button', { name: '사진 없이 특징만 입력하기' }));
    await user.click(screen.getByLabelText('받은 답 붙여 넣기'));
    await user.paste(ANSWER);
    await user.click(screen.getByRole('button', { name: '특징 칸 채우기' }));
    expect(screen.getByText(/7칸 중 6칸을 채웠어요.*비어 있는 칸: 피부색/)).toBeInTheDocument();
    await user.type(screen.getByLabelText('의상'), '와 장화');
    first.unmount();

    open();
    expect(screen.getByLabelText('의상')).toHaveValue('파란 외투와 장화');
    expect(screen.getByLabelText('눈 모양')).toHaveValue('큰 눈');
  });

  it('알아볼 수 없는 답이면 적어 둔 특징을 지우지 않는다', async () => {
    const user = userEvent.setup();
    open();
    await user.click(screen.getByRole('button', { name: '사진 없이 특징만 입력하기' }));
    await user.type(screen.getByLabelText('헤어'), '단발');
    await user.type(screen.getByLabelText('받은 답 붙여 넣기'), '사진이 없어요');
    await user.click(screen.getByRole('button', { name: '특징 칸 채우기' }));
    expect(screen.getByText(/특징을 찾지 못했어요/)).toBeInTheDocument();
    expect(screen.getByLabelText('헤어')).toHaveValue('단발');
  });

  it('한 번 더 확인한 뒤에만 비우고, 저장된 것도 지운다', async () => {
    const user = userEvent.setup();
    open();
    await user.click(screen.getByRole('button', { name: '사진 없이 특징만 입력하기' }));
    await user.type(screen.getByLabelText('헤어'), '단발');
    await user.click(screen.getByRole('button', { name: '비우고 새로 시작하기' }));
    await user.click(screen.getByRole('button', { name: '그대로 두기' }));
    expect(screen.getByLabelText('헤어')).toHaveValue('단발');
    await user.click(screen.getByRole('button', { name: '비우고 새로 시작하기' }));
    await user.click(screen.getByRole('button', { name: '모두 비우기' }));
    expect(screen.getByText('아직 주민대표가 없어요. 사진 1장으로 시작해요.')).toBeInTheDocument();
    expect(localStorage.getItem(AVATAR_STORAGE_KEY)).toBeNull();
  });

  it('사진은 저장하지 않고, 다른 화면에 다녀와도 미리보기 주소를 지우지 않는다', async () => {
    const user = userEvent.setup();
    const revoke = vi.fn();
    Object.assign(URL, { createObjectURL: () => 'blob:photo', revokeObjectURL: revoke });
    open();
    await user.upload(screen.getByLabelText('주민대표 사진 올리기'), new File(['x'], 'a.png', { type: 'image/png' }));
    await user.type(screen.getByLabelText('헤어'), '단발');
    await user.click(screen.getByRole('link', { name: '보관함' }));
    await user.click(screen.getByRole('link', { name: '주민대표' }));
    expect(revoke).not.toHaveBeenCalled();
    expect(localStorage.getItem(AVATAR_STORAGE_KEY)).not.toContain('blob:');
  });

  it('저장된 값이 깨졌으면 빈 상태로 시작하고, 저장이 막히면 알려 준다', async () => {
    localStorage.setItem(AVATAR_STORAGE_KEY, '{깨짐');
    expect(loadAvatars()).toEqual([]);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const user = userEvent.setup();
    open();
    await user.click(screen.getByRole('button', { name: '사진 없이 특징만 입력하기' }));
    await user.type(screen.getByLabelText('헤어'), '단발');
    expect(screen.getByText(/특징을 저장할 수 없어서/)).toBeInTheDocument();
  });
});

describe('주민대표 여러 명', () => {
  it('이름을 붙여 두 명을 저장하고, 다시 열어도 고른 사람이 남고, 한 명만 지울 수 있다', async () => {
    const user = userEvent.setup();
    const first = open();
    await user.click(screen.getByRole('button', { name: '사진 없이 특징만 입력하기' }));
    expect(screen.getByRole('button', { name: '주민대표 한 명 더 추가하기' })).toBeDisabled();
    await user.clear(screen.getByLabelText('이름'));
    await user.type(screen.getByLabelText('이름'), '하나');
    await user.type(screen.getByLabelText('헤어'), '단발');
    await user.click(screen.getByRole('button', { name: '주민대표 한 명 더 추가하기' }));
    expect(screen.getByLabelText('헤어')).toHaveValue('');
    await user.clear(screen.getByLabelText('이름'));
    await user.type(screen.getByLabelText('이름'), '둘');
    await user.type(screen.getByLabelText('헤어'), '땋은 머리');
    first.unmount();

    open();
    expect(screen.getByRole('button', { name: '✓ 둘' })).toBeInTheDocument();
    expect(screen.getByLabelText('헤어')).toHaveValue('땋은 머리');
    await user.click(screen.getByRole('button', { name: '하나' }));
    expect(screen.getByLabelText('헤어')).toHaveValue('단발');
    await user.click(screen.getByRole('button', { name: '이 주민대표 지우기' }));
    await user.click(screen.getByRole('button', { name: '모두 비우기' }));
    expect(screen.getByLabelText('헤어')).toHaveValue('땋은 머리');
    expect(loadAvatars().map((a) => a.name)).toEqual(['둘']);
  });
});

describe('변환 프롬프트', () => {
  it('채운 특징이 들어간 프롬프트를 복사하고, 고치면 복사 안내가 사라진다', async () => {
    const user = userEvent.setup();
    open();
    await user.click(screen.getByRole('button', { name: '사진 없이 특징만 입력하기' }));
    expect(screen.getByRole('button', { name: '변환 프롬프트 복사' })).toBeDisabled();
    await user.type(screen.getByLabelText('헤어'), '빨간 단발');
    await user.click(screen.getByRole('button', { name: '변환 프롬프트 복사' }));
    expect(await screen.findByText(/복사했어요. 사진도 함께/)).toBeInTheDocument();
    const copied = await navigator.clipboard.readText();
    expect(copied).toContain('- hair: 빨간 단발');
    expect(copied).not.toContain('- outfit');
    await user.type(screen.getByLabelText('의상'), '외투');
    expect(screen.queryByText(/복사했어요. 사진도 함께/)).not.toBeInTheDocument();
  });

  it('이 캐릭터로 배경화면 만들기를 누르면 주민을 안 골라도 끝까지 가고 특징이 들어간다', async () => {
    const user = userEvent.setup();
    open();
    await user.click(screen.getByRole('button', { name: '사진 없이 특징만 입력하기' }));
    await user.type(screen.getByLabelText('헤어'), '빨간 단발');
    await user.click(screen.getByRole('button', { name: '이 캐릭터로 배경화면 만들기' }));
    await user.click(screen.getByRole('button', { name: '다음' }));
    await user.click(screen.getByRole('button', { name: '다음' }));
    await user.click(screen.getByRole('button', { name: '미리보기' }));
    expect(screen.getByText(/hair: "빨간 단발"/)).toBeInTheDocument();
  });
});

describe('함께하는 포즈 고르기', () => {
  it('1명이면 혼자 하는 포즈와 안내만 보이고, 주민대표와 주민을 함께 고르면 포즈를 고를 수 있다', async () => {
    const user = userEvent.setup();
    open();
    await user.click(screen.getByRole('button', { name: '사진 없이 특징만 입력하기' }));
    await user.type(screen.getByLabelText('헤어'), '단발');
    await user.click(screen.getByRole('button', { name: '이 캐릭터로 배경화면 만들기' }));
    await user.click(screen.getByRole('button', { name: '다음' }));
    await user.click(screen.getByRole('button', { name: '다음' }));
    expect(screen.getByText(/2명 이상 고르면 포즈 26가지를 모두/)).toBeInTheDocument();
    expect(within(screen.getByRole('group', { name: '함께하는 포즈' })).getAllByRole('button')).toHaveLength(1);

    await user.click(screen.getByRole('link', { name: '이전' }));
    await user.click(screen.getByRole('link', { name: '이전' }));
    await user.click(screen.getByRole('radio', { name: '함께' }));
    const list = await screen.findByRole('list', { name: '주민 목록' });
    await user.click(within(within(list).getAllByRole('listitem')[0]).getAllByRole('button')[0]);
    await user.click(screen.getByRole('button', { name: '다음' }));
    await user.click(screen.getByRole('button', { name: '다음' }));
    const poses = screen.getByRole('group', { name: '함께하는 포즈' });
    expect(within(poses).getAllByRole('button')).toHaveLength(26);
    await user.click(within(poses).getByRole('button', { name: '랜턴 들고 밤 산책' }));
    await user.click(screen.getByRole('button', { name: '미리보기' }));
    expect(screen.getByText(/small glass lantern with a glowing candle/)).toBeInTheDocument();
  });
});
