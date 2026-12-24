import { useState } from 'react';
import type { VivuController } from '../app/useVivuController';
import { Igu, Meter, ScreenHeader } from '../components/ui';
import { defaultCompanionClient } from '../features/companion/companion-client';
import { useCompanion } from '../features/companion/useCompanion';

// Solo gustos y preferencias. Las preguntas sobre estado emocional quedan
// fuera hasta contar con aprobación ética y consentimiento específico.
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
  const { aboutMe } = useCompanion(userId);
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
      <p className="muted">
        <Igu pose="descansa" size={48} motion="none" /> Estas respuestas se
        quedan en este dispositivo y se borran si retiras tu consentimiento.
      </p>
    </div>
  );
}
