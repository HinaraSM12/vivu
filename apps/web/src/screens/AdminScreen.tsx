import { type FormEvent, useState } from 'react';
import type { VivuController } from '../app/useVivuController';
import { ScreenHeader } from '../components/ui';
import type { AdminRecommenderWeightsView } from '../features/admin/admin-client';

type WeightKey = keyof Omit<AdminRecommenderWeightsView, 'version'>;

const WEIGHT_LABELS: Record<WeightKey, string> = {
  needFit: 'Se ajusta a lo que necesita',
  timeFit: 'Cabe en su tiempo',
  difficultyFit: 'Dificultad adecuada',
  continuityFit: 'Da continuidad',
  resourceFit: 'Hay un apoyo disponible',
  diversityFit: 'Variedad',
};

const ACTION_LABELS: Record<string, string> = {
  INITIALIZE_PILOT_DEFAULTS: 'Configuración inicial del piloto',
  UPDATE_RECOMMENDER_CONFIG: 'Cambio de pesos del recomendador',
  GENERATE_ANONYMIZED_EXPORT: 'Exportación anónima',
  ASSIGN_FACILITATOR: 'Asignación de facilitación',
};

const percent = (value: number) => `${Math.round(value * 100)} %`;

function WeightsForm({
  weights,
  onSave,
}: {
  weights: AdminRecommenderWeightsView;
  onSave: VivuController['handleUpdateWeights'];
}) {
  const keys = Object.keys(WEIGHT_LABELS) as WeightKey[];
  const [values, setValues] = useState(
    () =>
      Object.fromEntries(
        keys.map((key) => [key, Math.round(weights[key] * 100)]),
      ) as Record<WeightKey, number>,
  );
  const total = keys.reduce((sum, key) => sum + (values[key] || 0), 0);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSave(
      Object.fromEntries(keys.map((key) => [key, values[key] / 100])) as Record<
        WeightKey,
        number
      >,
    );
  };

  return (
    <form onSubmit={submit}>
      {keys.map((key) => (
        <div key={key} className="form-field">
          <label htmlFor={`weight-${key}`}>{WEIGHT_LABELS[key]} (%)</label>
          <input
            id={`weight-${key}`}
            className="vivu-input"
            type="number"
            min={0}
            max={100}
            value={values[key]}
            onChange={(e) =>
              setValues({ ...values, [key]: Number(e.target.value) })
            }
          />
        </div>
      ))}
      <p role="status">
        Total: <strong>{total} %</strong>
        {total === 100 ? '' : ' (debe sumar 100 %)'}
      </p>
      <button
        type="submit"
        className="btn btn-primary"
        disabled={total !== 100}
      >
        Guardar pesos
      </button>
    </form>
  );
}

export function AdminScreen({ vm }: { vm: VivuController }) {
  const {
    session,
    adminWeights,
    adminAuditLogs,
    adminExport,
    pilotAnalytics,
    handleUpdateWeights,
    handleGenerateExport,
  } = vm;
  if (!session || !adminWeights || !pilotAnalytics) return null;

  const { usageAndContinuity: usage, recommendations, qoe } = pilotAnalytics;
  const stats = [
    ['Adherencia semanal', percent(usage.weeklyAdherenceRate)],
    ['Siguen en la semana 4', percent(usage.retentionWeek4Rate)],
    ['Siguen en la semana 10', percent(usage.retentionWeek10Rate)],
    ['Misiones completadas', percent(usage.missionCompletionRate)],
    ['Sugerencias aceptadas', percent(recommendations.acceptanceRate)],
    ['Autonomía percibida', `${qoe.autonomyScore} de 5`],
  ];

  return (
    <div className="stack">
      <ScreenHeader
        tone="blue"
        pose="estudia"
        title="Administración del piloto"
        subtitle="Recomendador, exportación anónima e indicadores."
      />

      <section className="card">
        <h3>Indicadores del piloto</h3>
        <p className="alert-info">
          Datos de ejemplo: todavía no se calculan a partir del uso real.
        </p>
        <dl className="stat-grid">
          {stats.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="card">
        <h3>Pesos del recomendador (versión {adminWeights.version})</h3>
        <p className="muted">Qué tanto pesa cada criterio al sugerir.</p>
        <WeightsForm
          key={adminWeights.version}
          weights={adminWeights}
          onSave={handleUpdateWeights}
        />
      </section>

      <section className="card">
        <h3>Exportación anónima para la investigación</h3>
        <p className="muted">No incluye nombres ni correos.</p>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleGenerateExport}
        >
          Generar exportación
        </button>
        {adminExport ? (
          <ul>
            {adminExport.records.map((row) => (
              <li key={row.participantIdPseudonym}>
                <strong>{row.participantIdPseudonym}</strong>: semestre{' '}
                {row.cohortSemester}, {row.completedMissionsCount} misiones,{' '}
                {row.acceptedRecommendationsCount} sugerencias aceptadas
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section className="card">
        <h3>Historial de cambios</h3>
        <ul>
          {adminAuditLogs.map((log) => (
            <li key={log.auditId}>
              {ACTION_LABELS[log.action] ?? log.action} ·{' '}
              {new Date(log.createdAt).toLocaleDateString('es-CO')}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
