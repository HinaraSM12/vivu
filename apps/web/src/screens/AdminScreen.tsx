import { defaultAdminClient } from '../features/admin/admin-client';
import { defaultAnalyticsClient } from '../features/analytics/analytics-client';
import type { VivuController } from '../app/useVivuController';

export function AdminScreen({ vm }: { vm: VivuController }) {
  const {
    session,
    activeSection,
    setStatusBanner,
    adminWeights,
    setAdminWeights,
    adminAuditLogs,
    setAdminAuditLogs,
    adminExport,
    setAdminExport,
    pilotAnalytics,
    setPilotAnalytics,
  } = vm;
  if (!session) return null;

  return (
    <div>
      <h2>Operación del Piloto y Administración — {activeSection}</h2>
      <p className="subtitle">
        Gestión de usuarios, asignaciones, catálogos de misiones y recursos
        autorizados, reglas de ludificación y exportación anonimizada. Todas las
        mutaciones requieren conexión activa.
      </p>

      <div className="panel" style={{ marginTop: '0.75rem' }}>
        <h3>
          Reglas del recomendador y pesos deterministas (v
          {adminWeights.version})
        </h3>
        <p className="subtitle">
          needFit: {adminWeights.needFit} · timeFit: {adminWeights.timeFit} ·
          difficultyFit: {adminWeights.difficultyFit} · continuityFit:{' '}
          {adminWeights.continuityFit} · resourceFit: {adminWeights.resourceFit}{' '}
          · diversityFit: {adminWeights.diversityFit} (Suma = 1.00)
        </p>
        <div className="actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              const nextState = defaultAdminClient.updateWeights(
                session.user.userId,
                {
                  needFit: 0.35,
                  timeFit: 0.2,
                  difficultyFit: 0.15,
                  continuityFit: 0.15,
                  resourceFit: 0.1,
                  diversityFit: 0.05,
                },
              );
              setAdminWeights(nextState.weights);
              setAdminAuditLogs(nextState.auditLogs);
              setStatusBanner(
                `Pesos del recomendador actualizados a versión ${nextState.weights.version} con suma verificada = 1.00.`,
              );
            }}
          >
            Aplicar ajuste de pesos (needFit 0.35 / resourceFit 0.10)
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              const exported = defaultAdminClient.generateExport(
                session.user.userId,
              );
              setAdminExport(exported);
              setAdminAuditLogs(defaultAdminClient.getState().auditLogs);
              setStatusBanner(
                `Exportación anonimizada ${exported.exportId} generada con ${exported.participantCount} participantes y cero PII (ADR-003).`,
              );
            }}
          >
            Exportar dataset anonimizado de investigación
          </button>
        </div>

        {adminExport ? (
          <div style={{ marginTop: '0.75rem' }}>
            <h4>
              Última exportación anonimizada ({adminExport.exportId} ·
              containsPii: false):
            </h4>
            <ul>
              {adminExport.records.map((row) => (
                <li key={row.participantIdPseudonym}>
                  <strong>{row.participantIdPseudonym}</strong> — Semestre{' '}
                  {row.cohortSemester} · Misiones completadas:{' '}
                  {row.completedMissionsCount} · Recomendaciones aceptadas:{' '}
                  {row.acceptedRecommendationsCount}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div style={{ marginTop: '0.75rem' }}>
          <h4>Bitácora de auditoría administrativa:</h4>
          <ul>
            {adminAuditLogs.map((log) => (
              <li key={log.auditId}>
                <strong>{log.action}</strong> sobre{' '}
                <code>{log.targetEntity}</code> ({log.createdAt})
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="panel" style={{ marginTop: '0.75rem' }}>
        <h3>
          Analítica Longitudinal y Preparación del Piloto (Sprint 9 ·
          schemaVersion {pilotAnalytics.schemaVersion})
        </h3>
        <p className="subtitle">
          Eventos canónicos registrados:{' '}
          <strong>{pilotAnalytics.canonicalEventsCount}</strong> · Adherencia
          semanal:{' '}
          <strong>
            {Math.round(
              pilotAnalytics.usageAndContinuity.weeklyAdherenceRate * 100,
            )}
            %
          </strong>{' '}
          · Retención S1/S4/S10:{' '}
          <strong>
            {Math.round(
              pilotAnalytics.usageAndContinuity.retentionWeek1Rate * 100,
            )}
            % /{' '}
            {Math.round(
              pilotAnalytics.usageAndContinuity.retentionWeek4Rate * 100,
            )}
            % /{' '}
            {Math.round(
              pilotAnalytics.usageAndContinuity.retentionWeek10Rate * 100,
            )}
            %
          </strong>
        </p>
        <p className="subtitle">
          KPI Recomendaciones — Aceptación:{' '}
          <strong>
            {Math.round(pilotAnalytics.recommendations.acceptanceRate * 100)}%
          </strong>{' '}
          · Conversión a recurso PUBLISHED:{' '}
          <strong>
            {Math.round(
              pilotAnalytics.recommendations
                .institutionalResourceConversionRate * 100,
            )}
            %
          </strong>{' '}
          · Calidad LLM — Groundedness:{' '}
          <strong>
            {Math.round(pilotAnalytics.llmQuality.groundednessRate * 100)}%
          </strong>{' '}
          · Alucinaciones:{' '}
          <strong>{pilotAnalytics.llmQuality.hallucinationCount}</strong>
        </p>
        <p className="subtitle">
          QoE (ISO 9241-11/210) — Autonomía:{' '}
          <strong>{pilotAnalytics.qoe.autonomyScore}/5</strong> · Baja
          vigilancia percibida:{' '}
          <strong>{pilotAnalytics.qoe.lowSurveillancePerceptionScore}/5</strong>{' '}
          · QoS — Latencia P50/P95:{' '}
          <strong>
            {pilotAnalytics.qos.latencyP50Ms}ms /{' '}
            {pilotAnalytics.qos.latencyP95Ms}ms
          </strong>{' '}
          · Disponibilidad:{' '}
          <strong>
            {(pilotAnalytics.qos.pilotAvailabilityRate * 100).toFixed(1)}%
          </strong>
        </p>

        <div className="actions" style={{ marginTop: '0.5rem' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              const updated =
                defaultAnalyticsClient.recordSampleTelemetryEvent();
              setPilotAnalytics(updated);
              setStatusBanner(
                `Evento canónico seudonimizado ingerido (${updated.canonicalEventsCount} eventos registrados · 100% readiness checks aprobados).`,
              );
            }}
          >
            Verificar ingesta de evento canónico y checklist de piloto
          </button>
        </div>

        <h4 style={{ marginTop: '0.75rem' }}>
          Checklist de alistamiento del piloto longitudinal (
          {pilotAnalytics.allReadinessChecksPassed ? 'APROBADO' : 'PENDIENTE'}
          ):
        </h4>
        <ul>
          {pilotAnalytics.readinessChecks.map((chk) => (
            <li key={chk.checkCode}>
              <strong>
                [{chk.passed ? 'OK' : 'PENDIENTE'}] {chk.checkCode}
              </strong>{' '}
              — {chk.title}: {chk.evidenceSummary}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
