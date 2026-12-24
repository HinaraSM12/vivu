import { type PerceivedLoad } from '../features/student/student-context-client';
import type { VivuController } from '../app/useVivuController';

export function OnboardingScreen({ vm }: { vm: VivuController }) {
  const {
    onboardingStep,
    setOnboardingStep,
    programInput,
    setProgramInput,
    semesterInput,
    setSemesterInput,
    loadInput,
    setLoadInput,
    subjectsInput,
    setSubjectsInput,
    availabilityInput,
    setAvailabilityInput,
    responsibilitiesInput,
    setResponsibilitiesInput,
    practicesInput,
    setPracticesInput,
    interestsInput,
    setInterestsInput,
    motivationInput,
    setMotivationInput,
    goalInput,
    setGoalInput,
    handleSaveStudentProfile,
  } = vm;

  return (
    <section className="card" aria-label="Configuración inicial paso a paso">
      <p className="eyebrow">Paso {onboardingStep} de 5</p>
      <h2>Configura tu semana en Vivu (Onboarding)</h2>
      <p className="subtitle">
        Puedes cambiar esta información cuando quieras desde tu perfil.
      </p>

      {onboardingStep === 1 ? (
        <div>
          <h3>1. Contexto académico mínimo</h3>
          <div className="form-field">
            <label htmlFor="onb-program">Programa de ingeniería</label>
            <input
              id="onb-program"
              className="vivu-input"
              value={programInput}
              onChange={(e) => setProgramInput(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="onb-semester">Semestre actual (1 a 12)</label>
            <input
              id="onb-semester"
              className="vivu-input"
              type="number"
              min={1}
              max={12}
              value={semesterInput}
              onChange={(e) => setSemesterInput(Number(e.target.value))}
            />
          </div>
        </div>
      ) : null}

      {onboardingStep === 2 ? (
        <div>
          <h3>2. Carga y asignaturas retadoras</h3>
          <div className="form-field">
            <label htmlFor="onb-load">Carga académica percibida</label>
            <select
              id="onb-load"
              className="vivu-input"
              value={loadInput}
              onChange={(e) => setLoadInput(e.target.value as PerceivedLoad)}
            >
              <option value="low">Baja / manejable</option>
              <option value="moderate">Moderada</option>
              <option value="high">Alta / semana exigente</option>
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="onb-subjects">
              Materias o áreas que sientes más retadoras (separadas por coma,
              sin calificaciones)
            </label>
            <input
              id="onb-subjects"
              className="vivu-input"
              value={subjectsInput}
              onChange={(e) => setSubjectsInput(e.target.value)}
            />
          </div>
        </div>
      ) : null}

      {onboardingStep === 3 ? (
        <div>
          <h3>3. Disponibilidad y responsabilidades</h3>
          <div className="form-field">
            <label htmlFor="onb-availability">
              Minutos semanales disponibles para microacciones (15 a 1200)
            </label>
            <input
              id="onb-availability"
              className="vivu-input"
              type="number"
              min={15}
              max={1200}
              value={availabilityInput}
              onChange={(e) => setAvailabilityInput(Number(e.target.value))}
            />
          </div>
          <div className="form-field">
            <label htmlFor="onb-resp">
              Responsabilidades externas (trabajo, familia, transporte, etc.)
            </label>
            <input
              id="onb-resp"
              className="vivu-input"
              value={responsibilitiesInput}
              onChange={(e) => setResponsibilitiesInput(e.target.value)}
            />
          </div>
        </div>
      ) : null}

      {onboardingStep === 4 ? (
        <div>
          <h3>4. Prácticas de estudio e intereses</h3>
          <div className="form-field">
            <label htmlFor="onb-practices">
              Prácticas de estudio actuales (separadas por coma)
            </label>
            <input
              id="onb-practices"
              className="vivu-input"
              value={practicesInput}
              onChange={(e) => setPracticesInput(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="onb-interests">
              Intereses o apoyos que te llaman la atención
            </label>
            <input
              id="onb-interests"
              className="vivu-input"
              value={interestsInput}
              onChange={(e) => setInterestsInput(e.target.value)}
            />
          </div>
        </div>
      ) : null}

      {onboardingStep === 5 ? (
        <div>
          <h3>
            5. Organización del tiempo y meta de autorregulación (Opcional)
          </h3>
          <div className="form-field">
            <label htmlFor="onb-motivation">
              ¿Cómo percibes tu disposición para organizar el estudio esta
              semana? (1 a 5)
            </label>
            <input
              id="onb-motivation"
              className="vivu-input"
              type="number"
              min={1}
              max={5}
              value={motivationInput}
              onChange={(e) =>
                setMotivationInput(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)
              }
            />
          </div>
          <div className="form-field">
            <label htmlFor="onb-goal">
              ¿Qué acción de autorregulación u organización te gustaría lograr
              con el apoyo de Vivu?
            </label>
            <input
              id="onb-goal"
              className="vivu-input"
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
            />
          </div>
        </div>
      ) : null}

      <div className="actions" style={{ marginTop: '1rem' }}>
        {onboardingStep > 1 ? (
          <button
            type="button"
            className="btn btn-tertiary"
            onClick={() => setOnboardingStep((prev) => prev - 1)}
          >
            Paso anterior
          </button>
        ) : null}

        {onboardingStep < 5 ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setOnboardingStep((prev) => prev + 1)}
          >
            Siguiente paso
          </button>
        ) : (
          <>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleSaveStudentProfile(false)}
            >
              Finalizar onboarding y guardar perfil
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleSaveStudentProfile(true)}
            >
              Omitir paso opcional y guardar
            </button>
          </>
        )}
      </div>
    </section>
  );
}
