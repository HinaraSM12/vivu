import type { VivuController } from '../app/useVivuController';
import { Avatar } from '../components/Avatar';
import { Icon, Igu, LinkCard, Meter } from '../components/ui';
import { useCompanion } from '../features/companion/useCompanion';

export function HomeScreen({ vm }: { vm: VivuController }) {
  const {
    session,
    setActiveSection,
    setSelectedMissionCode,
    missions,
    progressSummary,
    recoveryState,
    submittedSurveyCodes,
    handleActivateRecovery,
    handleSubmitMicroSurvey,
  } = vm;
  const companion = useCompanion(session?.user.userId ?? '');
  if (!progressSummary || !session) return null;

  const next = missions.find((m) => m.assignment.status !== 'completed');
  const target = progressSummary.nextLevelTargetMissions;

  return (
    <div className="stack">
      <div className="scene">
        <span className="scene-walker">
          <Igu pose="hola" size={140} motion="none" />
        </span>
      </div>

      <section className="hero-level">
        <Avatar choice={companion.avatar} size={72} />
        <div>
          <h3>
            Tu semana · Nivel {progressSummary.levelNumber}:{' '}
            {progressSummary.levelTitle}
          </h3>
          <Meter
            value={progressSummary.completedMissionsCount}
            max={target ?? progressSummary.completedMissionsCount}
            label="Avance al siguiente nivel"
          />
          <p>{progressSummary.supportiveFeedback}</p>
        </div>
      </section>
      <p className="muted">{progressSummary.continuityMessage}</p>

      <div className="quick-tiles">
        <button
          type="button"
          className="tile tone-purple"
          onClick={() => setActiveSection('Misiones')}
        >
          <Icon name="target" />
          Explorar misiones de la semana
        </button>
        <button
          type="button"
          className="tile tone-blue"
          onClick={() => setActiveSection('Progreso')}
        >
          <Icon name="chart" />
          Ver mi progreso personal
        </button>
        <button
          type="button"
          className="tile tone-teal"
          onClick={() => setActiveSection('Logros')}
        >
          <Icon name="user" />
          Mis logros
        </button>
        <button
          type="button"
          className="tile tone-clay"
          onClick={() => setActiveSection('Puntos extra')}
        >
          <Icon name="bulb" />
          Puntos extra de hoy
        </button>
      </div>

      {next ? (
        <LinkCard
          title={next.template.title}
          detail={`Siguiente misión sugerida · ${next.template.durationMinutes} min`}
          onClick={() => {
            setSelectedMissionCode(next.template.code);
            setActiveSection('Misiones');
          }}
        >
          <Igu pose="estudia" size={56} motion="none" />
        </LinkCard>
      ) : null}

      <div className="only-mobile">
        <LinkCard
          title="Recomendaciones para ti"
          detail="Con la explicación de cada una"
          onClick={() => setActiveSection('Recomendaciones')}
        />
      </div>

      {recoveryState ? (
        <section className="card">
          <h3>Modo recuperación sin castigo · {recoveryState.headline}</h3>
          <p>{recoveryState.supportiveCopy}</p>
          {recoveryState.isRecoveryActive ? (
            <p>
              <strong>
                Estado: Modo recuperación activo (opción elegida:{' '}
                {recoveryState.selectedChoice})
              </strong>
            </p>
          ) : null}
          <div className="actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleActivateRecovery('MICRO_MISSION_5M')}
            >
              Retomar con microacción de 5 min
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleActivateRecovery('CONSULT_RESOURCE')}
            >
              Consultar un apoyo institucional
            </button>
          </div>
        </section>
      ) : null}

      <section className="card">
        <h3>Check-in semanal</h3>
        <p className="muted">4 preguntas, menos de 2 minutos.</p>
        {submittedSurveyCodes.includes('SUR-WEEKLY-V1') ? (
          <p>
            <strong>Check-in semanal completado esta semana.</strong>
          </p>
        ) : (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => handleSubmitMicroSurvey('SUR-WEEKLY-V1')}
          >
            Responder check-in semanal
          </button>
        )}
      </section>
    </div>
  );
}
