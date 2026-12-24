/**
 * Contrato entre la web y el servidor. Solo corre si VITE_E2E_URL apunta a un
 * gateway en marcha; compara la forma de las respuestas con el modo local.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { SEED_DEMO_PASSWORD } from '../../features/auth/auth-client';
import { CompanionClient } from '../../features/companion/companion-client';
import { localApi } from './local-api';
import { createRemoteApi } from './remote-api';

const url = import.meta.env.VITE_E2E_URL as string | undefined;
const EMAILS: Record<string, string> = {
  student: 'est.activo@vivu.local',
  facilitator: 'facilitador.ingenieria@vivu.local',
  professor: 'profesor.ingenieria@vivu.local',
  admin: 'admin.piloto@vivu.local',
};
const PHOTO = `data:image/jpeg;base64,${btoa(
  String.fromCharCode(0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4),
)}`;

/** Claves que la web usa (modo local) y que el servidor no devuelve. */
function missing(local: unknown, remote: unknown, path = ''): string[] {
  if (Array.isArray(local)) {
    if (!Array.isArray(remote)) return [`${path}: no es una lista`];
    return local.length && remote.length
      ? missing(local[0], remote[0], `${path}[0]`)
      : [];
  }
  if (local && typeof local === 'object') {
    if (!remote || typeof remote !== 'object') return [`${path}: falta`];
    return Object.entries(local).flatMap(([key, value]) => {
      const other = (remote as Record<string, unknown>)[key];
      if (value === null || value === undefined) return [];
      if (other === undefined) return [`${path}.${key}`];
      return missing(value, other, `${path}.${key}`);
    });
  }
  return [];
}

describe.skipIf(!url)('web contra el servidor', () => {
  const companion = new CompanionClient();
  const api = () => createRemoteApi({ baseUrl: url!, companion });
  const student = api();
  let id = '';

  const demo = async (client: typeof student, role: string) =>
    (
      await client.login({
        email: EMAILS[role]!,
        password: SEED_DEMO_PASSWORD,
      })
    ).user.userId;

  beforeAll(async () => {
    id = await demo(student, 'student');
  });

  it('estudiante: consentimiento, perfil y espacio de trabajo', async () => {
    const preferences = {
      allowPersonalization: true,
      allowOptionalWellbeingContext: true,
      preferredTone: 'warm' as const,
    };
    await student.acceptConsent(id, preferences);
    await student.saveProfile(id, preferences, {
      engineeringProgram: 'Ingeniería Química',
      semester: 3,
      perceivedLoad: 'moderate',
      difficultSubjects: ['Cálculo'],
      weeklyAvailabilityMinutes: 120,
      externalResponsibilities: [],
      studyPractices: [],
      interests: [],
      wellbeingInputs: {
        motivationLevel: 4,
        stressPerception: 'moderate',
        preferredSupportGoal: 'Avanzar',
      },
    });
    const context = await student.loadStudentContext(id);
    expect(context.profile.engineeringProgram).toBe('Ingeniería Química');
    expect(context.profile.onboardingCompleted).toBe(true);

    const local = await localApi.loadStudentContext(
      '00000000-0000-4000-8000-000000000004',
    );
    expect(missing(local, context)).toEqual([]);

    const localWork = await localApi.loadWorkspace(
      '00000000-0000-4000-8000-000000000004',
      'all',
      'ALL',
      'contextual',
    );
    const work = await student.loadWorkspace(id, 'all', 'ALL', 'contextual');
    expect(missing({ ...localWork, sync: {} }, work)).toEqual([]);
    await student.loadWorkspace(id, 'today', 'ALL', 'contextual');
  });

  it('estudiante: misiones, recuperación, check-in y sugerencias', async () => {
    const code = 'MIS-WEL-01';
    await student.acceptMission(id, code);
    await student.startMission(id, code);
    await student.pauseMission(id, code);
    await student.startMission(id, code);
    const feedback = await student.completeMission(id, code, 'Bien');
    expect(feedback).not.toBeNull();
    await student.activateRecovery(id, 'MICRO_MISSION_5M');
    await student.submitSurvey(id, 'SUR-WEEKLY-V1', [
      { questionId: 'weekly_load_manageable', numericValue: 4 },
      { questionId: 'weekly_time_fit', numericValue: 4 },
      { questionId: 'weekly_concrete_step_low_pressure', numericValue: 4 },
    ]);
    const work = await student.loadWorkspace(id, 'all', 'ALL', 'contextual');
    expect(work.submittedSurveys).toContain('SUR-WEEKLY-V1');
    const [first] = work.recommendations;
    expect(first).toBeDefined();
    await student.recordRecommendationAction(
      id,
      first!.recommendationId,
      'EDIT',
      { editedNotes: 'A mi ritmo' },
    );
  });

  it('estudiante: acompañamiento y fotos se guardan en el servidor', async () => {
    await student.connectCompanion(id);
    companion.recordFeeling(id, 2, 'cansancio');
    await student.logout();

    await demo(student, 'student');
    await student.connectCompanion(id);
    expect(companion.getState(id).feelings[0]?.mood).toBe(2);

    await student.addEvidence(id, 'MIS-WEL-01', PHOTO);
    const [photo] = await student.listEvidence(id);
    expect(await student.getEvidenceImage(id, photo!.evidenceId)).toBe(PHOTO);
    await student.removeEvidence(id, photo!.evidenceId);
    expect(await student.listEvidence(id)).toEqual([]);

    await student.withdrawConsent(id);
    await expect(student.listEvidence(id)).rejects.toMatchObject({
      status: 403,
    });
  });

  it('facilitación: cohorte, nota y compromiso', async () => {
    const client = api();
    const facilitator = await demo(client, 'facilitator');
    const board = await client.loadFacilitatorBoard(facilitator);
    const local = await localApi.loadFacilitatorBoard(
      '00000000-0000-4000-8000-000000000002',
    );
    expect(missing(local, board)).toEqual([]);
    const target = board.students[0]!.studentId;
    await client.createNote(facilitator, target, 'Conversamos');
    await client.createCommitment(facilitator, target, 'Taller', 'Inscribirme');
    const after = await client.loadFacilitatorBoard(facilitator);
    expect(after.notes.map((n) => n.summary)).toContain('Conversamos');
    expect(after.commitments.map((c) => c.title)).toContain('Taller');
  });

  it('docencia: proponer un recurso', async () => {
    const client = api();
    await demo(client, 'professor');
    const created = await client.submitResourceProposal({
      title: 'Monitoría de prueba',
      summary: 'Martes en el bloque M3',
      category: 'ACADEMIC_SUPPORT',
      organizerUnit: 'Departamento',
    });
    expect(created.status).toBe('PENDING_REVIEW');
  });

  it('administración: tablero, pesos y exportación', async () => {
    const client = api();
    const admin = await demo(client, 'admin');
    const board = await client.loadAdminBoard();
    const local = await localApi.loadAdminBoard();
    expect(missing(local, board)).toEqual([]);
    await client.updateWeights(admin, {
      needFit: 0.35,
      timeFit: 0.2,
      difficultyFit: 0.15,
      continuityFit: 0.15,
      resourceFit: 0.1,
      diversityFit: 0.05,
    });
    expect((await client.loadAdminBoard()).weights.needFit).toBe(0.35);
    const exported = await client.generateExport(admin);
    expect(exported.records.length).toBeGreaterThan(0);
  });
});
