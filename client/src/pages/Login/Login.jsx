import { useState } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, Pause, Play } from "lucide-react";
import { NexusLogo } from "../../components/NexusLogo/NexusLogo.jsx";
import { useAuth } from "../../hooks/auth.hooks.jsx";
import { NexusScene } from "./NexusScene.jsx";
import "./Login.css";

function LoginIntro() {
  const [paused, setPaused] = useState(false);
  const PlaybackIcon = paused ? Play : Pause;
  const playbackLabel = paused ? "Play animation" : "Pause animation";

  return (
    <header className="login-intro">
      <div className="login-masthead">
        <div className="login-brand">
          <NexusLogo />
          NEXUS
        </div>
        <button
          type="button"
          className="login-playback"
          aria-label={playbackLabel}
          title={playbackLabel}
          onClick={() => setPaused(!paused)}
        >
          <PlaybackIcon size={16} fill="currentColor" aria-hidden="true" />
        </button>
      </div>
      <div className="login-art" data-paused={paused} aria-hidden="true">
        <NexusScene />
      </div>
      <div className="login-copy">
        <p className="login-title">Employee Self-Service &amp; Workplace Operations Portal</p>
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
            <p>Sign in to Nexus with your work email.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email">Email</label>
              <div className="login-field">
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
                <a href="mailto:hr@delbros.com?subject=Password%20Reset%20Request">
                  Forgot password?
                </a>
              </div>
              <div className="login-field">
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
                <>Log In <ArrowRight size={18} aria-hidden="true" /></>
              )}
            </button>
          </form>
        </div>
        <p className="login-footer-text">
          &copy; {new Date().getFullYear()} Nexus. All rights reserved.
        </p>
      </section>
    </main>
  );
}
