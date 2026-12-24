import { useCallback, useEffect, useState } from 'react';
import type { EvidenceItem } from '../features/companion/evidence-client';
import { prepareImage } from '../features/companion/prepare-image';
import { vivuApi } from '../platform/api';

interface Photo extends EvidenceItem {
  dataUrl: string;
}

export function EvidenceSection({
  userId,
  missionCode,
}: {
  userId: string;
  missionCode: string;
}) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const fetchPhotos = useCallback(async () => {
    const items = await vivuApi.listEvidence(userId);
    return Promise.all(
      items
        .filter((item) => item.missionCode === missionCode)
        .map(async (item) => ({
          ...item,
          dataUrl: await vivuApi.getEvidenceImage(userId, item.evidenceId),
        })),
    );
  }, [userId, missionCode]);

  useEffect(() => {
    let active = true;
    fetchPhotos().then(
      (loaded) => active && setPhotos(loaded),
      () => active && setMessage('No pudimos cargar tus fotos.'),
    );
    return () => {
      active = false;
    };
  }, [fetchPhotos]);

  const change = async (task: () => Promise<void>, done: string) => {
    setBusy(true);
    setMessage('');
    try {
      await task();
      setPhotos(await fetchPhotos());
      setMessage(done);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'No pudimos guardar la foto.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card">
      <h3>Foto como evidencia (opcional)</h3>
      <p className="muted">
        Solo tú puedes verla y puedes borrarla cuando quieras. Evita fotos con
        rostros o datos de otras personas.
      </p>
      <label className="btn btn-secondary file-button">
        {busy ? 'Guardando…' : 'Añadir foto'}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={busy}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (!file) return;
            void change(async () => {
              const dataUrl = await prepareImage(file);
              await vivuApi.addEvidence(userId, missionCode, dataUrl);
            }, 'Foto guardada.');
          }}
        />
      </label>
      <p role="status">{message}</p>
      {photos.length > 0 ? (
        <ul className="evidence-list">
          {photos.map((photo, index) => (
            <li key={photo.evidenceId}>
              <img
                src={photo.dataUrl}
                alt={`Evidencia ${index + 1} de esta misión`}
              />
              <button
                type="button"
                className="btn btn-tertiary"
                disabled={busy}
                onClick={() =>
                  void change(
                    () => vivuApi.removeEvidence(userId, photo.evidenceId),
                    'Foto borrada.',
                  )
                }
              >
                Borrar foto {index + 1}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
