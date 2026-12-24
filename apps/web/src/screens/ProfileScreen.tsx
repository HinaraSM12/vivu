import { type PreferredTone } from '../features/student/student-context-client';
import type { VivuController } from '../app/useVivuController';
import { Avatar } from '../components/Avatar';
import { LinkCard, ScreenHeader } from '../components/ui';
import { useCompanion } from '../features/companion/useCompanion';

export function ProfileScreen({ vm }: { vm: VivuController }) {
  const {
    programInput,
    setProgramInput,
    semesterInput,
    setSemesterInput,
    availabilityInput,
    setAvailabilityInput,
    preferredToneInput,
    setPreferredToneInput,
    allowOptionalWellbeing,
    setAllowOptionalWellbeing,
    handleWithdrawConsent,
    handleSaveStudentProfile,
  } = vm;
  const companion = useCompanion(vm.session?.user.userId ?? '');

  return (
    <div className="stack">
      <ScreenHeader
        pose="frente"
        title="Perfil y privacidad"
        subtitle="Puedes cambiar esta información cuando quieras."
      />
      <LinkCard
        title="Mi avatar"
        detail="Elige cómo te ves junto a Igu"
        onClick={() => vm.setActiveSection('Mi avatar')}
      >
        <Avatar choice={companion.avatar} size={56} />
      </LinkCard>
      <LinkCard
        title="Sobre mí"
        detail="Gustos y cómo prefieres estudiar"
        onClick={() => vm.setActiveSection('Sobre mí')}
      />

      <div className="only-mobile">
        <LinkCard
          title="Estado de sincronización"
          detail="Lo pendiente por enviar"
          onClick={() => vm.setActiveSection('Sincronización')}
        />
      </div>

      <div className="form-field">
        <label htmlFor="profile-program">Programa de ingeniería</label>
        <input
          id="profile-program"
          className="vivu-input"
          value={programInput}
          onChange={(e) => setProgramInput(e.target.value)}
        />
      </div>

      <div className="form-field">
        <label htmlFor="profile-semester">Semestre</label>
        <input
          id="profile-semester"
          className="vivu-input"
          type="number"
          min={1}
          max={12}
          value={semesterInput}
          onChange={(e) => setSemesterInput(Number(e.target.value))}
        />
      </div>

      <div className="form-field">
        <label htmlFor="profile-availability">
          Disponibilidad semanal (minutos)
        </label>
        <input
          id="profile-availability"
          className="vivu-input"
          type="number"
          min={15}
          max={1200}
          value={availabilityInput}
          onChange={(e) => setAvailabilityInput(Number(e.target.value))}
        />
      </div>

      <div className="form-field">
        <label htmlFor="profile-tone">
          Tono preferido en mensajes y explicaciones
        </label>
        <select
          id="profile-tone"
          className="vivu-input"
          value={preferredToneInput}
          onChange={(e) =>
            setPreferredToneInput(e.target.value as PreferredTone)
          }
        >
          <option value="warm">Cálido y cercano</option>
          <option value="neutral">Neutral y directo</option>
          <option value="concise">Breve y conciso</option>
        </select>
      </div>

      <label className="check-row">
        <input
          type="checkbox"
          checked={allowOptionalWellbeing}
          onChange={(e) => setAllowOptionalWellbeing(e.target.checked)}
        />
        <span>
          Preguntarme cómo me siento (si lo desactivas, borramos ese historial)
        </span>
      </label>

      <div className="actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => handleSaveStudentProfile(false)}
        >
          Guardar cambios de perfil
        </button>
        <button
          type="button"
          className="btn btn-tertiary"
          onClick={handleWithdrawConsent}
        >
          Retirar consentimiento del estudio
        </button>
      </div>
    </div>
  );
}
