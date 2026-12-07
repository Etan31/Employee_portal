import { useState } from "react";
import "./Login.css";
import { useAuth } from "../../hooks/auth.hooks.jsx";
import { DEMO_ROLES } from '../../data/demoAccess.js';
import { DEMO_ENABLED } from '../../data/demoMode.js';

export function Login() {
  const { loading, signIn, setDemoRole } = useAuth();
  const [demoPersona, setDemoPersona] = useState('employee');
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [signingIn, setSigningIn] = useState(false);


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
    <div className="login-container">
      {/* Left — video panel (desktop) */}
      <div className="login-image-panel">
        <video
          className="login-bg-video"
          autoPlay
          muted
          loop
          playsInline
        >
          <source src="/truck_bg.mp4" type="video/mp4" />
        </video>
        <div className="login-image-overlay" />
        <div className="login-brand">
          <span className="login-brand-name">Nexus</span>
        </div>
        <div className="login-tagline">
          <p>Where Efficiency Meets the Road.</p>
        </div>
        <div className="login-highlight">
          <div className="login-highlight-item">
            <span>1</span>
            <p>
              Quick check-in and shift updates for leasing staff on the move.
            </p>
          </div>
          <div className="login-highlight-item">
            <span>2</span>
            <p>
              Track leave requests and company operations without leaving the
              portal.
            </p>
          </div>
        </div>
      </div>

      {/* Right — login form */}
      <div className="login-form-panel">
        <div className="login-form-wrapper">
          <div className="login-form-header">
            <h1>Sign In</h1>
            <p>Nexus Employee Hub</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email
              </label>
              <input
                id="email"
                type="email"
                className="form-input"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <div className="form-label-row">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <a
                  href="mailto:hr@delbros.com?subject=Password%20Reset%20Request"
                  className="forgot-link"
                >
                  Forgot?
                </a>
              </div>
              <input
                id="password"
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {errorMessage && (
              <div className="login-error" role="alert">
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading || signingIn}
            >
              {loading || signingIn ? (
                <>
                  <span className="login-button-spinner" />
                  Signing in…
                </>
              ) : (
                "Log In"
              )}
            </button>


          </form>
          {DEMO_ENABLED && <section className="nx-demo-entry" aria-label="Development demo">
            <p>Development demo · Fictional records only</p>
            <label htmlFor="login-demo-persona">Demo persona</label>
            <select id="login-demo-persona" className="form-input" value={demoPersona} onChange={event => setDemoPersona(event.target.value)}>
              {Object.entries(DEMO_ROLES).map(([key, entry]) => <option key={key} value={key}>{entry.label}</option>)}
            </select>
            <button type="button" className="login-button" onClick={() => setDemoRole(demoPersona)}>Open isolated demo</button>
          </section>}

          <p className="login-footer-text">
            &copy; {new Date().getFullYear()} Nexus. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
