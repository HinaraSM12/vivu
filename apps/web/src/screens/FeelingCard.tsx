import { useState } from 'react';
import type { VivuController } from '../app/useVivuController';
import {
  defaultCompanionClient,
  MOODS,
  type MoodValue,
  todayKey,
} from '../features/companion/companion-client';
import { useCompanion } from '../features/companion/useCompanion';

/**
 * Pregunta opcional sobre cómo se siente hoy. Solo aparece si la persona
 * aceptó el contexto de bienestar. No diagnostica ni puntúa.
 */
export function FeelingCard({ vm }: { vm: VivuController }) {
  const userId = vm.session?.user.userId ?? '';
  const { feelings } = useCompanion(userId);
  const [note, setNote] = useState('');
  const [editing, setEditing] = useState(false);

  if (!vm.preferences?.allowOptionalWellbeingContext) return null;

  const today = feelings.find((entry) => entry.date === todayKey());
  const answer = (mood: MoodValue | null) => {
    defaultCompanionClient.recordFeeling(
      userId,
      mood,
      mood === null ? '' : note,
    );
    setEditing(false);
  };

  if (today && !editing) {
    return (
      <section className="card">
        <h3>Cómo te sientes hoy</h3>
        <p>
          {today.mood === null
            ? 'Hoy preferiste no responder. Está bien.'
            : `Registraste: ${MOODS[today.mood - 1]!.label}.`}
        </p>
        {today.mood !== null && today.mood <= 2 ? (
          <div className="alert-info">
            <p>
              Gracias por contarlo. Si quieres hablar con alguien, Bienestar
              Universitario ofrece espacios de escucha. Si es urgente, busca
              ayuda ahora en la línea de emergencias 123.
            </p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => vm.setActiveSection('Recursos')}
            >
              Ver apoyos de bienestar
            </button>
          </div>
        ) : null}
        <button
          type="button"
          className="btn btn-tertiary"
          onClick={() => {
            setNote(today.note);
            setEditing(true);
          }}
        >
          Cambiar mi respuesta
        </button>
      </section>
    );
  }

  return (
    <section className="card">
      <h3>¿Cómo te sientes hoy?</h3>
      <p className="muted">
        Es opcional, no es un diagnóstico y nadie más lo ve.
      </p>
      <div className="form-field">
        <label htmlFor="feeling-note">
          ¿Quieres añadir algo? (opcional, antes de elegir)
        </label>
        <input
          id="feeling-note"
          className="vivu-input"
          maxLength={280}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>
      <div className="chips">
        {MOODS.map((mood) => (
          <button
            key={mood.value}
            type="button"
            className="chip"
            onClick={() => answer(mood.value)}
          >
            {mood.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="btn btn-tertiary"
        onClick={() => answer(null)}
      >
        Prefiero no responder
      </button>
    </section>
  );
}
