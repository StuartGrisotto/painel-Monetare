import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AUTH_COPY } from "./auth.config";
import { useAuth } from "./AuthContext";
import { getAuthErrorMessage } from "./auth.errors";
import "./auth.css";
import loginImage from "../../assets/Imagens/imgLogin.jpg";
import logoAzul from "../../assets/Imagens/Logo-Azul.svg";

function EyeIcon({ open }) {
  if (open) {
    return (
      <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4 4l16 16" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export default function AuthPage() {
  const navigate = useNavigate();
  const { signIn, hasFirebaseConfig } = useAuth();

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [error, setError] = useState("");

  async function handleLoginSubmit(event) {
    event.preventDefault();
    setError("");

    if (!loginEmail.trim() || !loginPassword.trim()) {
      setError("Preencha e-mail e senha para continuar.");
      return;
    }

    try {
      await signIn(loginEmail.trim(), loginPassword);
      navigate("/");
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-left">
        <div className="auth-card">
          <img src={logoAzul} alt="Monetare" className="auth-logo" />

          <div className="auth-tabs">
            <button type="button" className="auth-tab is-active">
              Entrar
            </button>
          </div>

          <div className="auth-slider-viewport">
            {!hasFirebaseConfig ? (
              <p className="auth-error">
                Firebase Auth não configurado. Preencha as variáveis
                `REACT_APP_FIREBASE_*` no `.env`.
              </p>
            ) : null}

            <form className="auth-form" onSubmit={handleLoginSubmit}>
              <p className="auth-subtitle">{AUTH_COPY.subtitle}</p>

              <div className="auth-field">
                <input
                  className="auth-input"
                  type="email"
                  placeholder="Email"
                  value={loginEmail}
                  onChange={(event) => setLoginEmail(event.target.value)}
                />
              </div>

              <div className="auth-field">
                <input
                  className="auth-input"
                  type={showLoginPassword ? "text" : "password"}
                  placeholder="Senha"
                  value={loginPassword}
                  onChange={(event) => setLoginPassword(event.target.value)}
                />
                <button
                  type="button"
                  className="auth-eye"
                  onClick={() => setShowLoginPassword((prev) => !prev)}
                  aria-label="Mostrar ou esconder senha"
                >
                  <EyeIcon open={showLoginPassword} />
                </button>
              </div>

              {error ? <p className="auth-error">{error}</p> : null}

              <button className="auth-submit" type="submit" disabled={!hasFirebaseConfig}>
                {AUTH_COPY.login.submitLabel}
              </button>
            </form>
          </div>
        </div>
      </section>

      <aside className="auth-right">
        <img src={loginImage} alt="Fachada de casa de luxo" />
      </aside>
    </div>
  );
}
