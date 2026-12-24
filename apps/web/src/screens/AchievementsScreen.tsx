import type { VivuController } from '../app/useVivuController';
import { AchievementBadge } from '../components/AchievementBadge';
import { ScreenHeader } from '../components/ui';
import { computeBadges } from '../features/companion/achievements';
import { useCompanion } from '../features/companion/useCompanion';
import { defaultGamificationClient } from '../features/gamification/gamification-client';

export function AchievementsScreen({ vm }: { vm: VivuController }) {
  const { session, progressSummary } = vm;
  const userId = session?.user.userId ?? '';
  const companion = useCompanion(userId);
  if (!session || !progressSummary) return null;

  // Todas las misiones, sin importar el filtro activo en la lista.
  const badges = computeBadges(
    defaultGamificationClient.listStudentMissions(userId, 'all', 'ALL'),
    progressSummary.weeklyActiveDays,
    companion,
  );
  const started = badges.filter((b) => b.tier > 0).length;

  return (
    <div className="stack">
      <ScreenHeader
        tone="purple"
        pose="celebra"
        title="Tus logros"
        subtitle={`${started} de ${badges.length} insignias empezadas`}
      />
      <ul className="badge-grid">
        {badges.map((badge) => (
          <AchievementBadge key={badge.id} badge={badge} />
        ))}
      </ul>
    </div>
  );
}
