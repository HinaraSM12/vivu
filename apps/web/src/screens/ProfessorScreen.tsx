import type { VivuController } from '../app/useVivuController';
import { ScreenHeader } from '../components/ui';
import { type ResourceCategoryCode } from '../features/resources-surveys-recovery/sprint4-client';

export function ProfessorScreen({ vm }: { vm: VivuController }) {
  const {
    contribTitleInput,
    setContribTitleInput,
    contribSummaryInput,
    setContribSummaryInput,
    contribCategoryInput,
    setContribCategoryInput,
    contribUnitInput,
    setContribUnitInput,
    handleSubmitProfessorResource,
  } = vm;

  return (
    <div className="stack">
      <ScreenHeader
        tone="purple"
        pose="frente"
        title="Recursos para estudiantes"
        subtitle="Comparte monitorías, talleres y semilleros. Se publican después de una revisión."
      />
      <section className="card">
        <h3>Proponer un recurso</h3>
        <div className="form-field">
          <label htmlFor="contrib-title">Nombre del recurso</label>
          <input
            id="contrib-title"
            className="vivu-input"
            value={contribTitleInput}
            onChange={(e) => setContribTitleInput(e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="contrib-summary">
            Qué ofrece, cuándo, dónde y cómo inscribirse
          </label>
          <textarea
            id="contrib-summary"
            className="vivu-input"
            value={contribSummaryInput}
            onChange={(e) => setContribSummaryInput(e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="contrib-category">Categoría</label>
          <select
            id="contrib-category"
            className="vivu-input"
            value={contribCategoryInput}
            onChange={(e) =>
              setContribCategoryInput(e.target.value as ResourceCategoryCode)
            }
          >
            <option value="ACADEMIC_SUPPORT">Apoyo académico</option>
            <option value="STUDY_HABITS">Hábitos de estudio</option>
            <option value="PLANNING">Planificación</option>
            <option value="WELLBEING_BALANCE">Bienestar</option>
            <option value="CAMPUS_INTEGRATION">
              Integración universitaria
            </option>
          </select>
        </div>
        <div className="form-field">
          <label htmlFor="contrib-unit">Quién lo organiza</label>
          <input
            id="contrib-unit"
            className="vivu-input"
            value={contribUnitInput}
            onChange={(e) => setContribUnitInput(e.target.value)}
          />
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleSubmitProfessorResource}
        >
          Enviar a revisión
        </button>
      </section>
    </div>
  );
}
