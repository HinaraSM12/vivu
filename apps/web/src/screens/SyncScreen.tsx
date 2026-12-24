import type { VivuController } from '../app/useVivuController';
import { ScreenHeader } from '../components/ui';

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Por enviar',
  SYNCING: 'Enviando',
  SYNCED: 'Enviado',
  CONFLICT_RESOLVED: 'Enviado',
  FAILED: 'No se pudo enviar',
};

export function SyncScreen({ vm }: { vm: VivuController }) {
  const {
    syncSummary,
    offlineQueue,
    handleToggleConnectivity,
    handleEnqueueOfflineAction,
    handleFlushOutbox,
  } = vm;
  if (!syncSummary) return null;
  const online = syncSummary.connectivity === 'ONLINE';

  return (
    <div className="stack">
      <ScreenHeader
        tone="blue"
        pose="descansa"
        title="Sincronización"
        subtitle={online ? 'Estás conectado.' : 'Estás sin conexión.'}
      />
      <section className="card">
        {offlineQueue ? (
          <>
            <h3>Cambios pendientes: {syncSummary.pendingCount}</h3>
            <p>Enviados: {syncSummary.syncedCount}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleFlushOutbox}
            >
              Enviar cambios ahora
            </button>
            {syncSummary.outbox.length === 0 ? (
              <p>No tienes cambios en espera.</p>
            ) : (
              <ul>
                {syncSummary.outbox.map((item) => (
                  <li key={item.clientEventId}>
                    {item.summary} · {STATUS_LABELS[item.status] ?? item.status}
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <p>
            Tus cambios se guardan en el servidor al momento. Sin conexión
            todavía no se pueden guardar.
          </p>
        )}
      </section>
      {offlineQueue && import.meta.env.DEV ? (
        <details className="dev-tools">
          <summary>Herramientas de prueba</summary>
          <div className="actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleToggleConnectivity('OFFLINE')}
            >
              Simular sin conexión
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleEnqueueOfflineAction}
            >
              Simular un cambio pendiente
            </button>
          </div>
        </details>
      ) : null}
    </div>
  );
}
