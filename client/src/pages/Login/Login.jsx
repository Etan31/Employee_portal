import { useState } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { NexusLogo } from "../../components/NexusLogo/NexusLogo.jsx";
import { LegalDocuments } from "../../components/LegalDocuments/LegalDocuments.jsx";
import { useAuth } from "../../hooks/auth.hooks.jsx";
import nexusFold from "./nexus-fold.png";
import "./Login.css";

function LoginIntro() {
  return (
    <header className="login-intro">
      <div className="login-brand">
        <NexusLogo />
        NEXUS
      </div>
      <img className="login-art" src={nexusFold} alt="" fetchPriority="high" />
      <div className="login-copy">
        <p className="login-title">Employee<br />Self-Service &amp; <br />Workplace<br />Operations Portal</p>
        <p>One place for your work, requests, and company services.</p>
      </div>
    </header>
  );
}

export function Login() {
  const { loading, signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const VisibilityIcon = showPassword ? EyeOff : Eye;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSigningIn(true);

    try {
      await signIn(email, password);
    } catch (error) {
      setSigningIn(false);
      setErrorMessage(
        error?.message || "Unable to sign in. Please check your credentials.",
      );
    }
  };

  return (
    <main className="login-container">
      <LoginIntro />
      <section className="login-form-panel" aria-labelledby="login-heading">
        <div className="login-form-wrapper">
          <div className="login-form-header">
            <h1 id="login-heading">Welcome back</h1>
            <p>Use your work account to access Nexus.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email">Email</label>
              <div className="nx-account-field login-field">
                <Mail size={18} aria-hidden="true" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <div className="login-label-row">
                <label htmlFor="password">Password</label>
                <a href="#/forgot-password">
                  Forgot password?
                </a>
              </div>
              <div className="nx-account-field login-field">
                <LockKeyhole size={18} aria-hidden="true" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <VisibilityIcon size={18} aria-hidden="true" />
                </button>
              </div>
            </div>

            {errorMessage && (
              <div className="nx-account-alert login-error" role="alert">
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              className="nx-workspace__button nx-workspace__button--primary login-button"
              aria-busy={loading || signingIn}
              disabled={loading || signingIn}
            >
              {loading || signingIn ? (
                <>
                  <span className="login-button-spinner" aria-hidden="true" />
                  Signing in…
                </>
              ) : (
                <>Log In <ArrowRight size={18} aria-hidden="true" /></>
              )}
            </button>
          </form>
        </div>
        <footer className="login-footer-text">
          <span>&copy; {new Date().getFullYear()} Nexus. All rights reserved.</span>
          <LegalDocuments />
        </footer>
      </section>
    </main>
  );
}
