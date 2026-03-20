import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AUTH_COPY, AUTH_MODE } from "./auth.config";
import { useAuth } from "./AuthContext";
import { getAuthErrorMessage } from "./auth.errors";
import "./auth.css";
import loginImage from "../../assets/Imagens/imgLogin.jpg";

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
  const { signIn, signUp, hasFirebaseConfig } = useAuth();

  const [mode, setMode] = useState(AUTH_MODE.LOGIN);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupConfirmPassword, setShowSignupConfirmPassword] = useState(false);
  const [error, setError] = useState("");

  const isSignup = mode === AUTH_MODE.SIGNUP;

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

  async function handleSignupSubmit(event) {
    event.preventDefault();
    setError("");

    if (!signupEmail.trim() || !signupPassword.trim()) {
      setError("Preencha e-mail e senha para continuar.");
      return;
    }

    if (signupPassword !== signupConfirmPassword) {
      setError("As senhas precisam ser iguais.");
      return;
    }

    try {
      await signUp(signupEmail.trim(), signupPassword);
      navigate("/");
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-left">
        <div className="auth-card">
          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${mode === AUTH_MODE.LOGIN ? "is-active" : ""}`}
              onClick={() => setMode(AUTH_MODE.LOGIN)}
            >
              Entrar
            </button>
            <button
              type="button"
              className={`auth-tab ${mode === AUTH_MODE.SIGNUP ? "is-active" : ""}`}
              onClick={() => setMode(AUTH_MODE.SIGNUP)}
            >
              Criar conta
            </button>
          </div>

          <div className="auth-slider-viewport">
            {!hasFirebaseConfig ? (
              <p className="auth-error">
                Firebase Auth não configurado. Preencha as variáveis
                `REACT_APP_FIREBASE_*` no `.env`.
              </p>
            ) : null}
            <div className={`auth-slider-track ${isSignup ? "is-signup" : "is-login"}`}>
              <form className="auth-form auth-panel" onSubmit={handleLoginSubmit}>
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

                {error && !isSignup ? <p className="auth-error">{error}</p> : null}

                <button className="auth-submit" type="submit" disabled={!hasFirebaseConfig}>
                  {AUTH_COPY.login.submitLabel}
                </button>
              </form>

              <form className="auth-form auth-panel" onSubmit={handleSignupSubmit}>
                <p className="auth-subtitle">{AUTH_COPY.subtitle}</p>

                <div className="auth-field">
                  <input
                    className="auth-input"
                    type="email"
                    placeholder="Email"
                    value={signupEmail}
                    onChange={(event) => setSignupEmail(event.target.value)}
                  />
                </div>

                <div className="auth-field">
                  <input
                    className="auth-input"
                    type={showSignupPassword ? "text" : "password"}
                    placeholder="Senha"
                    value={signupPassword}
                    onChange={(event) => setSignupPassword(event.target.value)}
                  />
                  <button
                    type="button"
                    className="auth-eye"
                    onClick={() => setShowSignupPassword((prev) => !prev)}
                    aria-label="Mostrar ou esconder senha"
                  >
                    <EyeIcon open={showSignupPassword} />
                  </button>
                </div>

                <div className="auth-field">
                  <input
                    className="auth-input"
                    type={showSignupConfirmPassword ? "text" : "password"}
                    placeholder="Confirmar senha"
                    value={signupConfirmPassword}
                    onChange={(event) => setSignupConfirmPassword(event.target.value)}
                  />
                  <button
                    type="button"
                    className="auth-eye"
                    onClick={() => setShowSignupConfirmPassword((prev) => !prev)}
                    aria-label="Mostrar ou esconder confirmacao de senha"
                  >
                    <EyeIcon open={showSignupConfirmPassword} />
                  </button>
                </div>

                {error && isSignup ? <p className="auth-error">{error}</p> : null}

                <button className="auth-submit" type="submit" disabled={!hasFirebaseConfig}>
                  {AUTH_COPY.signup.submitLabel}
                </button>

              </form>
            </div>
          </div>
        </div>
      </section>

      <aside className="auth-right">
        <img src={loginImage} alt="Fachada de casa de luxo" />
      </aside>
    </div>
  );
}
