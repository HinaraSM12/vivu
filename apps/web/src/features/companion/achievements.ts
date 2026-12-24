import type { StudentMissionView } from '../gamification/gamification-client';
import type { CompanionState } from './companion-client';

export interface BadgeProgress {
  id:
    | 'planificador'
    | 'buen-ritmo'
    | 'explorador'
    | 'en-compania'
    | 'regreso-valiente'
    | 'curiosidad';
  title: string;
  description: string;
  unit: string;
  value: number;
  /** Metas de bronce, plata y oro. */
  goals: [number, number, number];
  tier: 0 | 1 | 2 | 3;
}

export const TIER_NAMES = ['Por empezar', 'Bronce', 'Plata', 'Oro'] as const;

export function computeBadges(
  missions: StudentMissionView[],
  weeklyActiveDays: number,
  companion: CompanionState,
): BadgeProgress[] {
  const completed = missions.filter((m) => m.assignment.status === 'completed');
  const planning = completed.filter(
    (m) => m.template.category === 'PLANNING',
  ).length;
  const categories = new Set(completed.map((m) => m.template.category)).size;
  const useful = Object.values(companion.usefulVotes).filter(Boolean).length;

  const badge = (data: Omit<BadgeProgress, 'tier'>): BadgeProgress => ({
    ...data,
    tier: data.goals.filter((goal) => data.value >= goal)
      .length as BadgeProgress['tier'],
  });

  return [
    badge({
      id: 'planificador',
      title: 'Planificador',
      description: 'Completa misiones de planificación',
      unit: 'misiones',
      value: planning,
      goals: [1, 2, 3],
    }),
    badge({
      id: 'buen-ritmo',
      title: 'Buen ritmo',
      description: 'Suma días activos en la semana',
      unit: 'días',
      value: weeklyActiveDays,
      goals: [2, 3, 5],
    }),
    badge({
      id: 'explorador',
      title: 'Explorador',
      description: 'Prueba categorías distintas',
      unit: 'categorías',
      value: categories,
      goals: [2, 3, 4],
    }),
    badge({
      id: 'en-compania',
      title: 'En compañía',
      description: 'Marca apoyos de la U que te sirvan',
      unit: 'apoyos',
      value: useful,
      goals: [1, 2, 3],
    }),
    badge({
      id: 'regreso-valiente',
      title: 'Regreso valiente',
      description: 'Retoma con algo pequeño',
      unit: 'regresos',
      value: companion.recoveries,
      goals: [1, 2, 3],
    }),
    badge({
      id: 'curiosidad',
      title: 'Curiosidad',
      description: 'Conoce recursos institucionales',
      unit: 'recursos',
      value: companion.viewedResources.length,
      goals: [1, 3, 5],
    }),
  ];
}
