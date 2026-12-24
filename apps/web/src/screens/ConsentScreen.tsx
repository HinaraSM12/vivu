import type { VivuController } from '../app/useVivuController';

export function ConsentScreen({ vm }: { vm: VivuController }) {
  const {
    consentChecked,
    setConsentChecked,
    allowOptionalWellbeing,
    setAllowOptionalWellbeing,
    handleLogout,
    handleAcceptConsent,
  } = vm;

  return (
    <section
      className="card"
      aria-label="Consentimiento informado y participación"
    >
      <h2>Consentimiento informado y participación (v1.0)</h2>
      <p className="subtitle">
        Tu participación en el piloto de Vivu es completamente voluntaria. No
        recolectamos calificaciones oficiales, historia académica restringida ni
        realizamos diagnósticos clínicos.
      </p>
      <div className="alert-info">
        <p style={{ margin: '0 0 0.5rem' }}>
          <strong>¿Cómo se usan tus datos y la IA?</strong>
        </p>
        <p style={{ margin: 0 }}>
          Usamos tu contexto autorreportado (programa, semestre, disponibilidad
          y prácticas) junto con reglas de Vivu y apoyo de IA solo para
          explicarte y sugerirte misiones y recursos institucionales
          autorizados. Si subes fotos como evidencia o respondes cómo te
          sientes, es opcional y solo tú lo ves. Puedes retirar tu
          consentimiento en cualquier momento desde tu Perfil, y lo borramos.
        </p>
      </div>

      <div className="form-field">
        <label>
          <input
            type="checkbox"
            checked={consentChecked}
            onChange={(e) => setConsentChecked(e.target.checked)}
          />{' '}
          He leído la información del estudio y acepto participar
          voluntariamente (Versión 1.0).
        </label>
      </div>

      <div className="form-field">
        <label>
          <input
            type="checkbox"
            checked={allowOptionalWellbeing}
            onChange={(e) => setAllowOptionalWellbeing(e.target.checked)}
          />{' '}
          Autorizo las preguntas opcionales sobre mi motivación y cómo me siento
          cada día. Puedo no responder y borrar mis respuestas.
        </label>
      </div>

      <div className="actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleAcceptConsent}
        >
          Aceptar consentimiento y continuar
        </button>
        <button
          type="button"
          className="btn btn-tertiary"
          onClick={handleLogout}
        >
          No aceptar por ahora y salir
        </button>
      </div>
    </section>
  );
}
