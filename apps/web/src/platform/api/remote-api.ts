import type { AuthSession } from '../../features/auth/auth-client';
import {
  type CompanionClient,
  type CompanionState,
  defaultCompanionClient,
} from '../../features/companion/companion-client';
import type { SyncStatusSummaryView } from '../../features/sync/offline-sync-client';
import type { FacilitatorBoard, VivuApi } from './vivu-api';

export interface RemoteApiOptions {
  baseUrl: string;
  fetchImplementation?: typeof fetch;
  companion?: CompanionClient;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const OFFLINE_MESSAGE =
  'No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.';

function onlineSummary(): SyncStatusSummaryView {
  return {
    connectivity: navigator.onLine ? 'ONLINE' : 'OFFLINE',
    pendingCount: 0,
    syncedCount: 0,
    lastSyncedAt: null,
    serverCursor: '',
    outbox: [],
  };
}

export function createRemoteApi(options: RemoteApiOptions): VivuApi {
  const companion = options.companion ?? defaultCompanionClient;
  const send = options.fetchImplementation ?? fetch.bind(globalThis);
  // Los tokens viven solo en memoria: al recargar se vuelve a iniciar sesión.
  let accessToken: string | null = null;
  let refreshToken: string | null = null;
  let companionQueue: Promise<unknown> = Promise.resolve();

  const keep = (session: AuthSession) => {
    accessToken = session.accessToken;
    refreshToken = session.refreshToken;
    return session;
  };

  async function call<T>(
    method: string,
    path: string,
    body?: unknown,
    retry = true,
  ): Promise<T> {
    let response: Response;
    try {
      response = await send(`${options.baseUrl}${path}`, {
        method,
        headers: {
          Accept: 'application/json',
          ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
    } catch {
      throw new ApiError(0, 'NETWORK', OFFLINE_MESSAGE);
    }

    if (
      response.status === 401 &&
      retry &&
      refreshToken &&
      !path.startsWith('/auth/')
    ) {
      keep(
        await call<AuthSession>(
          'POST',
          '/auth/refresh',
          { refreshToken },
          false,
        ),
      );
      return call<T>(method, path, body, false);
    }

    const text = await response.text();
    const data = (text ? JSON.parse(text) : null) as unknown;
    if (!response.ok) {
      const problem = (data ?? {}) as { code?: string; message?: unknown };
      throw new ApiError(
        response.status,
        problem.code ?? 'UNKNOWN',
        typeof problem.message === 'string'
          ? problem.message
          : 'El servidor no pudo completar la acción.',
      );
    }
    return data as T;
  }

  const get = <T>(path: string) => call<T>('GET', path);
  const post = <T>(path: string, body: unknown = {}) =>
    call<T>('POST', path, body);
  const mission = (code: string, step: string, body?: unknown) =>
    post(`/missions/${encodeURIComponent(code)}/${step}`, body);

  return {
    offlineQueue: false,

    async login(input) {
      return keep(await post<AuthSession>('/auth/login', input));
    },
    async register({ email, password, confirmPassword }) {
      if (password !== confirmPassword) {
        throw new ApiError(
          400,
          'PASSWORD_MISMATCH',
          'La confirmación de contraseña no coincide.',
        );
      }
      return keep(
        await post<AuthSession>('/auth/register', { email, password }),
      );
    },
    async logout() {
      await companionQueue;
      const token = refreshToken;
      try {
        if (token) await post('/auth/logout', { refreshToken: token });
      } finally {
        accessToken = null;
        refreshToken = null;
        companion.disconnect();
      }
    },

    async loadStudentContext() {
      const [consent, preferences, profile] = await Promise.all([
        get('/me/consent'),
        get('/me/personalization-preferences'),
        get('/me/profile'),
      ]);
      return { consent, preferences, profile } as Awaited<
        ReturnType<VivuApi['loadStudentContext']>
      >;
    },
    async loadWorkspace(_studentId, filter, category) {
      const query = new URLSearchParams({ filter });
      if (category !== 'ALL') query.set('category', category);
      const [
        missions,
        allMissions,
        progress,
        resources,
        recovery,
        responses,
        recommendations,
      ] = await Promise.all([
        get(`/missions?${query.toString()}`),
        get('/missions'),
        get('/progress'),
        get('/resources'),
        get('/recovery'),
        get<Array<{ surveyCode: string }>>('/surveys/my-responses'),
        get('/recommendations'),
      ]);
      return {
        missions,
        allMissions,
        progress,
        resources,
        recovery,
        submittedSurveys: responses.map((r) => r.surveyCode),
        sync: onlineSummary(),
        recommendations,
      } as Awaited<ReturnType<VivuApi['loadWorkspace']>>;
    },
    async connectCompanion(studentId) {
      const { state } = await get<{ state: Partial<CompanionState> | null }>(
        '/me/companion',
      );
      companion.connect(studentId, state, (next) => {
        // En serie, para que un cambio anterior no pise a uno posterior.
        companionQueue = companionQueue
          .then(() => call('PUT', '/me/companion', { state: next }))
          .catch(() => undefined);
      });
    },

    async acceptMission(_studentId, code) {
      await mission(code, 'accept');
    },
    async startMission(_studentId, code) {
      await mission(code, 'start');
    },
    async pauseMission(_studentId, code) {
      await mission(code, 'pause');
    },
    async skipMission(_studentId, code, reason) {
      await mission(code, 'skip', { reason });
    },
    async completeMission(_studentId, code, reflectionNote) {
      const result = (await mission(code, 'complete', { reflectionNote })) as {
        feedback?: Awaited<ReturnType<VivuApi['completeMission']>>;
      };
      return result.feedback ?? null;
    },
    async activateRecovery(_studentId, choice) {
      await post('/recovery/activate', { choice });
      await post('/recommendations/refresh');
    },
    async submitSurvey(_studentId, code, answers) {
      await post(`/surveys/${encodeURIComponent(code)}/submit`, { answers });
    },

    async refreshRecommendations() {
      return post('/recommendations/refresh');
    },
    async recordRecommendationAction(_studentId, id, action, extra) {
      await post(`/recommendations/${encodeURIComponent(id)}/action`, {
        action,
        ...extra,
      });
    },

    async setConnectivity() {
      return onlineSummary();
    },
    async enqueueOfflineAction() {
      return onlineSummary();
    },
    async flushOutbox() {
      return onlineSummary();
    },

    async acceptConsent(_studentId, preferences) {
      await post('/me/consent', preferences);
    },
    async withdrawConsent() {
      await companionQueue;
      await post('/me/consent/withdraw');
    },
    async saveProfile(_studentId, preferences, profile) {
      await call('PUT', '/me/personalization-preferences', preferences);
      await call('PUT', '/me/profile', profile);
    },

    async submitResourceProposal(input) {
      return post('/resources/submissions', input);
    },

    async loadFacilitatorBoard() {
      const students = await get<FacilitatorBoard['students']>(
        '/facilitator/students',
      );
      const details = await Promise.all(
        students.map((s) =>
          get<Pick<FacilitatorBoard, 'notes' | 'commitments'>>(
            `/facilitator/students/${encodeURIComponent(s.studentId)}`,
          ),
        ),
      );
      return {
        students,
        notes: details.flatMap((d) => d.notes),
        commitments: details.flatMap((d) => d.commitments),
      };
    },
    async createNote(_facilitatorId, studentId, summary) {
      await post(
        `/facilitator/students/${encodeURIComponent(studentId)}/notes`,
        { summary },
      );
    },
    async createCommitment(_facilitatorId, studentId, title, agreedStep) {
      await post(
        `/facilitator/students/${encodeURIComponent(studentId)}/commitments`,
        { title, agreedStep },
      );
    },

    async loadAdminBoard() {
      const [overview, auditLogs, analytics] = await Promise.all([
        get<{ recommenderWeights: unknown }>('/admin/overview'),
        get('/admin/audit-logs'),
        get('/analytics/pilot-summary'),
      ]);
      return {
        weights: overview.recommenderWeights,
        auditLogs,
        analytics,
      } as Awaited<ReturnType<VivuApi['loadAdminBoard']>>;
    },
    async updateWeights(_adminId, weights) {
      await call('PUT', '/admin/recommender-config', { weights });
    },
    async generateExport() {
      return post('/admin/exports/anonymized');
    },

    async listEvidence() {
      return get('/me/evidence');
    },
    async getEvidenceImage(_studentId, evidenceId) {
      const item = await get<{ dataUrl: string }>(
        `/me/evidence/${encodeURIComponent(evidenceId)}`,
      );
      return item.dataUrl;
    },
    async addEvidence(_studentId, missionCode, dataUrl) {
      await post('/me/evidence', { missionCode, dataUrl });
    },
    async removeEvidence(_studentId, evidenceId) {
      await call('DELETE', `/me/evidence/${encodeURIComponent(evidenceId)}`);
    },
  };
}
