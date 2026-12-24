import type { VivuController } from '../app/useVivuController';

export function RecommendationsScreen({ vm }: { vm: VivuController }) {
  const {
    recommendations,
    editRecNoteInput,
    setEditRecNoteInput,
    handleRefreshRecommendations,
    handleRecommendationAction,
  } = vm;

  return (
    <div style={{ marginTop: '1rem' }}>
      <h2>Recomendaciones explicadas</h2>
      <p className="subtitle">
        Máximo 3 sugerencias priorizadas por reglas deterministas (v 1.0.0). Tú
        decides qué hacer con cada una.
      </p>
      <details className="dev-tools">
        <summary>Herramientas de prueba</summary>
        <div className="actions" style={{ marginBottom: '0.75rem' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => handleRefreshRecommendations('contextual')}
          >
            Actualizar con explicación IA (ONLINE_AI)
          </button>
          <button
            type="button"
            className="btn btn-tertiary"
            onClick={() => handleRefreshRecommendations('simulate_failure')}
          >
            Probar fallback determinista (ONLINE_RULES)
          </button>
        </div>
      </details>

      <div className="form-field" style={{ marginBottom: '0.75rem' }}>
        <label htmlFor="rec-edit-note">
          Nota personal si decides editar una recomendación (opcional)
        </label>
        <input
          id="rec-edit-note"
          className="vivu-input"
          value={editRecNoteInput}
          onChange={(e) => setEditRecNoteInput(e.target.value)}
          placeholder="Ej. Haré primero 2 entregas hoy y 1 mañana"
        />
      </div>

      {recommendations.map((rec) => (
        <div
          key={rec.recommendationId}
          className="card"
          style={{ marginBottom: '0.75rem' }}
        >
          <h4>
            {rec.title} <span className="badge-pill">{rec.missionId}</span>{' '}
            <span className="badge-pill">{rec.source}</span>
          </h4>
          <p>{rec.summary}</p>
          <p>
            <strong>¿Por qué ves esta recomendación?</strong>{' '}
            {rec.whyThisRecommendation}
          </p>
          <p className="subtitle">
            Motivo: {rec.reasonCode} · Esfuerzo: {rec.effort} (
            {rec.estimatedMinutes} min) · Puntaje determinista: {rec.score} ·
            Regla v{rec.ruleVersion}
            {rec.fallbackUsed ? ' · Fallback determinista activo' : ''}
          </p>
          {rec.resourceTitle ? (
            <p className="subtitle">
              Apoyo institucional verificado (PUBLISHED):{' '}
              <strong>{rec.resourceTitle}</strong> ({rec.resourceId})
            </p>
          ) : null}
          {rec.studentAction ? (
            <p>
              <strong>Tu decisión registrada: {rec.studentAction}</strong>
              {rec.editedNotes ? ` — Nota: ${rec.editedNotes}` : ''}
            </p>
          ) : null}
          <div className="actions" style={{ marginTop: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                handleRecommendationAction(rec.recommendationId, 'ACCEPT')
              }
            >
              Aceptar recomendación
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() =>
                handleRecommendationAction(rec.recommendationId, 'POSTPONE')
              }
            >
              Posponer
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() =>
                handleRecommendationAction(rec.recommendationId, 'EDIT')
              }
            >
              Editar meta
            </button>
            <button
              type="button"
              className="btn btn-tertiary"
              onClick={() =>
                handleRecommendationAction(rec.recommendationId, 'REJECT')
              }
            >
              Rechazar
            </button>
            <button
              type="button"
              className="btn btn-tertiary"
              onClick={() =>
                handleRecommendationAction(
                  rec.recommendationId,
                  'DISMISS_SIMILAR',
                )
              }
            >
              No quiero recomendaciones como esta
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
