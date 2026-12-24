import type { VivuController } from '../app/useVivuController';
import { LinkCard, Meter, ScreenHeader } from '../components/ui';
import { CATEGORY_LABELS } from './labels';
import type { MissionCategoryCode } from '../features/gamification/gamification-client';

const LEVELS = [
  { number: 1, title: 'Exploración', from: 0 },
  { number: 2, title: 'Constancia inicial', from: 3 },
  { number: 3, title: 'Ritmo autónomo', from: 7 },
  { number: 4, title: 'Autorregulación consolidada', from: 13 },
];

export function ProgressScreen({ vm }: { vm: VivuController }) {
  const { progressSummary, setActiveSection } = vm;
  if (!progressSummary) return null;
  const target = progressSummary.nextLevelTargetMissions;

  return (
    <div className="stack">
      <ScreenHeader
        pose="celebra"
        title={`Nivel personal ${progressSummary.levelNumber}: ${progressSummary.levelTitle}`}
        subtitle={progressSummary.supportiveFeedback}
      />

      <dl className="stats">
        <div>
          <dt>Misiones completadas</dt>
          <dd>{progressSummary.completedMissionsCount}</dd>
        </div>
        <div>
          <dt>Aceptadas</dt>
          <dd>{progressSummary.acceptedMissionsCount}</dd>
        </div>
        <div>
          <dt>Días activos</dt>
          <dd>{progressSummary.weeklyActiveDays}</dd>
        </div>
      </dl>

      {target ? (
        <Meter
          value={progressSummary.completedMissionsCount}
          max={target}
          label="Avance al siguiente nivel"
        />
      ) : null}
      <p>{progressSummary.continuityMessage}</p>
      <p className="muted">
        Categorías trabajadas:{' '}
        {progressSummary.workedCategories.length > 0
          ? progressSummary.workedCategories
              .map((c) => CATEGORY_LABELS[c as MissionCategoryCode] ?? c)
              .join(', ')
          : 'Aún por iniciar'}
      </p>

      <h3>Tu camino de niveles</h3>
      <ol className="levels">
        {LEVELS.map((level) => {
          const state =
            level.number < progressSummary.levelNumber
              ? 'done'
              : level.number === progressSummary.levelNumber
                ? 'current'
                : 'locked';
          return (
            <li key={level.number} className={`level level-${state}`}>
              <span className="level-dot">{level.number}</span>
              <span>
                <strong>{level.title}</strong>
                <small>
                  {state === 'current'
                    ? 'Estás aquí'
                    : state === 'done'
                      ? 'Alcanzado'
                      : `Desde ${level.from} misiones`}
                </small>
              </span>
            </li>
          );
        })}
      </ol>

      {progressSummary.achievements.length > 0 ? (
        <section className="card">
          <h3>Hitos recientes</h3>
          <ul>
            {progressSummary.achievements.map((ach) => (
              <li key={ach.achievementCode}>
                <strong>{ach.title}</strong>: {ach.description}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <LinkCard
        title="Mis logros con Igu"
        detail="Bronce, plata y oro, sin rankings"
        onClick={() => setActiveSection('Logros')}
      />
    </div>
  );
}
