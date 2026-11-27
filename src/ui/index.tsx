import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import './ui.css';

/* ---------- Button ---------- */
type ButtonVariant = 'primary' | 'random' | 'back';

export function Button({
  variant = 'primary',
  block,
  className = '',
  disabledReason,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; block?: boolean; disabledReason?: string }) {
  const btn = (
    <button
      type="button"
      className={`btn btn--${variant}${block ? ' btn--block' : ''} ${className}`}
      {...rest}
    />
  );
  if (!rest.disabled || !disabledReason) return btn;
  return (
    <div className={`btn-wrap${block || className.split(' ').includes('grow') ? ' grow' : ''}`}>
      {btn}
      <p className="disabled-reason">{disabledReason}</p>
    </div>
  );
}

export function LinkButton({ to, variant = 'primary', children, className = '' }: { to: string; variant?: ButtonVariant; children: ReactNode; className?: string }) {
  return (
    <Link to={to} className={`btn btn--${variant} ${className}`}>
      {children}
    </Link>
  );
}

/* ---------- Chip ---------- */
export function OptionCell({ label, selected, onClick, disabled }: { label: string; selected: boolean; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" className="cell" aria-pressed={selected} onClick={onClick} disabled={disabled}>
      {selected ? `✓ ${label}` : label}
    </button>
  );
}

export function Pill({ label, selected, onClick, disabled }: { label: string; selected: boolean; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" className="pill" aria-pressed={selected} onClick={onClick} disabled={disabled}>
      {selected ? `✓ ${label}` : label}
    </button>
  );
}

/* ---------- Segmented ---------- */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={o.id === value} onClick={() => onChange(o.id)}>
          {o.id === value ? `✓ ${o.label}` : o.label}
        </button>
      ))}
    </div>
  );
}

/* ---------- Card ---------- */
export function Card({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <section className="card" aria-label={label}>
      {label && <span className="caption">{label}</span>}
      {children}
    </section>
  );
}

export function CardLine({ name, value, emptyText = '미선택' }: { name: string; value?: string; emptyText?: string }) {
  return (
    <div className="card__line">
      <span>{name}</span>
      {value ? <span className="val">{value}</span> : <span className="val--empty">{emptyText}</span>}
    </div>
  );
}

/* ---------- StepBar ---------- */
export const CREATE_STEPS = [
  { label: '주민', path: '/create/villagers' },
  { label: '장면', path: '/create/scene' },
  { label: '구도', path: '/create/composition' },
  { label: '미리보기', path: '/create/prompt' },
] as const;

export function StepBar({ current }: { current: number }) {
  return (
    <ol className="stepbar" aria-label="만들기 단계">
      {CREATE_STEPS.map((s, i) => {
        if (i < current)
          return (
            <li key={s.path} className="step--done">
              <Link to={s.path}>✓ {s.label}</Link>
            </li>
          );
        if (i === current)
          return (
            <li key={s.path} className="step--now" aria-current="step">
              <span>
                {i + 1} {s.label}
              </span>
            </li>
          );
        return (
          <li key={s.path} className="step--todo">
            <span>
              {i + 1} {s.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- StatusBanner ---------- */
export function StatusBanner({ tone, children, action }: { tone: 'warn' | 'info'; children: ReactNode; action?: ReactNode }) {
  return (
    <div className={`banner banner--${tone}`} role={tone === 'warn' ? 'status' : 'note'}>
      <span>{children}</span>
      {action}
    </div>
  );
}

/* ---------- Placeholder ---------- */
type PlaceholderKind = 'image' | 'fail' | 'not-generated' | 'loading';

export function Placeholder({
  kind = 'image',
  shape = 'square',
  text,
}: {
  kind?: PlaceholderKind;
  shape?: 'square' | 'wide' | 'round';
  text?: string;
}) {
  const defaults: Record<PlaceholderKind, string> = {
    image: '이미지 자리',
    fail: '이미지 로딩 실패 · 이름으로 표시',
    'not-generated': '아직 생성되지 않았어요',
    loading: '불러오는 중',
  };
  const words = text ?? defaults[kind];
  return (
    <div className={`ph ph--${shape}${kind === 'fail' ? ' ph--fail' : ''}`} role="img" aria-label={words}>
      {kind === 'loading' ? (
        <span className="loading-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      ) : null}
      <span>{words}</span>
    </div>
  );
}

/* ---------- 하단 탭 ---------- */
export function TabBar() {
  const tabs = [
    { to: '/', label: '홈' },
    { to: '/create/villagers', label: '만들기' },
    { to: '/library', label: '보관함' },
    { to: '/avatars', label: '주민대표' },
  ];
  return (
    <nav className="tabbar" aria-label="하단 메뉴">
      {tabs.map((t) => (
        <NavLink key={t.to} to={t.to} end>
          {t.label}
        </NavLink>
      ))}
    </nav>
  );
}
