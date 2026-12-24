import buenRitmo from '../assets/badges/buen-ritmo.svg';
import curiosidad from '../assets/badges/curiosidad.svg';
import enCompania from '../assets/badges/en-compania.svg';
import explorador from '../assets/badges/explorador.svg';
import planificador from '../assets/badges/planificador.svg';
import regresoValiente from '../assets/badges/regreso-valiente.svg';
import {
  type BadgeProgress,
  TIER_NAMES,
} from '../features/companion/achievements';
import { Meter } from './ui';

const ART: Record<BadgeProgress['id'], string> = {
  planificador,
  'buen-ritmo': buenRitmo,
  explorador,
  'en-compania': enCompania,
  'regreso-valiente': regresoValiente,
  curiosidad,
};

export function AchievementBadge({ badge }: { badge: BadgeProgress }) {
  const nextGoal = badge.goals[Math.min(badge.tier, 2) as 0 | 1 | 2];
  return (
    <li className={`badge-card tier-${badge.tier}`}>
      <span className="badge-art">
        <img src={ART[badge.id]} width={112} height={112} alt="" />
      </span>
      <h3>{badge.title}</h3>
      <p>{badge.description}</p>
      <span className="tier-label">{TIER_NAMES[badge.tier]}</span>
      <Meter
        value={badge.value}
        max={nextGoal}
        label={`Avance de ${badge.title}`}
      />
      <small>
        {badge.tier === 3
          ? '¡Completado!'
          : `${badge.value} de ${nextGoal} ${badge.unit} para ${TIER_NAMES[(badge.tier + 1) as 1 | 2 | 3]}`}
      </small>
    </li>
  );
}
