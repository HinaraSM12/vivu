import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  PayloadTooLargeException,
} from '@nestjs/common';
import {
  GatewayJsonSnapshotStore,
  type StoredEvidence,
} from '../common/persistence/json-snapshot.store';
import { GatewayStudentService } from '../student/gateway-student.service';

const MAX_STATE_BYTES = 100_000;
const MAX_IMAGE_BYTES = 500_000;
const MAX_EVIDENCE_PER_STUDENT = 20;
const DATA_URL = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+=*)$/;

export type EvidenceSummary = Omit<StoredEvidence, 'dataUrl'>;

/**
 * Datos de acompañamiento que pertenecen solo a cada estudiante. Ningún otro
 * rol puede leerlos y se eliminan al retirar el consentimiento.
 */
@Injectable()
export class GatewayCompanionService {
  constructor(
    @Inject(GatewayJsonSnapshotStore)
    private readonly store: GatewayJsonSnapshotStore,
    @Inject(GatewayStudentService)
    private readonly students: GatewayStudentService,
  ) {}

  getState(studentId: string): Record<string, unknown> | null {
    this.requireConsent(studentId);
    return this.store.getCompanion(studentId);
  }

  saveState(studentId: string, state: unknown): Record<string, unknown> {
    this.requireConsent(studentId);
    if (!state || typeof state !== 'object' || Array.isArray(state)) {
      throw new BadRequestException({
        code: 'INVALID_COMPANION_STATE',
        message: 'El estado enviado no es válido.',
      });
    }
    if (Buffer.byteLength(JSON.stringify(state), 'utf8') > MAX_STATE_BYTES) {
      throw new PayloadTooLargeException({
        code: 'COMPANION_STATE_TOO_LARGE',
        message: 'El estado enviado supera el tamaño permitido.',
      });
    }
    const clean = { ...(state as Record<string, unknown>) };
    if (!this.students.getPreferences(studentId).allowOptionalWellbeingContext) {
      clean.feelings = [];
    }
    this.store.saveCompanion(studentId, clean);
    return clean;
  }

  listEvidence(studentId: string): EvidenceSummary[] {
    this.requireConsent(studentId);
    return this.store
      .getEvidence(studentId)
      .map(toSummary);
  }

  getEvidence(studentId: string, evidenceId: string): StoredEvidence {
    this.requireConsent(studentId);
    const found = this.store
      .getEvidence(studentId)
      .find((item) => item.evidenceId === evidenceId);
    if (!found) {
      throw new NotFoundException({
        code: 'EVIDENCE_NOT_FOUND',
        message: 'No encontramos esa evidencia.',
      });
    }
    return found;
  }

  addEvidence(
    studentId: string,
    input: { missionCode?: unknown; dataUrl?: unknown },
  ): EvidenceSummary {
    this.requireConsent(studentId);
    const missionCode =
      typeof input.missionCode === 'string' ? input.missionCode.trim() : '';
    const dataUrl = typeof input.dataUrl === 'string' ? input.dataUrl : '';
    if (!missionCode || missionCode.length > 40 || !isRealImage(dataUrl)) {
      throw new BadRequestException({
        code: 'INVALID_EVIDENCE',
        message: 'Adjunta una foto JPG, PNG o WebP.',
      });
    }
    const current = this.store.getEvidence(studentId);
    if (current.length >= MAX_EVIDENCE_PER_STUDENT) {
      throw new PayloadTooLargeException({
        code: 'EVIDENCE_LIMIT_REACHED',
        message: 'Llegaste al máximo de fotos. Borra una para añadir otra.',
      });
    }
    const item: StoredEvidence = {
      evidenceId: randomUUID(),
      missionCode,
      dataUrl,
      createdAt: new Date().toISOString(),
    };
    this.store.saveEvidence(studentId, [...current, item]);
    return toSummary(item);
  }

  removeEvidence(studentId: string, evidenceId: string): { removed: boolean } {
    const current = this.store.getEvidence(studentId);
    const next = current.filter((item) => item.evidenceId !== evidenceId);
    this.store.saveEvidence(studentId, next);
    return { removed: next.length !== current.length };
  }

  purgeForWithdrawnConsent(studentId: string): void {
    this.store.purgeCompanion(studentId);
  }

  private requireConsent(studentId: string): void {
    if (this.students.getConsent(studentId).status !== 'accepted') {
      throw new ForbiddenException({
        code: 'CONSENT_REQUIRED',
        message: 'Necesitas aceptar el consentimiento para usar esta función.',
      });
    }
  }
}

function toSummary(item: StoredEvidence): EvidenceSummary {
  return {
    evidenceId: item.evidenceId,
    missionCode: item.missionCode,
    createdAt: item.createdAt,
  };
}

/** Comprueba tamaño y firma del archivo, no solo lo que declara el texto. */
function isRealImage(dataUrl: string): boolean {
  const match = DATA_URL.exec(dataUrl);
  if (!match) return false;
  const bytes = Buffer.from(match[2]!, 'base64');
  if (bytes.length === 0 || bytes.length > MAX_IMAGE_BYTES) return false;
  if (match[1] === 'jpeg') return bytes[0] === 0xff && bytes[1] === 0xd8;
  if (match[1] === 'png') return bytes.subarray(1, 4).toString() === 'PNG';
  return bytes.subarray(8, 12).toString() === 'WEBP';
}
