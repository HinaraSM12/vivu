import { type FormEvent, useState } from 'react';
import type { VivuController } from '../app/useVivuController';
import { ScreenHeader } from '../components/ui';
import { defaultCompanionClient } from '../features/companion/companion-client';

export function CreateMissionScreen({ vm }: { vm: VivuController }) {
  const [title, setTitle] = useState('');
  const [steps, setSteps] = useState(['', '', '']);
  const [error, setError] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const created = defaultCompanionClient.addOwnMission(
      vm.session?.user.userId ?? '',
      title,
      steps,
    );
    if (!created) {
      setError('Ponle un nombre y al menos un paso.');
      return;
    }
    vm.setActiveSection('Misiones');
  };

  return (
    <div className="stack">
      <ScreenHeader
        tone="purple"
        pose="estudia"
        title="Crear mi misión"
        subtitle="Pequeña y concreta funciona mejor."
      />
      {error ? (
        <div className="alert-error" role="alert">
          {error}
        </div>
      ) : null}
      <form onSubmit={submit} className="card" noValidate>
        <div className="form-field">
          <label htmlFor="own-title">Nombre de la misión</label>
          <input
            id="own-title"
            className="vivu-input"
            value={title}
            maxLength={80}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        {steps.map((step, index) => (
          <div key={index} className="form-field">
            <label htmlFor={`own-step-${index}`}>Paso {index + 1}</label>
            <input
              id={`own-step-${index}`}
              className="vivu-input"
              value={step}
              maxLength={120}
              onChange={(e) =>
                setSteps(
                  steps.map((s, i) => (i === index ? e.target.value : s)),
                )
              }
            />
          </div>
        ))}
        <div className="actions">
          <button type="submit" className="btn btn-primary">
            Crear misión
          </button>
          <button
            type="button"
            className="btn btn-tertiary"
            onClick={() => vm.setActiveSection('Misiones')}
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
