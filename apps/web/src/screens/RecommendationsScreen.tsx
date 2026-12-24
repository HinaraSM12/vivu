import type { VivuController } from '../app/useVivuController';
import type { StudentRecommendationAction } from '../features/recommendations/recommendation-client';

const ACTION_LABELS: Record<StudentRecommendationAction, string> = {
  ACCEPT: 'aceptada',
  POSTPONE: 'para después',
  EDIT: 'ajustada a tu ritmo',
  REJECT: 'rechazada',
  DISMISS_SIMILAR: 'no mostrar parecidas',
};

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
        Hasta 3 sugerencias según lo que nos contaste. Tú decides qué hacer con
        cada una.
      </p>
      {import.meta.env.DEV ? (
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
      ) : null}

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
          <h3>{rec.title}</h3>
          <p>{rec.summary}</p>
          <p>
            <strong>¿Por qué ves esto?</strong> {rec.whyThisRecommendation}
          </p>
          <p className="subtitle">Toma unos {rec.estimatedMinutes} minutos.</p>
          {rec.resourceTitle ? (
            <p className="subtitle">
              Apoyo que te puede servir: <strong>{rec.resourceTitle}</strong>
            </p>
          ) : null}
          {rec.studentAction ? (
            <p>
              <strong>Tu decisión: {ACTION_LABELS[rec.studentAction]}</strong>
              {rec.editedNotes ? ` · Nota: ${rec.editedNotes}` : ''}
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
