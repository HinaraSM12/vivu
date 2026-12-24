import type { AvatarChoice } from '../features/companion/companion-client';

export function Avatar({
  choice,
  size = 96,
}: {
  choice: AvatarChoice;
  size?: number;
}) {
  return (
    <svg
      className="avatar"
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label="Tu avatar"
    >
      <circle cx="50" cy="50" r="50" fill="#E3EBFF" />
      <path d="M20 100c2-22 14-30 30-30s28 8 30 30Z" fill={choice.shirt} />
      <circle cx="50" cy="45" r="24" fill={choice.skin} />
      <path
        d="M25 45c-2-22 11-30 25-30s28 8 25 30c-4-10-8-14-12-16-9 8-24 10-34 8-2 2-3 5-4 8Z"
        fill={choice.hair}
      />
      <circle cx="41" cy="47" r="3" fill="#10204A" />
      <circle cx="59" cy="47" r="3" fill="#10204A" />
      <path
        d="M42 58q8 6 16 0"
        stroke="#10204A"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      {choice.accessory === 'glasses' ? (
        <g stroke="#10204A" strokeWidth="2.5" fill="none">
          <circle cx="41" cy="47" r="7" />
          <circle cx="59" cy="47" r="7" />
          <path d="M48 47h4" />
        </g>
      ) : null}
      {choice.accessory === 'cap' ? (
        <g fill="#E0563B">
          <path d="M27 31c2-24 44-24 46 0Z" />
          <rect x="50" y="27" width="34" height="7" rx="3.5" />
        </g>
      ) : null}
    </svg>
  );
}
