import type { VivuController } from '../app/useVivuController';
import { Icon, LinkCard, ScreenHeader } from '../components/ui';
import { defaultCompanionClient } from '../features/companion/companion-client';
import { useCompanion } from '../features/companion/useCompanion';
import { EvidenceSection } from './EvidenceSection';
import { CATEGORY_LABELS, STATUS_LABELS } from './labels';

export function MissionsScreen({ vm }: { vm: VivuController }) {
  const {
    session,
    missions,
    missionFilter,
    selectedMissionCode,
    setSelectedMissionCode,
    setActiveSection,
    reflectionNoteInput,
    setReflectionNoteInput,
    handleFilterChange,
    handleAcceptMission,
    handleStartMission,
    handlePauseMission,
    handleSkipMission,
    handleCompleteMission,
  } = vm;
  const userId = session?.user.userId ?? '';
  const companion = useCompanion(userId);
  if (!session) return null;

  const detail = vm.allMissions.find(
    (m) => m.template.code === selectedMissionCode,
  );

  if (detail) {
    const { template, assignment } = detail;
    const checked = companion.checkedSteps[template.code] ?? [];
    const open = assignment.status !== 'completed';

    return (
      <div className="stack">
        <button
          type="button"
          className="btn btn-tertiary back"
          onClick={() => setSelectedMissionCode(null)}
        >
          Volver a la lista de misiones
        </button>
        <ScreenHeader
          tone="purple"
          pose="estudia"
          title={`Detalle de misión: ${template.title}`}
          subtitle={`${template.durationMinutes} min · ${CATEGORY_LABELS[template.category]}`}
        />

        <section className="card">
          <h3>¿Qué tengo que hacer?</h3>
          <p>{template.summary}</p>
          <h3>¿Por qué puede servirme?</h3>
          <p>{template.whyItHelps}</p>
          <h3>¿Qué necesito?</h3>
          <p>{template.whatYouNeed}</p>
          {template.relatedResourceTitle ? (
            <p>
              <strong>Recurso relacionado:</strong>{' '}
              {template.relatedResourceTitle}
            </p>
          ) : null}
        </section>

        <fieldset className="checklist">
          <legend>
            Marca cada paso cuando lo hagas (
            {open ? checked.length : template.steps.length} de{' '}
            {template.steps.length})
          </legend>
          {template.steps.map((step, index) => (
            <label key={step} className="check-row">
              <input
                type="checkbox"
                checked={!open || checked.includes(index)}
                disabled={!open}
                onChange={() =>
                  defaultCompanionClient.toggleStep(
                    userId,
                    template.code,
                    index,
                  )
                }
              />
              <span>{step}</span>
            </label>
          ))}
        </fieldset>

        <EvidenceSection
          key={template.code}
          userId={userId}
          missionCode={template.code}
        />

        {open ? (
          <div className="form-field">
            <label htmlFor="mission-reflection">
              Nota para ti al completar (opcional)
            </label>
            <input
              id="mission-reflection"
              className="vivu-input"
              value={reflectionNoteInput}
              onChange={(e) => setReflectionNoteInput(e.target.value)}
              placeholder="Ej. Reservé martes y jueves a las 4 pm"
            />
          </div>
        ) : null}

        <div className="actions">
          {open ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleCompleteMission(template.code)}
            >
              Completar misión
            </button>
          ) : null}
          {assignment.status === 'available' ||
          assignment.status === 'skipped' ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleAcceptMission(template.code)}
            >
              Aceptar misión
            </button>
          ) : null}
          {open && assignment.status !== 'in_progress' ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleStartMission(template.code)}
            >
              Empezar misión ahora
            </button>
          ) : null}
          {assignment.status === 'in_progress' ? (
            <button
              type="button"
              className="btn btn-tertiary"
              onClick={() => handlePauseMission(template.code)}
            >
              Pausar sin castigo
            </button>
          ) : null}
          {open ? (
            <button
              type="button"
              className="btn btn-tertiary"
              onClick={() => handleSkipMission(template.code)}
            >
              Posponer para otro momento
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="stack">
      <ScreenHeader
        tone="purple"
        pose="estudia"
        title="Tus misiones"
        subtitle="Elige la que encaje con tu semana."
      />

      <div className="chips" role="group" aria-label="Filtros de misiones">
        {(
          [
            { id: 'all', label: 'Todas' },
            { id: 'today', label: 'Hoy' },
            { id: 'week', label: 'Esta semana' },
            { id: 'completed', label: 'Completadas' },
          ] as const
        ).map((f) => (
          <button
            key={f.id}
            type="button"
            className="chip"
            aria-pressed={missionFilter === f.id}
            onClick={() => handleFilterChange(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <ul className="grid">
        {missions.map(({ template, assignment }) => (
          <li key={template.code} className="card mission-card">
            <span className={`status status-${assignment.status}`}>
              {STATUS_LABELS[assignment.status]}
            </span>
            <h3>{template.title}</h3>
            <p className="muted">
              {CATEGORY_LABELS[template.category]} · {template.durationMinutes}{' '}
              min
            </p>
            <p>{template.summary}</p>
            {assignment.recommendationReason ? (
              <p className="why">
                ¿Por qué te sirve? {assignment.recommendationReason}
              </p>
            ) : null}
            <button
              type="button"
              className="btn btn-primary"
              aria-label={`Ver detalle: ${template.title}`}
              onClick={() => setSelectedMissionCode(template.code)}
            >
              Ver misión <Icon name="chevron" />
            </button>
          </li>
        ))}
      </ul>

      <h3>Mis misiones propias</h3>
      {companion.ownMissions.length === 0 ? (
        <p className="muted">Todavía no has creado ninguna.</p>
      ) : (
        companion.ownMissions.map((mission) => (
          <fieldset key={mission.id} className="checklist">
            <legend>
              {mission.title}
              {mission.done.every(Boolean) ? ' · ¡Lista!' : ''}
            </legend>
            {mission.steps.map((step, index) => (
              <label key={`${mission.id}-${index}`} className="check-row">
                <input
                  type="checkbox"
                  checked={mission.done[index] ?? false}
                  onChange={() =>
                    defaultCompanionClient.toggleOwnStep(
                      userId,
                      mission.id,
                      index,
                    )
                  }
                />
                <span>{step}</span>
              </label>
            ))}
            <button
              type="button"
              className="btn btn-tertiary"
              onClick={() =>
                defaultCompanionClient.removeOwnMission(userId, mission.id)
              }
            >
              Quitar esta misión
            </button>
          </fieldset>
        ))
      )}
      <LinkCard
        title="Crear mi propia misión"
        detail="Con los pasos que tú decidas"
        onClick={() => setActiveSection('Crear misión')}
      />
    </div>
  );
}
