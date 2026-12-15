import { useState, type FormEvent } from "react";
import styles from "./sign-in-panel.module.scss";

interface SignInPanelProps {
  error: string;
  isSubmitting: boolean;
  onSignIn: (email: string, password: string) => Promise<void>;
}

export function SignInPanel({ error, isSubmitting, onSignIn }: SignInPanelProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSignIn(email, password);
  }

  return (
    <section className={styles.signInCard}>
      <h1>Welcome back</h1>
      <p>Sign in to view and organise your household transactions.</p>
      <form onSubmit={handleSubmit}>
        <label htmlFor="sign-in-email">Email address</label>
        <input
          id="sign-in-email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <label htmlFor="sign-in-password">Password</label>
        <input
          id="sign-in-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {error && <p className={styles.errorMessage} role="alert">{error}</p>}
        <button type="submit" className={styles.primaryButton} disabled={isSubmitting}>
          {isSubmitting ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </section>
  );
}
