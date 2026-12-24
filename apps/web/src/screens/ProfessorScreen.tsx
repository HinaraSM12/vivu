import { type ResourceCategoryCode } from '../features/resources-surveys-recovery/sprint4-client';
import type { VivuController } from '../app/useVivuController';

export function ProfessorScreen({ vm }: { vm: VivuController }) {
  const {
    activeSection,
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
    <div>
      <h2>
        Portal Docente / Colaborador de Recursos (Resource Contributor) —{' '}
        {activeSection}
      </h2>
      <p className="subtitle">
        Registro y actualización directa de monitorías, tutorías, asesorías,
        talleres, semilleros y actividades académicas con flujo de moderación
        (DRAFT → PENDING_REVIEW → PUBLISHED).
      </p>
      <div className="panel" style={{ marginTop: '0.75rem' }}>
        <h3>Proponer nuevo apoyo o recurso institucional</h3>
        <div className="form-field">
          <label htmlFor="contrib-title">Título del recurso</label>
          <input
            id="contrib-title"
            className="vivu-input"
            value={contribTitleInput}
            onChange={(e) => setContribTitleInput(e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="contrib-summary">Descripción y cómo acceder</label>
          <input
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
          <label htmlFor="contrib-unit">Unidad organizadora</label>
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
          Enviar recurso a moderación (PENDING_REVIEW)
        </button>
      </div>
    </div>
  );
}
