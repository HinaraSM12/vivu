import { useState } from 'react';
import type { VivuController } from '../app/useVivuController';
import { Igu, Meter, ScreenHeader } from '../components/ui';
import {
  defaultCompanionClient,
  MOODS,
} from '../features/companion/companion-client';
import { useCompanion } from '../features/companion/useCompanion';

// Gustos y preferencias. Cómo se siente cada día se pregunta en Inicio, solo
// con el contexto de bienestar activado.
const QUESTIONS = [
  {
    id: 'likes',
    prompt: '¿Qué te gusta hacer?',
    options: ['Deporte', 'Música', 'Leer', 'Videojuegos', 'Arte', 'Naturaleza'],
  },
  {
    id: 'study',
    prompt: '¿Cómo prefieres estudiar?',
    options: ['Solo', 'En grupo', 'Con ejemplos', 'Con videos', 'Escribiendo'],
  },
  {
    id: 'moment',
    prompt: '¿En qué momento rindes mejor?',
    options: ['Mañana', 'Tarde', 'Noche', 'Varía'],
  },
  {
    id: 'goals',
    prompt: '¿Qué quieres de la universidad este semestre?',
    options: [
      'Organizarme',
      'Entender mejor',
      'Conocer gente',
      'Explorar apoyos',
      'Equilibrar mi tiempo',
    ],
  },
];

export function AboutMeScreen({ vm }: { vm: VivuController }) {
  const userId = vm.session?.user.userId ?? '';
  const { aboutMe, feelings } = useCompanion(userId);
  const [index, setIndex] = useState(0);
  const question = QUESTIONS[index]!;
  const selected = aboutMe[question.id] ?? [];
  const answered = QUESTIONS.filter(
    (q) => (aboutMe[q.id]?.length ?? 0) > 0,
  ).length;

  return (
    <div className="stack">
      <ScreenHeader
        tone="teal"
        pose="frente"
        title="Sobre mí"
        subtitle="Una pregunta a la vez. Puedes saltar la que quieras."
      />
      <Meter
        value={answered}
        max={QUESTIONS.length}
        label="Preguntas respondidas"
      />
      <fieldset className="card chips">
        <legend>{question.prompt}</legend>
        {question.options.map((option) => (
          <button
            key={option}
            type="button"
            className="chip"
            aria-pressed={selected.includes(option)}
            onClick={() =>
              defaultCompanionClient.answerAboutMe(
                userId,
                question.id,
                selected.includes(option)
                  ? selected.filter((o) => o !== option)
                  : [...selected, option],
              )
            }
          >
            {option}
          </button>
        ))}
      </fieldset>
      <div className="actions">
        {index < QUESTIONS.length - 1 ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setIndex(index + 1)}
          >
            {selected.length > 0 ? 'Siguiente' : 'Ahora no'}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => vm.setActiveSection('Perfil')}
          >
            Terminar
          </button>
        )}
        {index > 0 ? (
          <button
            type="button"
            className="btn btn-tertiary"
            onClick={() => setIndex(index - 1)}
          >
            Anterior
          </button>
        ) : null}
      </div>
      {feelings.length > 0 ? (
        <section className="card">
          <h3>Cómo te has sentido</h3>
          <ul>
            {[...feelings]
              .reverse()
              .slice(0, 7)
              .map((entry) => (
                <li key={entry.date}>
                  {entry.date}:{' '}
                  {entry.mood === null
                    ? 'preferiste no responder'
                    : MOODS[entry.mood - 1]!.label}
                  {entry.note ? ` · ${entry.note}` : ''}
                </li>
              ))}
          </ul>
          <button
            type="button"
            className="btn btn-tertiary"
            onClick={() => defaultCompanionClient.clearFeelings(userId)}
          >
            Borrar este historial
          </button>
        </section>
      ) : null}
      <p className="muted">
        <Igu pose="descansa" size={48} motion="none" /> Estas respuestas son
        solo tuyas y se borran si retiras tu consentimiento.
      </p>
    </div>
  );
}
