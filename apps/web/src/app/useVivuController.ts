import { type FormEvent, useState } from 'react';
import { defaultCompanionClient } from '../features/companion/companion-client';
import {
  type AdminAnonymizedExportView,
  type AdminAuditLogView,
  type AdminRecommenderWeightsView,
  defaultAdminClient,
} from '../features/admin/admin-client';
import {
  defaultAnalyticsClient,
  type PilotAnalyticsSummaryView,
} from '../features/analytics/analytics-client';
import {
  AuthClientError,
  type AuthSession,
  defaultAuthClient,
  SEED_DEMO_PASSWORD,
} from '../features/auth/auth-client';
import {
  defaultFacilitatorClient,
  type FacilitatorCommitmentView,
  type FacilitatorNoteView,
  type FacilitatorStudentSummaryView,
} from '../features/facilitator/facilitator-client';
import {
  defaultGamificationClient,
  type MissionCategoryCode,
  type MissionFeedbackBannerView,
  type MissionListFilter,
  type StudentMissionView,
  type StudentProgressSummaryView,
} from '../features/gamification/gamification-client';
import {
  defaultRecommendationClient,
  type RecommendationLlmMode,
  type RecommendationView,
  type StudentRecommendationAction,
} from '../features/recommendations/recommendation-client';
import {
  defaultSprint4Client,
  type InstitutionalResourceView,
  type RecoveryChoiceCode,
  type RecoveryStateView,
  type ResourceCategoryCode,
} from '../features/resources-surveys-recovery/sprint4-client';
import {
  defaultStudentContextClient,
  type PerceivedLoad,
  type PreferredTone,
  type StudentConsentRecord,
  type StudentPersonalizationPreferences,
  type StudentProfileRecord,
} from '../features/student/student-context-client';
import {
  type ConnectivityState,
  defaultOfflineSyncClient,
  type SyncStatusSummaryView,
} from '../features/sync/offline-sync-client';
import type { RoleCode } from '../local-data/session-snapshot';

export type AuthScreenMode = 'login' | 'register';

export function useVivuController() {
  const [authMode, setAuthMode] = useState<AuthScreenMode>('login');
  const [session, setSession] = useState<AuthSession | null>(null);
  const [activeViewRole, setActiveViewRole] = useState<RoleCode>('STUDENT');
  const [activeSection, setActiveSection] = useState<string>('Inicio');

  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Sprint 2: Consentimiento, Onboarding y Perfil
  const [consent, setConsent] = useState<StudentConsentRecord | null>(null);
  const [preferences, setPreferences] =
    useState<StudentPersonalizationPreferences | null>(null);
  const [profile, setProfile] = useState<StudentProfileRecord | null>(null);
  const [consentChecked, setConsentChecked] = useState<boolean>(false);
  const [allowOptionalWellbeing, setAllowOptionalWellbeing] =
    useState<boolean>(true);
  const [onboardingStep, setOnboardingStep] = useState<number>(1);

  // Campos de formulario de Onboarding / Perfil
  const [programInput, setProgramInput] = useState<string>(
    'Ingeniería de Sistemas e Informática',
  );
  const [semesterInput, setSemesterInput] = useState<number>(1);
  const [loadInput, setLoadInput] = useState<PerceivedLoad>('moderate');
  const [subjectsInput, setSubjectsInput] = useState<string>(
    'Cálculo Diferencial',
  );
  const [availabilityInput, setAvailabilityInput] = useState<number>(120);
  const [responsibilitiesInput, setResponsibilitiesInput] =
    useState<string>('familia');
  const [practicesInput, setPracticesInput] = useState<string>(
    'planificacion_semanal',
  );
  const [interestsInput, setInterestsInput] = useState<string>(
    'organizacion, monitorias',
  );
  const [motivationInput, setMotivationInput] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [goalInput, setGoalInput] = useState<string>(
    'Avanzar con pasos pequeños y realistas cada semana',
  );
  const [preferredToneInput, setPreferredToneInput] =
    useState<PreferredTone>('warm');

  // Sprint 3: Misiones, Ludificación No Competitiva y Progreso
  const [missions, setMissions] = useState<StudentMissionView[]>([]);
  const [progressSummary, setProgressSummary] =
    useState<StudentProgressSummaryView | null>(null);
  const [missionFilter, setMissionFilter] = useState<MissionListFilter>('all');
  const [missionCategoryFilter, setMissionCategoryFilter] = useState<
    MissionCategoryCode | 'ALL'
  >('ALL');
  const [selectedMissionCode, setSelectedMissionCode] = useState<string | null>(
    null,
  );
  const [reflectionNoteInput, setReflectionNoteInput] = useState<string>('');
  const [skipReasonInput, setSkipReasonInput] = useState<string>('');
  const [completionFeedback, setCompletionFeedback] =
    useState<MissionFeedbackBannerView | null>(null);

  // Sprint 4: Recursos Institucionales, Microcuestionarios y Modo Recuperación
  const [publishedResources, setPublishedResources] = useState<
    InstitutionalResourceView[]
  >([]);
  const [recoveryState, setRecoveryState] = useState<RecoveryStateView | null>(
    null,
  );
  const [submittedSurveyCodes, setSubmittedSurveyCodes] = useState<string[]>(
    [],
  );
  const [contribTitleInput, setContribTitleInput] = useState<string>('');
  const [contribSummaryInput, setContribSummaryInput] = useState<string>('');
  const [contribCategoryInput, setContribCategoryInput] =
    useState<ResourceCategoryCode>('ACADEMIC_SUPPORT');
  const [contribUnitInput, setContribUnitInput] = useState<string>(
    'Departamento de Ingeniería de Sistemas',
  );

  // Sprint 5: Recomendador V1 Online (Híbrido Determinista + LLM Instrumental)
  const [recommendations, setRecommendations] = useState<RecommendationView[]>(
    [],
  );
  const [llmMode, setLlmMode] = useState<RecommendationLlmMode>('contextual');
  const [editRecNoteInput, setEditRecNoteInput] = useState<string>('');

  // Sprint 6: PWA Local-First, Outbox y Sincronización Offline (STU-21)
  const [syncSummary, setSyncSummary] = useState<SyncStatusSummaryView | null>(
    null,
  );

  // Sprint 7: Facilitador (support-service, FAC-01..FAC-04)
  const [assignedStudents, setAssignedStudents] = useState<
    FacilitatorStudentSummaryView[]
  >([]);
  const [facilitatorNotes, setFacilitatorNotes] = useState<
    FacilitatorNoteView[]
  >([]);
  const [facilitatorCommitments, setFacilitatorCommitments] = useState<
    FacilitatorCommitmentView[]
  >([]);
  const [facNoteInput, setFacNoteInput] = useState<string>('');
  const [facCommitmentTitleInput, setFacCommitmentTitleInput] =
    useState<string>('');
  const [facCommitmentStepInput, setFacCommitmentStepInput] =
    useState<string>('');

  // Sprint 8: Administración y Operación del Piloto (ADM-01..ADM-05)
  const [adminWeights, setAdminWeights] = useState<AdminRecommenderWeightsView>(
    () => defaultAdminClient.getState().weights,
  );
  const [adminAuditLogs, setAdminAuditLogs] = useState<AdminAuditLogView[]>(
    () => defaultAdminClient.getState().auditLogs,
  );
  const [adminExport, setAdminExport] =
    useState<AdminAnonymizedExportView | null>(null);

  // Sprint 9: Analítica Longitudinal y Preparación del Piloto
  const [pilotAnalytics, setPilotAnalytics] =
    useState<PilotAnalyticsSummaryView>(() =>
      defaultAnalyticsClient.getPilotSummary(),
    );

  const syncFacilitatorState = (facilitatorId: string) => {
    setAssignedStudents(
      defaultFacilitatorClient.listAssignedStudents(facilitatorId),
    );
    setFacilitatorNotes(defaultFacilitatorClient.listNotes(facilitatorId));
    setFacilitatorCommitments(
      defaultFacilitatorClient.listCommitments(facilitatorId),
    );
  };

  const syncGamificationState = (
    studentId: string,
    filter: MissionListFilter = missionFilter,
    category: MissionCategoryCode | 'ALL' = missionCategoryFilter,
  ) => {
    setMissions(
      defaultGamificationClient.listStudentMissions(
        studentId,
        filter,
        category,
      ),
    );
    setProgressSummary(defaultGamificationClient.getStudentProgress(studentId));
    setPublishedResources(defaultSprint4Client.listPublishedResources('ALL'));
    setRecoveryState(defaultSprint4Client.getRecoveryState(studentId));
    setSubmittedSurveyCodes(
      defaultSprint4Client.getSubmittedSurveys(studentId),
    );
    const currentSync = defaultOfflineSyncClient.getSyncSummary(studentId);
    setSyncSummary(currentSync);
    setRecommendations(
      currentSync.connectivity === 'OFFLINE'
        ? defaultOfflineSyncClient.generateOfflineDeterministicRecommendations(
            studentId,
          )
        : defaultRecommendationClient.listRecommendations(studentId, llmMode),
    );
  };

  const syncStudentStateFromStore = (studentId: string) => {
    const loadedConsent = defaultStudentContextClient.getConsent(studentId);
    const loadedPrefs = defaultStudentContextClient.getPreferences(studentId);
    const loadedProfile = defaultStudentContextClient.getProfile(studentId);

    setConsent(loadedConsent);
    setPreferences(loadedPrefs);
    setProfile(loadedProfile);
    setConsentChecked(loadedConsent.status === 'accepted');
    setAllowOptionalWellbeing(loadedPrefs.allowOptionalWellbeingContext);
    setPreferredToneInput(loadedPrefs.preferredTone);

    setProgramInput(
      loadedProfile.engineeringProgram ||
        'Ingeniería de Sistemas e Informática',
    );
    setSemesterInput(loadedProfile.semester || 1);
    setLoadInput(loadedProfile.perceivedLoad || 'moderate');
    setSubjectsInput(loadedProfile.difficultSubjects.join(', '));
    setAvailabilityInput(loadedProfile.weeklyAvailabilityMinutes || 120);
    setResponsibilitiesInput(loadedProfile.externalResponsibilities.join(', '));
    setPracticesInput(loadedProfile.studyPractices.join(', '));
    setInterestsInput(loadedProfile.interests.join(', '));
    setMotivationInput(loadedProfile.wellbeingInputs?.motivationLevel ?? 4);
    setGoalInput(
      loadedProfile.wellbeingInputs?.preferredSupportGoal ??
        'Avanzar con pasos pequeños y realistas cada semana',
    );
    setOnboardingStep(1);
    syncGamificationState(studentId, 'all', 'ALL');
  };

  const applyAuthenticatedSession = (established: AuthSession) => {
    const primaryRole = established.user.roles[0] ?? 'STUDENT';
    setSession(established);
    setActiveViewRole(primaryRole);
    setActiveSection(primaryRole === 'STUDENT' ? 'Inicio' : 'Resumen');
    setStatusBanner(null);

    if (primaryRole === 'STUDENT') {
      syncStudentStateFromStore(established.user.userId);
    }
  };

  const handleLoginSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    try {
      const established = defaultAuthClient.login({ email, password });
      applyAuthenticatedSession(established);
    } catch (error) {
      if (error instanceof AuthClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('No fue posible iniciar sesión en este momento.');
      }
    }
  };

  const handleRegisterSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    try {
      const established = defaultAuthClient.registerStudent({
        email,
        password,
        confirmPassword,
      });
      applyAuthenticatedSession(established);
    } catch (error) {
      if (error instanceof AuthClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('No fue posible crear la cuenta en este momento.');
      }
    }
  };

  const handleQuickDemoLogin = (demoEmail: string) => {
    setErrorMessage(null);
    const established = defaultAuthClient.login({
      email: demoEmail,
      password: SEED_DEMO_PASSWORD,
    });
    applyAuthenticatedSession(established);
  };

  const handleLogout = () => {
    defaultAuthClient.logout();
    setSession(null);
    setConsent(null);
    setPreferences(null);
    setProfile(null);
    setMissions([]);
    setProgressSummary(null);
    setSelectedMissionCode(null);
    setCompletionFeedback(null);
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setErrorMessage(null);
    setStatusBanner(null);
    setAuthMode('login');
  };

  const handleFilterChange = (
    newFilter: MissionListFilter,
    newCategory: MissionCategoryCode | 'ALL' = missionCategoryFilter,
  ) => {
    setMissionFilter(newFilter);
    setMissionCategoryFilter(newCategory);
    if (session) {
      syncGamificationState(session.user.userId, newFilter, newCategory);
    }
  };

  const handleAcceptMission = (missionCode: string) => {
    if (!session) return;
    defaultGamificationClient.acceptMission(session.user.userId, missionCode);
    syncGamificationState(session.user.userId);
    setSelectedMissionCode(missionCode);
    setCompletionFeedback(null);
    setStatusBanner(
      'Misión aceptada. Puedes empezarla ahora o retomarla cuando mejor se ajuste a tu día.',
    );
  };

  const handleStartMission = (missionCode: string) => {
    if (!session) return;
    defaultGamificationClient.startMission(session.user.userId, missionCode);
    syncGamificationState(session.user.userId);
    setSelectedMissionCode(missionCode);
    setCompletionFeedback(null);
  };

  const handlePauseMission = (missionCode: string) => {
    if (!session) return;
    defaultGamificationClient.pauseMission(session.user.userId, missionCode);
    syncGamificationState(session.user.userId);
    setStatusBanner(
      'Misión en pausa. Tu avance se conserva sin ningún tipo de penalización.',
    );
  };

  const handleSkipMission = (missionCode: string) => {
    if (!session) return;
    defaultGamificationClient.skipMission(
      session.user.userId,
      missionCode,
      skipReasonInput,
    );
    syncGamificationState(session.user.userId);
    setSkipReasonInput('');
    setSelectedMissionCode(null);
    setStatusBanner(
      'Misión pospuesta para otro momento sin afectar tu nivel ni tus logros.',
    );
  };

  const handleCompleteMission = (missionCode: string) => {
    if (!session) return;
    const result = defaultGamificationClient.completeMission(
      session.user.userId,
      missionCode,
      reflectionNoteInput,
    );
    defaultCompanionClient.claimDaily(session.user.userId, 'MISSION');
    syncGamificationState(session.user.userId);
    setReflectionNoteInput('');
    setCompletionFeedback(result.feedback ?? null);
  };

  const handleActivateRecovery = (choice: RecoveryChoiceCode) => {
    if (!session) return;
    const updated = defaultSprint4Client.activateRecovery(
      session.user.userId,
      choice,
    );
    setRecoveryState(updated);
    defaultCompanionClient.recordRecovery(session.user.userId);
    setRecommendations(
      defaultRecommendationClient.refreshRecommendations(
        session.user.userId,
        llmMode,
      ),
    );
    setStatusBanner(
      'Modo recuperación activado sin penalización. Retomar con algo pequeño también cuenta.',
    );
  };

  const handleRefreshRecommendations = (mode: RecommendationLlmMode) => {
    if (!session) return;
    setLlmMode(mode);
    const refreshed = defaultRecommendationClient.refreshRecommendations(
      session.user.userId,
      mode,
    );
    setRecommendations(refreshed);
    setStatusBanner(
      mode === 'simulate_failure'
        ? 'Fallback determinista activado (ONLINE_RULES) tras indisponibilidad del componente LLM.'
        : 'Recomendaciones actualizadas con reglas deterministas v1.0.0.',
    );
  };

  const handleRecommendationAction = (
    recommendationId: string,
    action: StudentRecommendationAction,
  ) => {
    if (!session) return;
    const updated = defaultRecommendationClient.recordAction(
      session.user.userId,
      recommendationId,
      action,
      {
        editedNotes:
          action === 'EDIT'
            ? editRecNoteInput || 'Meta ajustada a mi ritmo semanal'
            : undefined,
        postponedUntil: action === 'POSTPONE' ? 'Próxima semana' : undefined,
      },
    );
    setRecommendations(updated);
    syncGamificationState(session.user.userId);
    setEditRecNoteInput('');
    setStatusBanner(
      `Acción de agencia «${action}» registrada sobre la recomendación con trazabilidad completa.`,
    );
  };

  const handleToggleConnectivity = (mode: ConnectivityState) => {
    if (!session) return;
    const summary = defaultOfflineSyncClient.setConnectivity(
      session.user.userId,
      mode,
    );
    setSyncSummary(summary);
    if (mode === 'OFFLINE') {
      setRecommendations(
        defaultOfflineSyncClient.generateOfflineDeterministicRecommendations(
          session.user.userId,
        ),
      );
      setStatusBanner(
        'Modo sin conexión (OFFLINE) activo. Tus avances se guardan localmente en la cola Outbox y el recomendador usa reglas deterministas locales (OFFLINE_RULES).',
      );
    } else {
      setRecommendations(
        defaultRecommendationClient.refreshRecommendations(
          session.user.userId,
          llmMode,
        ),
      );
      setStatusBanner(
        'Conexión restablecida (ONLINE). Puedes sincronizar tus acciones pendientes en la cola Outbox.',
      );
    }
  };

  const handleEnqueueOfflineAction = () => {
    if (!session) return;
    const summary = defaultOfflineSyncClient.enqueueOfflineAction(
      session.user.userId,
      'MISSION_ACCEPT',
      'Aceptación local de misión MIS-WEL-01 en modo sin conexión',
    );
    setSyncSummary(summary);
    setStatusBanner(
      `Acción guardada en la cola Outbox (${summary.pendingCount} pendiente(s) de sincronizar).`,
    );
  };

  const handleFlushOutbox = () => {
    if (!session) return;
    const summary = defaultOfflineSyncClient.flushOutbox(session.user.userId);
    setSyncSummary(summary);
    setStatusBanner(
      `Cola Outbox sincronizada idempotentemente con el servidor (${summary.syncedCount} acción(es) sincronizada(s)).`,
    );
  };

  const handleSubmitMicroSurvey = (surveyCode: string) => {
    if (!session) return;
    const submitted = defaultSprint4Client.submitSurvey(
      session.user.userId,
      surveyCode,
    );
    setSubmittedSurveyCodes(submitted);
    setStatusBanner(
      `Microcuestionario ${surveyCode} registrado. ¡Gracias por compartir tu experiencia esta semana!`,
    );
  };

  const handleSubmitProfessorResource = () => {
    if (!contribTitleInput.trim() || !contribSummaryInput.trim()) {
      setErrorMessage(
        'Completa el título y el resumen del recurso institucional.',
      );
      return;
    }
    setErrorMessage(null);
    const created = defaultSprint4Client.submitResourceProposal({
      title: contribTitleInput,
      summary: contribSummaryInput,
      category: contribCategoryInput,
      organizerUnit: contribUnitInput,
    });
    setContribTitleInput('');
    setContribSummaryInput('');
    setStatusBanner(
      `Propuesta de recurso "${created.title}" (${created.code}) enviada en estado ${created.status} para revisión humana.`,
    );
  };

  const handleAcceptConsent = () => {
    if (!session) {
      return;
    }
    if (!consentChecked) {
      setErrorMessage(
        'Para continuar con el onboarding del piloto debes marcar la casilla de aceptación voluntaria.',
      );
      return;
    }

    setErrorMessage(null);
    const result = defaultStudentContextClient.acceptConsent(
      session.user.userId,
      {
        allowPersonalization: true,
        allowOptionalWellbeingContext: allowOptionalWellbeing,
        preferredTone: preferredToneInput,
      },
    );
    setConsent(result.consent);
    setPreferences(result.preferences);
    setOnboardingStep(1);
    setStatusBanner(
      'Consentimiento informado v1.0 registrado. Ahora configuremos tu contexto inicial.',
    );
  };

  const handleWithdrawConsent = () => {
    if (!session) {
      return;
    }
    const result = defaultStudentContextClient.withdrawConsent(
      session.user.userId,
    );
    defaultCompanionClient.clearPersonalContext(session.user.userId);
    setConsent(result.consent);
    setPreferences(result.preferences);
    setProfile(defaultStudentContextClient.getProfile(session.user.userId));
    setConsentChecked(false);
    setStatusBanner(
      'Has retirado tu consentimiento. Se detuvo la personalización y se limpió el contexto opcional de bienestar sin ninguna consecuencia académica.',
    );
  };

  const handleSaveStudentProfile = (skipOptionalWellbeing = false) => {
    if (!session) {
      return;
    }
    setErrorMessage(null);

    try {
      defaultStudentContextClient.updatePreferences(session.user.userId, {
        allowPersonalization: preferences?.allowPersonalization ?? true,
        allowOptionalWellbeingContext: skipOptionalWellbeing
          ? false
          : allowOptionalWellbeing,
        preferredTone: preferredToneInput,
      });

      const saved = defaultStudentContextClient.saveProfile(
        session.user.userId,
        {
          engineeringProgram: programInput,
          semester: Number(semesterInput),
          perceivedLoad: loadInput,
          difficultSubjects: subjectsInput
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          weeklyAvailabilityMinutes: Number(availabilityInput),
          externalResponsibilities: responsibilitiesInput
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          studyPractices: practicesInput
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          interests: interestsInput
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          wellbeingInputs:
            !skipOptionalWellbeing && allowOptionalWellbeing
              ? {
                  motivationLevel: motivationInput,
                  stressPerception: loadInput,
                  preferredSupportGoal: goalInput,
                }
              : null,
        },
      );

      setProfile(saved);
      setPreferences(
        defaultStudentContextClient.getPreferences(session.user.userId),
      );
      setActiveSection('Inicio');
      setStatusBanner(
        'Tu contexto y preferencias fueron actualizados. Puedes modificarlos cuando quieras.',
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'No fue posible guardar el perfil.',
      );
    }
  };

  return {
    authMode,
    setAuthMode,
    session,
    setSession,
    activeViewRole,
    setActiveViewRole,
    activeSection,
    setActiveSection,
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    setShowPassword,
    errorMessage,
    setErrorMessage,
    statusBanner,
    setStatusBanner,
    consent,
    setConsent,
    preferences,
    setPreferences,
    profile,
    setProfile,
    consentChecked,
    setConsentChecked,
    allowOptionalWellbeing,
    setAllowOptionalWellbeing,
    onboardingStep,
    setOnboardingStep,
    programInput,
    setProgramInput,
    semesterInput,
    setSemesterInput,
    loadInput,
    setLoadInput,
    subjectsInput,
    setSubjectsInput,
    availabilityInput,
    setAvailabilityInput,
    responsibilitiesInput,
    setResponsibilitiesInput,
    practicesInput,
    setPracticesInput,
    interestsInput,
    setInterestsInput,
    motivationInput,
    setMotivationInput,
    goalInput,
    setGoalInput,
    preferredToneInput,
    setPreferredToneInput,
    missions,
    setMissions,
    progressSummary,
    setProgressSummary,
    missionFilter,
    setMissionFilter,
    missionCategoryFilter,
    setMissionCategoryFilter,
    selectedMissionCode,
    setSelectedMissionCode,
    reflectionNoteInput,
    setReflectionNoteInput,
    skipReasonInput,
    setSkipReasonInput,
    completionFeedback,
    setCompletionFeedback,
    publishedResources,
    setPublishedResources,
    recoveryState,
    setRecoveryState,
    submittedSurveyCodes,
    setSubmittedSurveyCodes,
    contribTitleInput,
    setContribTitleInput,
    contribSummaryInput,
    setContribSummaryInput,
    contribCategoryInput,
    setContribCategoryInput,
    contribUnitInput,
    setContribUnitInput,
    recommendations,
    setRecommendations,
    llmMode,
    setLlmMode,
    editRecNoteInput,
    setEditRecNoteInput,
    syncSummary,
    setSyncSummary,
    assignedStudents,
    setAssignedStudents,
    facilitatorNotes,
    setFacilitatorNotes,
    facilitatorCommitments,
    setFacilitatorCommitments,
    facNoteInput,
    setFacNoteInput,
    facCommitmentTitleInput,
    setFacCommitmentTitleInput,
    facCommitmentStepInput,
    setFacCommitmentStepInput,
    adminWeights,
    setAdminWeights,
    adminAuditLogs,
    setAdminAuditLogs,
    adminExport,
    setAdminExport,
    pilotAnalytics,
    setPilotAnalytics,
    syncFacilitatorState,
    syncGamificationState,
    syncStudentStateFromStore,
    applyAuthenticatedSession,
    handleLoginSubmit,
    handleRegisterSubmit,
    handleQuickDemoLogin,
    handleLogout,
    handleFilterChange,
    handleAcceptMission,
    handleStartMission,
    handlePauseMission,
    handleSkipMission,
    handleCompleteMission,
    handleActivateRecovery,
    handleRefreshRecommendations,
    handleRecommendationAction,
    handleToggleConnectivity,
    handleEnqueueOfflineAction,
    handleFlushOutbox,
    handleSubmitMicroSurvey,
    handleSubmitProfessorResource,
    handleAcceptConsent,
    handleWithdrawConsent,
    handleSaveStudentProfile,
  };
}

export type VivuController = ReturnType<typeof useVivuController>;
