import type {
  AdminAnonymizedExportView,
  AdminAuditLogView,
  AdminRecommenderWeightsView,
} from '../../features/admin/admin-client';
import type { PilotAnalyticsSummaryView } from '../../features/analytics/analytics-client';
import type { AuthSession } from '../../features/auth/auth-client';
import type { EvidenceItem } from '../../features/companion/evidence-client';
import type {
  FacilitatorCommitmentView,
  FacilitatorNoteView,
  FacilitatorStudentSummaryView,
} from '../../features/facilitator/facilitator-client';
import type {
  MissionCategoryCode,
  MissionFeedbackBannerView,
  MissionListFilter,
  StudentMissionView,
  StudentProgressSummaryView,
} from '../../features/gamification/gamification-client';
import type {
  RecommendationLlmMode,
  RecommendationView,
  StudentRecommendationAction,
} from '../../features/recommendations/recommendation-client';
import type {
  InstitutionalResourceView,
  RecoveryChoiceCode,
  RecoveryStateView,
  ResourceCategoryCode,
} from '../../features/resources-surveys-recovery/sprint4-client';
import type {
  StudentConsentRecord,
  StudentPersonalizationPreferences,
  StudentProfileRecord,
} from '../../features/student/student-context-client';
import type {
  ConnectivityState,
  SyncStatusSummaryView,
} from '../../features/sync/offline-sync-client';

export interface StudentContext {
  consent: StudentConsentRecord;
  preferences: StudentPersonalizationPreferences;
  profile: StudentProfileRecord;
}

export interface Workspace {
  missions: StudentMissionView[];
  allMissions: StudentMissionView[];
  progress: StudentProgressSummaryView;
  resources: InstitutionalResourceView[];
  recovery: RecoveryStateView;
  submittedSurveys: string[];
  sync: SyncStatusSummaryView;
  recommendations: RecommendationView[];
}

export interface SurveyAnswer {
  questionId: string;
  numericValue?: 1 | 2 | 3 | 4 | 5;
  choiceValue?: string;
  textValue?: string;
}

export type PreferencesInput = Pick<
  StudentPersonalizationPreferences,
  'allowPersonalization' | 'allowOptionalWellbeingContext' | 'preferredTone'
>;

export type ProfileInput = Omit<
  StudentProfileRecord,
  'studentId' | 'onboardingCompleted' | 'version' | 'updatedAt'
>;

export interface ResourceProposalInput {
  title: string;
  summary: string;
  category: ResourceCategoryCode;
  organizerUnit: string;
}

export interface FacilitatorBoard {
  students: FacilitatorStudentSummaryView[];
  notes: FacilitatorNoteView[];
  commitments: FacilitatorCommitmentView[];
}

export interface AdminBoard {
  weights: AdminRecommenderWeightsView;
  auditLogs: AdminAuditLogView[];
  analytics: PilotAnalyticsSummaryView;
}

export type Credentials = { email: string; password: string };

/** Todo lo que la interfaz necesita, con o sin servidor. */
export interface VivuApi {
  /** Solo el modo local simula trabajo sin conexión. */
  readonly offlineQueue: boolean;

  login(input: Credentials): Promise<AuthSession>;
  register(
    input: Credentials & { confirmPassword: string },
  ): Promise<AuthSession>;
  logout(): Promise<void>;

  loadStudentContext(studentId: string): Promise<StudentContext>;
  loadWorkspace(
    studentId: string,
    filter: MissionListFilter,
    category: MissionCategoryCode | 'ALL',
    llmMode: RecommendationLlmMode,
  ): Promise<Workspace>;
  connectCompanion(studentId: string): Promise<void>;

  acceptMission(studentId: string, code: string): Promise<void>;
  startMission(studentId: string, code: string): Promise<void>;
  pauseMission(studentId: string, code: string): Promise<void>;
  skipMission(studentId: string, code: string, reason: string): Promise<void>;
  completeMission(
    studentId: string,
    code: string,
    reflectionNote: string,
  ): Promise<MissionFeedbackBannerView | null>;
  activateRecovery(
    studentId: string,
    choice: RecoveryChoiceCode,
  ): Promise<void>;
  submitSurvey(
    studentId: string,
    surveyCode: string,
    answers: SurveyAnswer[],
  ): Promise<void>;

  refreshRecommendations(
    studentId: string,
    mode: RecommendationLlmMode,
  ): Promise<RecommendationView[]>;
  recordRecommendationAction(
    studentId: string,
    recommendationId: string,
    action: StudentRecommendationAction,
    extra: { editedNotes?: string; postponedUntil?: string },
  ): Promise<void>;

  setConnectivity(
    studentId: string,
    mode: ConnectivityState,
  ): Promise<SyncStatusSummaryView>;
  enqueueOfflineAction(studentId: string): Promise<SyncStatusSummaryView>;
  flushOutbox(studentId: string): Promise<SyncStatusSummaryView>;

  acceptConsent(
    studentId: string,
    preferences: PreferencesInput,
  ): Promise<void>;
  withdrawConsent(studentId: string): Promise<void>;
  saveProfile(
    studentId: string,
    preferences: PreferencesInput,
    profile: ProfileInput,
  ): Promise<void>;

  submitResourceProposal(
    input: ResourceProposalInput,
  ): Promise<InstitutionalResourceView>;

  loadFacilitatorBoard(facilitatorId: string): Promise<FacilitatorBoard>;
  createNote(
    facilitatorId: string,
    studentId: string,
    summary: string,
  ): Promise<void>;
  createCommitment(
    facilitatorId: string,
    studentId: string,
    title: string,
    agreedStep: string,
  ): Promise<void>;

  loadAdminBoard(): Promise<AdminBoard>;
  updateWeights(
    adminId: string,
    weights: Omit<AdminRecommenderWeightsView, 'version'>,
  ): Promise<void>;
  generateExport(adminId: string): Promise<AdminAnonymizedExportView>;

  listEvidence(studentId: string): Promise<EvidenceItem[]>;
  getEvidenceImage(studentId: string, evidenceId: string): Promise<string>;
  addEvidence(
    studentId: string,
    missionCode: string,
    dataUrl: string,
  ): Promise<void>;
  removeEvidence(studentId: string, evidenceId: string): Promise<void>;
}
