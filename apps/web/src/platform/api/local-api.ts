import { defaultAdminClient } from '../../features/admin/admin-client';
import { defaultAnalyticsClient } from '../../features/analytics/analytics-client';
import { defaultAuthClient } from '../../features/auth/auth-client';
import { defaultEvidenceClient } from '../../features/companion/evidence-client';
import { defaultFacilitatorClient } from '../../features/facilitator/facilitator-client';
import { defaultGamificationClient } from '../../features/gamification/gamification-client';
import { defaultRecommendationClient } from '../../features/recommendations/recommendation-client';
import { defaultSprint4Client } from '../../features/resources-surveys-recovery/sprint4-client';
import { defaultStudentContextClient } from '../../features/student/student-context-client';
import { defaultOfflineSyncClient } from '../../features/sync/offline-sync-client';
import type { VivuApi } from './vivu-api';

/** Datos de demostración en este dispositivo, sin servidor. */
export const localApi: VivuApi = {
  offlineQueue: true,

  async login(input) {
    return defaultAuthClient.login(input);
  },
  async register(input) {
    return defaultAuthClient.registerStudent(input);
  },
  async logout() {
    defaultAuthClient.logout();
  },

  async loadStudentContext(studentId) {
    return {
      consent: defaultStudentContextClient.getConsent(studentId),
      preferences: defaultStudentContextClient.getPreferences(studentId),
      profile: defaultStudentContextClient.getProfile(studentId),
    };
  },
  async loadWorkspace(studentId, filter, category, llmMode) {
    const sync = defaultOfflineSyncClient.getSyncSummary(studentId);
    return {
      missions: defaultGamificationClient.listStudentMissions(
        studentId,
        filter,
        category,
      ),
      allMissions: defaultGamificationClient.listStudentMissions(
        studentId,
        'all',
        'ALL',
      ),
      progress: defaultGamificationClient.getStudentProgress(studentId),
      resources: defaultSprint4Client.listPublishedResources('ALL'),
      recovery: defaultSprint4Client.getRecoveryState(studentId),
      submittedSurveys: defaultSprint4Client.getSubmittedSurveys(studentId),
      sync,
      recommendations:
        sync.connectivity === 'OFFLINE'
          ? defaultOfflineSyncClient.generateOfflineDeterministicRecommendations(
              studentId,
            )
          : defaultRecommendationClient.listRecommendations(studentId, llmMode),
    };
  },
  async connectCompanion() {
    // El cliente de acompañamiento ya guarda en este dispositivo.
  },

  async acceptMission(studentId, code) {
    defaultGamificationClient.acceptMission(studentId, code);
  },
  async startMission(studentId, code) {
    defaultGamificationClient.startMission(studentId, code);
  },
  async pauseMission(studentId, code) {
    defaultGamificationClient.pauseMission(studentId, code);
  },
  async skipMission(studentId, code, reason) {
    defaultGamificationClient.skipMission(studentId, code, reason);
  },
  async completeMission(studentId, code, note) {
    return (
      defaultGamificationClient.completeMission(studentId, code, note)
        .feedback ?? null
    );
  },
  async activateRecovery(studentId, choice) {
    defaultSprint4Client.activateRecovery(studentId, choice);
    defaultRecommendationClient.refreshRecommendations(studentId, 'contextual');
  },
  async submitSurvey(studentId, surveyCode) {
    defaultSprint4Client.submitSurvey(studentId, surveyCode);
  },

  async refreshRecommendations(studentId, mode) {
    return defaultRecommendationClient.refreshRecommendations(studentId, mode);
  },
  async recordRecommendationAction(studentId, id, action, extra) {
    defaultRecommendationClient.recordAction(studentId, id, action, extra);
  },

  async setConnectivity(studentId, mode) {
    return defaultOfflineSyncClient.setConnectivity(studentId, mode);
  },
  async enqueueOfflineAction(studentId) {
    return defaultOfflineSyncClient.enqueueOfflineAction(
      studentId,
      'MISSION_ACCEPT',
      'Aceptaste una misión sin conexión',
    );
  },
  async flushOutbox(studentId) {
    return defaultOfflineSyncClient.flushOutbox(studentId);
  },

  async acceptConsent(studentId, preferences) {
    defaultStudentContextClient.acceptConsent(studentId, preferences);
  },
  async withdrawConsent(studentId) {
    defaultStudentContextClient.withdrawConsent(studentId);
    defaultEvidenceClient.clear(studentId);
  },
  async saveProfile(studentId, preferences, profile) {
    defaultStudentContextClient.updatePreferences(studentId, preferences);
    defaultStudentContextClient.saveProfile(studentId, profile);
  },

  async submitResourceProposal(input) {
    return defaultSprint4Client.submitResourceProposal(input);
  },

  async loadFacilitatorBoard(facilitatorId) {
    return {
      students: defaultFacilitatorClient.listAssignedStudents(facilitatorId),
      notes: defaultFacilitatorClient.listNotes(facilitatorId),
      commitments: defaultFacilitatorClient.listCommitments(facilitatorId),
    };
  },
  async createNote(facilitatorId, studentId, summary) {
    defaultFacilitatorClient.createNote(facilitatorId, studentId, summary);
  },
  async createCommitment(facilitatorId, studentId, title, step) {
    defaultFacilitatorClient.createCommitment(
      facilitatorId,
      studentId,
      title,
      step,
    );
  },

  async loadAdminBoard() {
    const state = defaultAdminClient.getState();
    return {
      weights: state.weights,
      auditLogs: state.auditLogs,
      analytics: defaultAnalyticsClient.getPilotSummary(),
    };
  },
  async updateWeights(adminId, weights) {
    defaultAdminClient.updateWeights(adminId, weights);
  },
  async generateExport(adminId) {
    return defaultAdminClient.generateExport(adminId);
  },

  async listEvidence(studentId) {
    return defaultEvidenceClient.list(studentId);
  },
  async getEvidenceImage(studentId, evidenceId) {
    return defaultEvidenceClient.image(studentId, evidenceId);
  },
  async addEvidence(studentId, missionCode, dataUrl) {
    defaultEvidenceClient.add(studentId, missionCode, dataUrl);
  },
  async removeEvidence(studentId, evidenceId) {
    defaultEvidenceClient.remove(studentId, evidenceId);
  },
};
