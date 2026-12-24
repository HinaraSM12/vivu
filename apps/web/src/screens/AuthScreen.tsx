import { Igu } from '../components/ui';
import type { VivuController } from '../app/useVivuController';

export function AuthScreen({ vm }: { vm: VivuController }) {
  const {
    authMode,
    setAuthMode,
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    setShowPassword,
    errorMessage,
    setErrorMessage,
    handleLoginSubmit,
    handleRegisterSubmit,
    handleQuickDemoLogin,
  } = vm;

  return (
    <main className="platform-shell">
      <div className="auth-layout">
        <div className="auth-hero">
          <Igu pose="frente" size={140} />
        </div>
        <p className="eyebrow">Vivu</p>
        <h1>Acompañamiento académico</h1>
        <p className="subtitle">
          {authMode === 'login'
            ? 'Vuelve a tus próximos pasos. Una base de baja presión para convertir objetivos académicos en pasos pequeños y alcanzables.'
            : 'Crea tu cuenta de estudiante para comenzar tu acompañamiento académico.'}
        </p>

        <section
          className="card"
          aria-label={
            authMode === 'login'
              ? 'Formulario de inicio de sesión'
              : 'Formulario de registro de estudiante'
          }
        >
          <h2>{authMode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}</h2>

          {errorMessage ? (
            <div className="alert-error" role="alert">
              {errorMessage}
            </div>
          ) : null}

          {authMode === 'login' ? (
            <form onSubmit={handleLoginSubmit} noValidate>
              <div className="form-field">
                <label htmlFor="login-email">
                  Correo institucional o de prueba
                </label>
                <input
                  id="login-email"
                  className="vivu-input"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="est.activo@vivu.local"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="login-password">Contraseña</label>
                <div className="input-row">
                  <input
                    id="login-password"
                    className="vivu-input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="btn btn-tertiary"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? 'Ocultar' : 'Mostrar'}
                  </button>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-full">
                Entrar
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} noValidate>
              <div className="alert-info">
                El autoregistro crea únicamente una cuenta con rol{' '}
                <strong>STUDENT</strong>. El consentimiento informado y tu
                contexto inicial se configurarán en el siguiente paso.
              </div>

              <div className="form-field">
                <label htmlFor="register-email">Correo electrónico</label>
                <input
                  id="register-email"
                  className="vivu-input"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu.correo@vivu.local"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="register-password">
                  Contraseña (mínimo 8 caracteres)
                </label>
                <input
                  id="register-password"
                  className="vivu-input"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="register-confirm-password">
                  Confirmar contraseña
                </label>
                <input
                  id="register-confirm-password"
                  className="vivu-input"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary btn-full">
                Crear cuenta
              </button>
            </form>
          )}

          <div className="panel">
            {authMode === 'login' ? (
              <button
                type="button"
                className="btn btn-secondary btn-full"
                onClick={() => {
                  setErrorMessage(null);
                  setAuthMode('register');
                }}
              >
                ¿Aún no tienes cuenta? Crear cuenta de estudiante
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-secondary btn-full"
                onClick={() => {
                  setErrorMessage(null);
                  setAuthMode('login');
                }}
              >
                ¿Ya tienes cuenta? Volver a iniciar sesión
              </button>
            )}

            <details className="dev-tools">
              <summary>Accesos de prueba</summary>
              <div className="actions">
                <button
                  type="button"
                  className="btn btn-tertiary"
                  onClick={() => handleQuickDemoLogin('est.activo@vivu.local')}
                >
                  Entrar como STUDENT
                </button>
                <button
                  type="button"
                  className="btn btn-tertiary"
                  onClick={() =>
                    handleQuickDemoLogin('profesor.ingenieria@vivu.local')
                  }
                >
                  Entrar como PROFESSOR
                </button>
                <button
                  type="button"
                  className="btn btn-tertiary"
                  onClick={() =>
                    handleQuickDemoLogin('facilitador.ingenieria@vivu.local')
                  }
                >
                  Entrar como FACILITATOR
                </button>
                <button
                  type="button"
                  className="btn btn-tertiary"
                  onClick={() =>
                    handleQuickDemoLogin('admin.piloto@vivu.local')
                  }
                >
                  Entrar como ADMIN
                </button>
              </div>
            </details>
          </div>
        </section>
      </div>
    </main>
  );
}
