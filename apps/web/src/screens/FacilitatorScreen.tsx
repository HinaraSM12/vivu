import { useState } from 'react';
import type { VivuController } from '../app/useVivuController';
import { ScreenHeader } from '../components/ui';

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pendiente',
  OPEN: 'Abierto',
  IN_PROGRESS: 'En curso',
  COMPLETED: 'Cumplido',
  CANCELLED: 'Cancelado',
};

export function FacilitatorScreen({ vm }: { vm: VivuController }) {
  const {
    session,
    assignedStudents,
    facilitatorNotes,
    facilitatorCommitments,
    facNoteInput,
    setFacNoteInput,
    facCommitmentTitleInput,
    setFacCommitmentTitleInput,
    facCommitmentStepInput,
    setFacCommitmentStepInput,
    handleCreateNote,
    handleCreateCommitment,
  } = vm;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  if (!session) return null;

  const selected =
    assignedStudents.find((s) => s.studentId === selectedId) ??
    assignedStudents[0];
  const notes = facilitatorNotes.filter(
    (n) => n.studentId === selected?.studentId,
  );
  const commitments = facilitatorCommitments.filter(
    (c) => c.studentId === selected?.studentId,
  );

  return (
    <div className="stack">
      <ScreenHeader
        tone="teal"
        pose="hola"
        title="Acompañamiento"
        subtitle="Tus estudiantes asignados. Son señales para conversar, no calificaciones."
      />

      <section className="card">
        <h3>Estudiantes asignados</h3>
        {assignedStudents.length === 0 ? (
          <p>Aún no tienes estudiantes asignados.</p>
        ) : null}
        <ul className="plain-list">
          {assignedStudents.map((student) => (
            <li key={student.studentId}>
              <h4>{student.displayName}</h4>
              <p>
                {student.engineeringProgram} · Semestre {student.semester}
              </p>
              <p>
                <strong>{student.continuityLabel}</strong> ·{' '}
                {student.weeklyCompletedMissions} misiones esta semana ·{' '}
                {student.openCommitmentsCount} compromisos abiertos
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                aria-pressed={student.studentId === selected?.studentId}
                onClick={() => setSelectedId(student.studentId)}
              >
                Acompañar a {student.displayName}
              </button>
            </li>
          ))}
        </ul>
      </section>

      {selected ? (
        <>
          <section className="card">
            <h3>Nota para {selected.displayName}</h3>
            <div className="form-field">
              <label htmlFor="fac-note-input">
                ¿Qué conversaron? Evita etiquetas sobre la persona.
              </label>
              <textarea
                id="fac-note-input"
                className="vivu-input"
                value={facNoteInput}
                onChange={(e) => setFacNoteInput(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleCreateNote(selected.studentId)}
            >
              Guardar nota
            </button>
            {notes.length > 0 ? (
              <ul>
                {notes.map((note) => (
                  <li key={note.noteId}>{note.summary}</li>
                ))}
              </ul>
            ) : null}
          </section>

          <section className="card">
            <h3>Compromiso acordado</h3>
            <div className="form-field">
              <label htmlFor="fac-com-title">Compromiso</label>
              <input
                id="fac-com-title"
                className="vivu-input"
                value={facCommitmentTitleInput}
                onChange={(e) => setFacCommitmentTitleInput(e.target.value)}
                placeholder="Ej. Asistir al taller de planificación"
              />
            </div>
            <div className="form-field">
              <label htmlFor="fac-com-step">Primer paso</label>
              <input
                id="fac-com-step"
                className="vivu-input"
                value={facCommitmentStepInput}
                onChange={(e) => setFacCommitmentStepInput(e.target.value)}
                placeholder="Ej. Reservar el martes a las 10"
              />
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleCreateCommitment(selected.studentId)}
            >
              Guardar compromiso
            </button>
            {commitments.length > 0 ? (
              <ul>
                {commitments.map((item) => (
                  <li key={item.commitmentId}>
                    <strong>{item.title}</strong> ·{' '}
                    {STATUS_LABELS[item.status] ?? item.status}. Primer paso:{' '}
                    {item.agreedStep}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        </>
      ) : null}
    </div>
  );
}
