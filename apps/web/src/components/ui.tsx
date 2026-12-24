import type { PropsWithChildren } from 'react';
import celebra from '../assets/igu/celebra.svg';
import descansa from '../assets/igu/descansa.svg';
import estudia from '../assets/igu/estudia.svg';
import frente from '../assets/igu/frente.svg';
import hola from '../assets/igu/hola.svg';

const POSES = { celebra, descansa, estudia, frente, hola };

export function Igu({
  pose = 'hola',
  size = 120,
  motion = 'float',
}: {
  pose?: keyof typeof POSES;
  size?: number;
  motion?: 'float' | 'walk' | 'none';
}) {
  // Decorativo: el texto de cada pantalla ya comunica lo mismo.
  return (
    <img
      className={`igu igu-${motion}`}
      src={POSES[pose]}
      width={size}
      height={size}
      alt=""
    />
  );
}

export function ScreenHeader({
  title,
  subtitle,
  pose,
  tone = 'blue',
}: {
  title: string;
  subtitle?: string;
  pose?: keyof typeof POSES;
  tone?: 'blue' | 'purple' | 'teal' | 'clay';
}) {
  return (
    <header className={`screen-header tone-${tone}`}>
      <div>
        <h2>{title}</h2>
        {subtitle ? <p>{subtitle}</p> : null}
      </div>
      {pose ? (
        <span className="header-igu">
          <Igu pose={pose} size={104} />
        </span>
      ) : null}
    </header>
  );
}

export function Meter({
  value,
  max,
  label,
}: {
  value: number;
  max: number;
  label: string;
}) {
  const ratio = max > 0 ? Math.min(1, value / max) : 0;
  return (
    <div
      className="meter"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
    >
      <span style={{ width: `${ratio * 100}%` }} />
    </div>
  );
}

const PATHS = {
  home: 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z',
  target:
    'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
  chart: 'M4 21V11h4v10zm6 0V3h4v18zm6 0v-7h4v7z',
  book: 'M3 5c4-2 7-1 9 1 2-2 5-3 9-1v14c-4-2-7-1-9 1-2-2-5-3-9-1zM12 6v14',
  user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21c1-5 4-7 8-7s7 2 8 7',
  bulb: 'M9 18h6m-5 3h4M12 3a6 6 0 0 0-3 11v2h6v-2a6 6 0 0 0-3-11Z',
  sync: 'M20 11a8 8 0 0 0-14-5L4 8m0-5v5h5M4 13a8 8 0 0 0 14 5l2-2m0 5v-5h-5',
  chevron: 'm9 5 7 7-7 7',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

export function LinkCard({
  title,
  detail,
  onClick,
  children,
}: PropsWithChildren<{
  title: string;
  detail: string;
  onClick: () => void;
}>) {
  return (
    <button type="button" className="link-card" onClick={onClick}>
      {children}
      <span className="link-card-text">
        <strong>{title}</strong>
        <span>{detail}</span>
      </span>
      <Icon name="chevron" />
    </button>
  );
}
