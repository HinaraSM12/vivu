import { useEffect } from 'react';
import { Icon, type IconName } from '../components/ui';
import { defaultCompanionClient } from '../features/companion/companion-client';
import { AboutMeScreen } from '../screens/AboutMeScreen';
import { AchievementsScreen } from '../screens/AchievementsScreen';
import { AvatarScreen } from '../screens/AvatarScreen';
import { CreateMissionScreen } from '../screens/CreateMissionScreen';
import { ExtraPointsScreen } from '../screens/ExtraPointsScreen';
import { AdminScreen } from '../screens/AdminScreen';
import { AuthScreen } from '../screens/AuthScreen';
import { ConsentScreen } from '../screens/ConsentScreen';
import { FacilitatorScreen } from '../screens/FacilitatorScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { MissionsScreen } from '../screens/MissionsScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { ProfessorScreen } from '../screens/ProfessorScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { ProgressScreen } from '../screens/ProgressScreen';
import { RecommendationsScreen } from '../screens/RecommendationsScreen';
import { ResourcesScreen } from '../screens/ResourcesScreen';
import { StudentHeaderNotices } from '../screens/StudentHeaderNotices';
import { SyncScreen } from '../screens/SyncScreen';
import { useVivuController } from './useVivuController';

const STUDENT_DESTINATIONS = [
  'Inicio',
  'Misiones',
  'Recomendaciones',
  'Progreso',
  'Recursos',
  'Sincronización',
  'Perfil',
] as const;

const FACILITATOR_DESTINATIONS = [
  'Resumen',
  'Estudiantes asignados',
  'Seguimientos',
  'Recursos',
  'Perfil',
] as const;

const PROFESSOR_DESTINATIONS = [
  'Resumen',
  'Mis recursos registrados',
  'Registrar nuevo apoyo',
  'Estado de moderación',
  'Perfil',
] as const;

const ADMIN_DESTINATIONS = [
  'Resumen',
  'Usuarios y asignaciones',
  'Misiones',
  'Recursos',
  'Reglas de ludificación',
  'Recomendaciones / IA',
  'Microcuestionarios',
  'Analítica',
  'Exportaciones',
] as const;

const DESTINATION_ICONS: Record<string, IconName> = {
  Inicio: 'home',
  Misiones: 'target',
  Recomendaciones: 'bulb',
  Progreso: 'chart',
  Recursos: 'book',
  Sincronización: 'sync',
  Perfil: 'user',
  Resumen: 'home',
};

const ROLE_LABELS = {
  STUDENT: 'Estudiante',
  PROFESSOR: 'Docente',
  FACILITATOR: 'Facilitación',
  ADMIN: 'Administración',
};

export function App() {
  const vm = useVivuController();
  const {
    session,
    activeViewRole,
    setActiveViewRole,
    activeSection,
    setActiveSection,
    statusBanner,
    errorMessage,
    consent,
    profile,
    progressSummary,
    syncSummary,
    handleLogout,
  } = vm;

  const studentId =
    session && consent?.status === 'accepted' && activeViewRole === 'STUDENT'
      ? session.user.userId
      : null;
  const activeDays = progressSummary?.weeklyActiveDays ?? 0;

  useEffect(() => {
    if (!studentId) return;
    defaultCompanionClient.claimDaily(studentId, 'ENTER');
    if (activeDays >= 3) {
      defaultCompanionClient.claimDaily(studentId, 'STREAK');
    }
  }, [studentId, activeDays]);

  if (!session) {
    return <AuthScreen vm={vm} />;
  }

  const userRoles = session.user.roles;
  const primaryRole = userRoles[0] ?? 'STUDENT';
  const isAuthorizedForActiveView =
    userRoles.includes(activeViewRole) ||
    ((activeViewRole === 'FACILITATOR' || activeViewRole === 'PROFESSOR') &&
      userRoles.includes('ADMIN'));

  const destinations =
    activeViewRole === 'STUDENT'
      ? STUDENT_DESTINATIONS
      : activeViewRole === 'PROFESSOR'
        ? PROFESSOR_DESTINATIONS
        : activeViewRole === 'FACILITATOR'
          ? FACILITATOR_DESTINATIONS
          : ADMIN_DESTINATIONS;

  const needsConsentGate =
    activeViewRole === 'STUDENT' && consent?.status !== 'accepted';
  const needsOnboardingGate =
    activeViewRole === 'STUDENT' &&
    consent?.status === 'accepted' &&
    !profile?.onboardingCompleted;

  return (
    <main className="platform-shell">
      <header className="role-header">
        <h1>
          Vivu<span className="sr-only"> · Acompañamiento académico</span>
        </h1>
        <div className="header-actions">
          <span className="sync-pill">
            {syncSummary?.connectivity === 'OFFLINE'
              ? 'Sin conexión'
              : 'Conectado'}
          </span>
          <span className="role-chip">{ROLE_LABELS[primaryRole]}</span>
          <button
            type="button"
            className="btn btn-tertiary"
            onClick={handleLogout}
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      {statusBanner ? (
        <div className="alert-info" role="status">
          {statusBanner}
        </div>
      ) : null}

      {errorMessage ? (
        <div className="alert-error" role="alert">
          {errorMessage}
        </div>
      ) : null}

      {!isAuthorizedForActiveView ? (
        <section className="card" role="alert">
          <h2>Acceso no autorizado (403)</h2>
          <p className="subtitle">
            Tu cuenta con rol <strong>{primaryRole}</strong> no tiene permisos
            para acceder al panel de <strong>{activeViewRole}</strong>.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setActiveViewRole(primaryRole);
              setActiveSection(
                primaryRole === 'STUDENT' ? 'Inicio' : 'Resumen',
              );
            }}
          >
            Volver a mi panel ({primaryRole})
          </button>
        </section>
      ) : needsConsentGate ? (
        <ConsentScreen vm={vm} />
      ) : needsOnboardingGate ? (
        <OnboardingScreen vm={vm} />
      ) : (
        <div className="app-layout">
          <nav
            className="app-nav"
            aria-label={`Navegación principal ${activeViewRole}`}
          >
            <ul className="nav-list">
              {destinations.map((dest) => (
                <li
                  key={dest}
                  className={
                    dest === 'Recomendaciones' || dest === 'Sincronización'
                      ? 'nav-secondary'
                      : undefined
                  }
                >
                  <button
                    type="button"
                    className="nav-item"
                    aria-current={activeSection === dest ? 'page' : undefined}
                    onClick={() => setActiveSection(dest)}
                  >
                    <Icon name={DESTINATION_ICONS[dest] ?? 'chevron'} />
                    {dest}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="app-content">
            {activeViewRole === 'STUDENT' ? (
              <div className="stack">
                <StudentHeaderNotices vm={vm} />
                {activeSection === 'Inicio' && progressSummary ? (
                  <HomeScreen vm={vm} />
                ) : null}
                {activeSection === 'Misiones' ? (
                  <MissionsScreen vm={vm} />
                ) : null}
                {activeSection === 'Progreso' && progressSummary ? (
                  <ProgressScreen vm={vm} />
                ) : null}
                {activeSection === 'Recomendaciones' ? (
                  <RecommendationsScreen vm={vm} />
                ) : null}
                {activeSection === 'Recursos' ? (
                  <ResourcesScreen vm={vm} />
                ) : null}
                {activeSection === 'Sincronización' && syncSummary ? (
                  <SyncScreen vm={vm} />
                ) : null}
                {activeSection === 'Perfil' ? <ProfileScreen vm={vm} /> : null}
                {activeSection === 'Logros' ? (
                  <AchievementsScreen vm={vm} />
                ) : null}
                {activeSection === 'Puntos extra' ? (
                  <ExtraPointsScreen vm={vm} />
                ) : null}
                {activeSection === 'Mi avatar' ? (
                  <AvatarScreen vm={vm} />
                ) : null}
                {activeSection === 'Crear misión' ? (
                  <CreateMissionScreen vm={vm} />
                ) : null}
                {activeSection === 'Sobre mí' ? (
                  <AboutMeScreen vm={vm} />
                ) : null}
              </div>
            ) : null}

            {activeViewRole === 'PROFESSOR' ? (
              <ProfessorScreen vm={vm} />
            ) : null}
            {activeViewRole === 'FACILITATOR' ? (
              <FacilitatorScreen vm={vm} />
            ) : null}
            {activeViewRole === 'ADMIN' ? <AdminScreen vm={vm} /> : null}

            <details className="dev-tools">
              <summary>Herramientas de prueba</summary>
              <p className="subtitle" style={{ marginBottom: '0.5rem' }}>
                Verificación de protección de rutas RBAC:
              </p>
              <div className="actions">
                <button
                  type="button"
                  className="btn btn-tertiary"
                  onClick={() => setActiveViewRole('STUDENT')}
                >
                  Probar ruta STUDENT
                </button>
                <button
                  type="button"
                  className="btn btn-tertiary"
                  onClick={() => setActiveViewRole('FACILITATOR')}
                >
                  Probar ruta FACILITATOR
                </button>
                <button
                  type="button"
                  className="btn btn-tertiary"
                  onClick={() => setActiveViewRole('ADMIN')}
                >
                  Probar ruta ADMIN
                </button>
              </div>
            </details>
          </div>
        </div>
      )}
    </main>
  );
}
