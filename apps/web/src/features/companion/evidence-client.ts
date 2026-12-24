/** Fotos de evidencia guardadas en este dispositivo (modo sin servidor). */
export interface EvidenceItem {
  evidenceId: string;
  missionCode: string;
  createdAt: string;
}

interface StoredPhoto extends EvidenceItem {
  dataUrl: string;
}

const PREFIX = 'vivu:evidence:';
export const MAX_PHOTOS = 20;

export class LocalEvidenceClient {
  list(userId: string): EvidenceItem[] {
    return this.load(userId).map(({ evidenceId, missionCode, createdAt }) => ({
      evidenceId,
      missionCode,
      createdAt,
    }));
  }

  image(userId: string, evidenceId: string): string {
    const found = this.load(userId).find((p) => p.evidenceId === evidenceId);
    if (!found) throw new Error('No encontramos esa foto.');
    return found.dataUrl;
  }

  add(userId: string, missionCode: string, dataUrl: string): void {
    const current = this.load(userId);
    if (current.length >= MAX_PHOTOS) {
      throw new Error(
        'Llegaste al máximo de fotos. Borra una para añadir otra.',
      );
    }
    this.store(userId, [
      ...current,
      {
        evidenceId: `ev-${Date.now()}-${current.length}`,
        missionCode,
        createdAt: new Date().toISOString(),
        dataUrl,
      },
    ]);
  }

  remove(userId: string, evidenceId: string): void {
    this.store(
      userId,
      this.load(userId).filter((p) => p.evidenceId !== evidenceId),
    );
  }

  clear(userId: string): void {
    try {
      window.localStorage.removeItem(PREFIX + userId);
    } catch {
      // Sin almacenamiento disponible no hay nada que borrar.
    }
  }

  reset(): void {
    Object.keys(window.localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => window.localStorage.removeItem(key));
  }

  private load(userId: string): StoredPhoto[] {
    try {
      const raw = window.localStorage.getItem(PREFIX + userId);
      return raw ? (JSON.parse(raw) as StoredPhoto[]) : [];
    } catch {
      return [];
    }
  }

  private store(userId: string, photos: StoredPhoto[]): void {
    try {
      window.localStorage.setItem(PREFIX + userId, JSON.stringify(photos));
    } catch {
      throw new Error(
        'No hay espacio en este dispositivo para guardar la foto.',
      );
    }
  }
}

export const defaultEvidenceClient = new LocalEvidenceClient();
