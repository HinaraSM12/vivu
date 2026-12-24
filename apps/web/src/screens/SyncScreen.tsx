import type { VivuController } from '../app/useVivuController';

export function SyncScreen({ vm }: { vm: VivuController }) {
  const {
    syncSummary,
    handleToggleConnectivity,
    handleEnqueueOfflineAction,
    handleFlushOutbox,
  } = vm;
  if (!syncSummary) return null;

  return (
    <div style={{ marginTop: '1rem' }}>
      <h3>Sincronización local-first y cola Outbox (STU-21 · ADR-005)</h3>
      <p className="subtitle">
        Estado de conectividad: <strong>{syncSummary.connectivity}</strong> ·
        Pendientes en Outbox: <strong>{syncSummary.pendingCount}</strong> ·
        Sincronizadas: <strong>{syncSummary.syncedCount}</strong> · Cursor:{' '}
        <code>{syncSummary.serverCursor}</code>
      </p>
      <div className="actions" style={{ marginBottom: '0.75rem' }}>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => handleToggleConnectivity('OFFLINE')}
        >
          Simular modo sin conexión (OFFLINE)
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleEnqueueOfflineAction}
        >
          Registrar acción en cola Outbox
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleFlushOutbox}
        >
          Sincronizar cola Outbox ahora
        </button>
      </div>
      {syncSummary.outbox.length === 0 ? (
        <p>No hay acciones registradas en la cola Outbox todavía.</p>
      ) : (
        <ul>
          {syncSummary.outbox.map((item) => (
            <li key={item.clientEventId}>
              <strong>{item.actionType}</strong> ({item.status}) —{' '}
              {item.summary} · ID: <code>{item.clientEventId}</code>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
