import { type FormEvent, useRef, useState } from 'react';
import type {
  AdminAnonymizedExportView,
  AdminAuditLogView,
  AdminRecommenderWeightsView,
} from '../features/admin/admin-client';
import type { PilotAnalyticsSummaryView } from '../features/analytics/analytics-client';
import {
  type AuthSession,
  SEED_DEMO_PASSWORD,
} from '../features/auth/auth-client';
import { defaultCompanionClient } from '../features/companion/companion-client';
import type {
  FacilitatorCommitmentView,
  FacilitatorNoteView,
  FacilitatorStudentSummaryView,
} from '../features/facilitator/facilitator-client';
import type {
  MissionCategoryCode,
  MissionFeedbackBannerView,
  MissionListFilter,
  StudentMissionView,
  StudentProgressSummaryView,
} from '../features/gamification/gamification-client';
import type {
  RecommendationLlmMode,
  RecommendationView,
  StudentRecommendationAction,
} from '../features/recommendations/recommendation-client';
import type {
  InstitutionalResourceView,
  RecoveryChoiceCode,
  RecoveryStateView,
  ResourceCategoryCode,
} from '../features/resources-surveys-recovery/sprint4-client';
import type {
  PerceivedLoad,
  PreferredTone,
  StudentConsentRecord,
  StudentPersonalizationPreferences,
  StudentProfileRecord,
} from '../features/student/student-context-client';
import type {
  ConnectivityState,
  SyncStatusSummaryView,
} from '../features/sync/offline-sync-client';
import type { RoleCode } from '../local-data/session-snapshot';
import { vivuApi as api } from '../platform/api';
import type { SurveyAnswer } from '../platform/api/vivu-api';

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

  // Descarta respuestas que lleguen después de cerrar sesión.
  const sessionGeneration = useRef(0);

  // Sprint 3: Misiones, Ludificación No Competitiva y Progreso
  const [allMissions, setAllMissions] = useState<StudentMissionView[]>([]);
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

  // Sprint 8 y 9: Administración, operación y analítica del piloto
  const [adminWeights, setAdminWeights] =
    useState<AdminRecommenderWeightsView | null>(null);
  const [adminAuditLogs, setAdminAuditLogs] = useState<AdminAuditLogView[]>([]);
  const [adminExport, setAdminExport] =
    useState<AdminAnonymizedExportView | null>(null);
  const [pilotAnalytics, setPilotAnalytics] =
    useState<PilotAnalyticsSummaryView | null>(null);

  /** Ejecuta una acción y muestra el problema en pantalla si falla. */
  const run = async (task: () => Promise<void>) => {
    setErrorMessage(null);
    try {
      await task();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'No pudimos completar la acción. Inténtalo de nuevo.',
      );
    }
  };

  const loadFacilitatorBoard = async (facilitatorId: string) => {
    const board = await api.loadFacilitatorBoard(facilitatorId);
    setAssignedStudents(board.students);
    setFacilitatorNotes(board.notes);
    setFacilitatorCommitments(board.commitments);
  };

  const loadAdminBoard = async () => {
    const board = await api.loadAdminBoard();
    setAdminWeights(board.weights);
    setAdminAuditLogs(board.auditLogs);
    setPilotAnalytics(board.analytics);
  };

  const refreshWorkspace = async (
    studentId: string,
    filter: MissionListFilter = missionFilter,
    category: MissionCategoryCode | 'ALL' = missionCategoryFilter,
  ) => {
    const generation = sessionGeneration.current;
    const workspace = await api.loadWorkspace(
      studentId,
      filter,
      category,
      llmMode,
    );
    if (generation !== sessionGeneration.current) return;
    setMissions(workspace.missions);
    setAllMissions(workspace.allMissions);
    setProgressSummary(workspace.progress);
    setPublishedResources(workspace.resources);
    setRecoveryState(workspace.recovery);
    setSubmittedSurveyCodes(workspace.submittedSurveys);
    setSyncSummary(workspace.sync);
    setRecommendations(workspace.recommendations);
  };

  const loadStudent = async (studentId: string) => {
    const context = await api.loadStudentContext(studentId);
    const { consent: loadedConsent, preferences: loadedPrefs } = context;
    const loadedProfile = context.profile;

    // Antes del consentimiento no se piden datos de acompañamiento. Se cargan
    // antes de mostrar la pantalla para no sobrescribirlos.
    if (loadedConsent.status === 'accepted') {
      await api.connectCompanion(studentId);
    }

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

    await refreshWorkspace(studentId, 'all', 'ALL');
  };

  const applyAuthenticatedSession = async (established: AuthSession) => {
    const primaryRole = established.user.roles[0] ?? 'STUDENT';
    const userId = established.user.userId;
    setStatusBanner(null);

    // Se cargan los datos antes de mostrar el panel.
    if (primaryRole === 'STUDENT') {
      await loadStudent(userId);
    } else if (primaryRole === 'FACILITATOR') {
      await loadFacilitatorBoard(userId);
    } else if (primaryRole === 'ADMIN') {
      await loadAdminBoard();
    }
    setSession(established);
    setActiveViewRole(primaryRole);
    setActiveSection(primaryRole === 'STUDENT' ? 'Inicio' : 'Resumen');
  };

  const handleLoginSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void run(async () => {
      await applyAuthenticatedSession(await api.login({ email, password }));
    });
  };

  const handleRegisterSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void run(async () => {
      await applyAuthenticatedSession(
        await api.register({ email, password, confirmPassword }),
      );
    });
  };

  const handleQuickDemoLogin = (demoEmail: string) => {
    void run(async () => {
      await applyAuthenticatedSession(
        await api.login({ email: demoEmail, password: SEED_DEMO_PASSWORD }),
      );
    });
  };

  const handleLogout = () => {
    sessionGeneration.current += 1;
    void api.logout().catch(() => undefined);
    setSession(null);
    setConsent(null);
    setPreferences(null);
    setProfile(null);
    setMissions([]);
    setAllMissions([]);
    setProgressSummary(null);
    setSelectedMissionCode(null);
    setCompletionFeedback(null);
    setAssignedStudents([]);
    setFacilitatorNotes([]);
    setFacilitatorCommitments([]);
    setAdminExport(null);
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
      void run(() =>
        refreshWorkspace(session.user.userId, newFilter, newCategory),
      );
    }
  };

  /** Acción sobre los datos del estudiante seguida de una recarga. */
  const studentAction = (
    task: (studentId: string) => Promise<void>,
    after?: () => void,
  ) => {
    if (!session) return;
    const studentId = session.user.userId;
    void run(async () => {
      await task(studentId);
      await refreshWorkspace(studentId);
      after?.();
    });
  };

  const handleAcceptMission = (missionCode: string) =>
    studentAction(
      (id) => api.acceptMission(id, missionCode),
      () => {
        setSelectedMissionCode(missionCode);
        setCompletionFeedback(null);
        setStatusBanner(
          'Misión aceptada. Puedes empezarla ahora o retomarla cuando mejor se ajuste a tu día.',
        );
      },
    );

  const handleStartMission = (missionCode: string) =>
    studentAction(
      (id) => api.startMission(id, missionCode),
      () => {
        setSelectedMissionCode(missionCode);
        setCompletionFeedback(null);
      },
    );

  const handlePauseMission = (missionCode: string) =>
    studentAction(
      (id) => api.pauseMission(id, missionCode),
      () =>
        setStatusBanner(
          'Misión en pausa. Tu avance se conserva sin ningún tipo de penalización.',
        ),
    );

  const handleSkipMission = (missionCode: string) =>
    studentAction(
      (id) => api.skipMission(id, missionCode, skipReasonInput),
      () => {
        setSkipReasonInput('');
        setSelectedMissionCode(null);
        setStatusBanner(
          'Misión pospuesta para otro momento sin afectar tu nivel ni tus logros.',
        );
      },
    );

  const handleCompleteMission = (missionCode: string) => {
    let feedback: MissionFeedbackBannerView | null = null;
    studentAction(
      async (id) => {
        feedback = await api.completeMission(
          id,
          missionCode,
          reflectionNoteInput,
        );
        defaultCompanionClient.claimDaily(id, 'MISSION');
      },
      () => {
        setReflectionNoteInput('');
        setCompletionFeedback(feedback);
      },
    );
  };

  const handleActivateRecovery = (choice: RecoveryChoiceCode) =>
    studentAction(
      async (id) => {
        await api.activateRecovery(id, choice);
        defaultCompanionClient.recordRecovery(id);
      },
      () =>
        setStatusBanner(
          'Modo recuperación activado sin penalización. Retomar con algo pequeño también cuenta.',
        ),
    );

  const handleRefreshRecommendations = (mode: RecommendationLlmMode) => {
    if (!session) return;
    setLlmMode(mode);
    void run(async () => {
      setRecommendations(
        await api.refreshRecommendations(session.user.userId, mode),
      );
      setStatusBanner(
        mode === 'simulate_failure'
          ? 'Fallback determinista activado (ONLINE_RULES) tras indisponibilidad del componente LLM.'
          : 'Actualizamos tus recomendaciones.',
      );
    });
  };

  const handleRecommendationAction = (
    recommendationId: string,
    action: StudentRecommendationAction,
  ) =>
    studentAction(
      (id) =>
        api.recordRecommendationAction(id, recommendationId, action, {
          editedNotes:
            action === 'EDIT'
              ? editRecNoteInput || 'Meta ajustada a mi ritmo semanal'
              : undefined,
          postponedUntil: action === 'POSTPONE' ? 'Próxima semana' : undefined,
        }),
      () => {
        setEditRecNoteInput('');
        setStatusBanner('Guardamos tu decisión.');
      },
    );

  const handleToggleConnectivity = (mode: ConnectivityState) =>
    studentAction(
      async (id) => {
        await api.setConnectivity(id, mode);
      },
      () =>
        setStatusBanner(
          mode === 'OFFLINE'
            ? 'Estás sin conexión. Tus avances se guardan en este dispositivo.'
            : 'Volvió la conexión. Ya puedes enviar tus cambios pendientes.',
        ),
    );

  const handleEnqueueOfflineAction = () => {
    if (!session) return;
    void run(async () => {
      const summary = await api.enqueueOfflineAction(session.user.userId);
      setSyncSummary(summary);
      setStatusBanner(
        `Cambio guardado. Tienes ${summary.pendingCount} por enviar.`,
      );
    });
  };

  const handleFlushOutbox = () => {
    if (!session) return;
    void run(async () => {
      const summary = await api.flushOutbox(session.user.userId);
      setSyncSummary(summary);
      setStatusBanner('Tus cambios pendientes ya se enviaron.');
    });
  };

  const handleSubmitMicroSurvey = (
    surveyCode: string,
    answers: SurveyAnswer[],
  ) =>
    studentAction(
      (id) => api.submitSurvey(id, surveyCode, answers),
      () => setStatusBanner('¡Gracias por contarnos cómo te fue esta semana!'),
    );

  const handleSubmitProfessorResource = () => {
    if (!contribTitleInput.trim() || !contribSummaryInput.trim()) {
      setErrorMessage(
        'Completa el título y el resumen del recurso institucional.',
      );
      return;
    }
    void run(async () => {
      const created = await api.submitResourceProposal({
        title: contribTitleInput,
        summary: contribSummaryInput,
        category: contribCategoryInput,
        organizerUnit: contribUnitInput,
      });
      setContribTitleInput('');
      setContribSummaryInput('');
      setStatusBanner(
        `Enviaste "${created.title}" a revisión. Se publicará cuando sea aprobado.`,
      );
    });
  };

  const handleCreateNote = (studentId: string) => {
    if (!session || !facNoteInput.trim()) {
      setErrorMessage('Escribe la nota antes de guardarla.');
      return;
    }
    void run(async () => {
      await api.createNote(session.user.userId, studentId, facNoteInput.trim());
      await loadFacilitatorBoard(session.user.userId);
      setFacNoteInput('');
      setStatusBanner('Nota guardada.');
    });
  };

  const handleCreateCommitment = (studentId: string) => {
    if (
      !session ||
      !facCommitmentTitleInput.trim() ||
      !facCommitmentStepInput.trim()
    ) {
      setErrorMessage('Escribe el compromiso y el primer paso acordado.');
      return;
    }
    void run(async () => {
      await api.createCommitment(
        session.user.userId,
        studentId,
        facCommitmentTitleInput.trim(),
        facCommitmentStepInput.trim(),
      );
      await loadFacilitatorBoard(session.user.userId);
      setFacCommitmentTitleInput('');
      setFacCommitmentStepInput('');
      setStatusBanner('Compromiso guardado.');
    });
  };

  const handleUpdateWeights = (
    weights: Omit<AdminRecommenderWeightsView, 'version'>,
  ) => {
    if (!session) return;
    void run(async () => {
      await api.updateWeights(session.user.userId, weights);
      await loadAdminBoard();
      setStatusBanner('Guardamos los nuevos pesos del recomendador.');
    });
  };

  const handleGenerateExport = () => {
    if (!session) return;
    void run(async () => {
      const exported = await api.generateExport(session.user.userId);
      await loadAdminBoard();
      setAdminExport(exported);
      setStatusBanner(
        `Exportación anónima generada con ${exported.participantCount} participantes.`,
      );
    });
  };

  const handleAcceptConsent = () => {
    if (!session) {
      return;
    }
    if (!consentChecked) {
      setErrorMessage(
        'Para continuar debes marcar la casilla de aceptación voluntaria.',
      );
      return;
    }

    const studentId = session.user.userId;
    void run(async () => {
      await api.acceptConsent(studentId, {
        allowPersonalization: true,
        allowOptionalWellbeingContext: allowOptionalWellbeing,
        preferredTone: preferredToneInput,
      });
      await loadStudent(studentId);
      setStatusBanner(
        'Guardamos tu consentimiento. Ahora cuéntanos un poco sobre ti.',
      );
    });
  };

  const handleWithdrawConsent = () => {
    if (!session) {
      return;
    }
    const studentId = session.user.userId;
    void run(async () => {
      // Se borra antes de retirar, mientras todavía se puede guardar.
      defaultCompanionClient.clearPersonalContext(studentId);
      await api.withdrawConsent(studentId);
      const context = await api.loadStudentContext(studentId);
      setConsent(context.consent);
      setPreferences(context.preferences);
      setProfile(context.profile);
      setConsentChecked(false);
      setStatusBanner(
        'Has retirado tu consentimiento. Borramos tus respuestas personales y tus fotos, sin ninguna consecuencia académica.',
      );
    });
  };

  const handleSaveStudentProfile = (skipOptionalWellbeing = false) => {
    if (!session) {
      return;
    }
    const studentId = session.user.userId;
    const wellbeingAllowed = !skipOptionalWellbeing && allowOptionalWellbeing;
    const list = (value: string) =>
      value
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

    void run(async () => {
      if (!wellbeingAllowed) defaultCompanionClient.clearFeelings(studentId);
      await api.saveProfile(
        studentId,
        {
          allowPersonalization: preferences?.allowPersonalization ?? true,
          allowOptionalWellbeingContext: wellbeingAllowed,
          preferredTone: preferredToneInput,
        },
        {
          engineeringProgram: programInput,
          semester: Number(semesterInput),
          perceivedLoad: loadInput,
          difficultSubjects: list(subjectsInput),
          weeklyAvailabilityMinutes: Number(availabilityInput),
          externalResponsibilities: list(responsibilitiesInput),
          studyPractices: list(practicesInput),
          interests: list(interestsInput),
          wellbeingInputs: wellbeingAllowed
            ? {
                motivationLevel: motivationInput,
                stressPerception: loadInput,
                preferredSupportGoal: goalInput,
              }
            : null,
        },
      );
      const context = await api.loadStudentContext(studentId);
      setProfile(context.profile);
      setPreferences(context.preferences);
      await refreshWorkspace(studentId);
      setActiveSection('Inicio');
      setStatusBanner(
        'Tu contexto y preferencias fueron actualizados. Puedes modificarlos cuando quieras.',
      );
    });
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
    allMissions,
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
    offlineQueue: api.offlineQueue,
    handleCreateNote,
    handleCreateCommitment,
    handleUpdateWeights,
    handleGenerateExport,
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
