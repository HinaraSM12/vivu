import type { VivuController } from '../app/useVivuController';
import { Meter, ScreenHeader } from '../components/ui';
import {
  DAILY_TASKS,
  type DailyCode,
  todayKey,
} from '../features/companion/companion-client';
import { useCompanion } from '../features/companion/useCompanion';

export function ExtraPointsScreen({ vm }: { vm: VivuController }) {
  const companion = useCompanion(vm.session?.user.userId ?? '');
  const done = companion.dailyDone[todayKey()] ?? [];
  const codes = Object.keys(DAILY_TASKS) as DailyCode[];
  const max = codes.reduce((sum, c) => sum + DAILY_TASKS[c].points, 0);
  const earned = done.reduce((sum, c) => sum + DAILY_TASKS[c].points, 0);

  return (
    <div className="stack">
      <ScreenHeader
        tone="clay"
        pose="hola"
        title="Puntos extra"
        subtitle={`Llevas ${companion.points} puntos en total`}
      />
      <section className="card">
        <h3>
          Hoy: {earned} de {max} puntos
        </h3>
        <Meter value={earned} max={max} label="Puntos extra de hoy" />
      </section>
      <ul className="tasks">
        {codes.map((code) => (
          <li key={code} className={done.includes(code) ? 'task done' : 'task'}>
            <span className="task-mark" aria-hidden="true">
              {done.includes(code) ? '✓' : ''}
            </span>
            <span>
              <strong>{DAILY_TASKS[code].label}</strong>
              <small>
                +{DAILY_TASKS[code].points} ·{' '}
                {done.includes(code) ? '¡Listo!' : 'Pendiente'}
              </small>
            </span>
          </li>
        ))}
      </ul>
      <p className="muted">Si un día no entras, no pierdes puntos.</p>
    </div>
  );
}
