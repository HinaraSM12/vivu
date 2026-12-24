import type { VivuController } from '../app/useVivuController';
import { Avatar } from '../components/Avatar';
import { Igu, ScreenHeader } from '../components/ui';
import {
  type AvatarChoice,
  defaultCompanionClient,
} from '../features/companion/companion-client';
import { useCompanion } from '../features/companion/useCompanion';

const COLOR_GROUPS = [
  {
    key: 'skin',
    legend: 'Piel',
    options: [
      ['#F4CBA8', 'Clara'],
      ['#E0AC7E', 'Trigueña clara'],
      ['#C98E63', 'Trigueña'],
      ['#8D5A3B', 'Morena'],
      ['#5C3A26', 'Oscura'],
    ],
  },
  {
    key: 'hair',
    legend: 'Cabello',
    options: [
      ['#2B211C', 'Negro'],
      ['#6B4226', 'Castaño'],
      ['#C9952E', 'Rubio'],
      ['#B5470F', 'Rojizo'],
      ['#6B52D6', 'Morado'],
    ],
  },
  {
    key: 'shirt',
    legend: 'Camiseta',
    options: [
      ['#2251CB', 'Azul'],
      ['#14978F', 'Turquesa'],
      ['#CF4A80', 'Rosa'],
      ['#F28C28', 'Naranja'],
      ['#2FAE66', 'Verde'],
    ],
  },
] as const;

const ACCESSORIES: [AvatarChoice['accessory'], string][] = [
  ['none', 'Ninguno'],
  ['glasses', 'Gafas'],
  ['cap', 'Gorra'],
];

export function AvatarScreen({ vm }: { vm: VivuController }) {
  const userId = vm.session?.user.userId ?? '';
  const { avatar } = useCompanion(userId);
  const update = (change: Partial<AvatarChoice>) =>
    defaultCompanionClient.setAvatar(userId, { ...avatar, ...change });

  return (
    <div className="stack">
      <ScreenHeader title="Tu avatar" subtitle="Tú y Igu, en equipo." />
      <div className="avatar-preview">
        <Avatar choice={avatar} size={160} />
        <Igu pose="frente" size={160} />
      </div>

      {COLOR_GROUPS.map((group) => (
        <fieldset key={group.key} className="swatches">
          <legend>{group.legend}</legend>
          {group.options.map(([color, name]) => (
            <button
              key={color}
              type="button"
              className="swatch"
              style={{ background: color }}
              aria-label={`${group.legend}: ${name}`}
              aria-pressed={avatar[group.key] === color}
              onClick={() => update({ [group.key]: color })}
            />
          ))}
        </fieldset>
      ))}

      <fieldset className="chips">
        <legend>Accesorio</legend>
        {ACCESSORIES.map(([value, label]) => (
          <button
            key={value}
            type="button"
            className="chip"
            aria-pressed={avatar.accessory === value}
            onClick={() => update({ accessory: value })}
          >
            {label}
          </button>
        ))}
      </fieldset>
      <p className="muted">Los cambios se guardan solos en este dispositivo.</p>
    </div>
  );
}
