import { Igu } from '../components/ui';
import type { VivuController } from '../app/useVivuController';

export function StudentHeaderNotices({ vm }: { vm: VivuController }) {
  const {
    activeSection,
    setActiveSection,
    profile,
    setSelectedMissionCode,
    completionFeedback,
    setCompletionFeedback,
  } = vm;

  return (
    <>
      {activeSection === 'Inicio' && profile ? (
        <p className="context-line">
          <strong>{profile.engineeringProgram}</strong> · Semestre{' '}
          {profile.semester} · {profile.weeklyAvailabilityMinutes} min por
          semana
        </p>
      ) : null}

      {completionFeedback ? (
        <div className="celebration" role="status">
          <Igu pose="celebra" size={140} />
          <h3>Misión completada: {completionFeedback.missionTitle}</h3>
          <p>{completionFeedback.encouragingMessage}</p>
          <p>
            <strong>{completionFeedback.levelProgressSummary}</strong>
          </p>
          {completionFeedback.unlockedAchievement ? (
            <p>
              Logro personal desbloqueado:{' '}
              <strong>{completionFeedback.unlockedAchievement.title}</strong> —{' '}
              {completionFeedback.unlockedAchievement.description}
            </p>
          ) : null}
          <div className="actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setCompletionFeedback(null);
                setSelectedMissionCode(null);
                setActiveSection('Progreso');
              }}
            >
              Ver progreso
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setCompletionFeedback(null);
                setSelectedMissionCode(null);
                setActiveSection('Misiones');
              }}
            >
              Elegir otra misión
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
