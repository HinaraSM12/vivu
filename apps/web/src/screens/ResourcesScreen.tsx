import { useState } from 'react';
import type { VivuController } from '../app/useVivuController';
import { LinkCard, ScreenHeader } from '../components/ui';
import { defaultCompanionClient } from '../features/companion/companion-client';
import { useCompanion } from '../features/companion/useCompanion';
import { RESOURCE_LABELS } from './labels';

export function ResourcesScreen({ vm }: { vm: VivuController }) {
  const { publishedResources } = vm;
  const userId = vm.session?.user.userId ?? '';
  const companion = useCompanion(userId);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const selected = publishedResources.find((r) => r.code === selectedCode);

  if (selected) {
    const vote = companion.usefulVotes[selected.code];
    const facts = [
      ['Dónde', selected.locationOrLink],
      ['Horario', selected.scheduleInfo],
      ['Modalidad', selected.modality],
      ['Cómo inscribirte o contactar', selected.contactInfo],
      ['Para quién es', selected.targetAudience],
      ['Quién lo organiza', selected.organizerUnit],
    ];
    return (
      <div className="stack">
        <button
          type="button"
          className="btn btn-tertiary back"
          onClick={() => setSelectedCode(null)}
        >
          Volver a los recursos
        </button>
        <ScreenHeader
          tone="teal"
          pose="frente"
          title={selected.title}
          subtitle={RESOURCE_LABELS[selected.category]}
        />
        <p>{selected.summary}</p>
        <dl className="card facts">
          {facts.map(([term, value]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <fieldset className="card chips">
          <legend>¿Te fue útil esta información?</legend>
          <button
            type="button"
            className="chip"
            aria-pressed={vote === true}
            onClick={() =>
              defaultCompanionClient.voteUseful(userId, selected.code, true)
            }
          >
            Sí, me sirve
          </button>
          <button
            type="button"
            className="chip"
            aria-pressed={vote === false}
            onClick={() =>
              defaultCompanionClient.voteUseful(userId, selected.code, false)
            }
          >
            No por ahora
          </button>
        </fieldset>
      </div>
    );
  }

  return (
    <div className="stack">
      <ScreenHeader
        tone="teal"
        pose="frente"
        title="Catálogo de recursos institucionales verificados"
        subtitle="Solo apoyos revisados y vigentes de la Sede Medellín."
      />
      <div className="grid">
        {publishedResources.map((res) => (
          <LinkCard
            key={res.code}
            title={res.title}
            detail={`${RESOURCE_LABELS[res.category]} · ${res.scheduleInfo}`}
            onClick={() => {
              defaultCompanionClient.viewResource(userId, res.code);
              setSelectedCode(res.code);
            }}
          />
        ))}
      </div>
    </div>
  );
}
