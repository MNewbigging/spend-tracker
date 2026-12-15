import { useEffect, useRef, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { appState } from "../../app-state";
import { useEventUpdater } from "../hooks/use-event-updater";
import { AppHeader } from "../app-header/app-header";
import { SignInPanel } from "../sign-in-panel/sign-in-panel";
import styles from "./app-session.module.scss";

export interface AppSessionContext {
  user: User;
  isSigningOut: boolean;
  authError: string;
  signOut: () => Promise<void>;
}

interface AppSessionProps {
  children: (session: AppSessionContext) => ReactNode;
}

export function AppSession({ children }: AppSessionProps) {
  useEventUpdater("auth-changed");
  const [authError, setAuthError] = useState("");
  const [dataError, setDataError] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const previousUserId = useRef<string | null>(null);

  const authInitialized = appState.auth.isInitialized();
  const user = appState.auth.getCurrentUser();
  const userId = user?.id ?? null;

  useEffect(() => {
    if (previousUserId.current === userId) return;
    appState.clearUserData();
    previousUserId.current = userId;
    setAuthError("");
  }, [userId]);

  useEffect(() => {
    let mounted = true;
    appState.auth.initialize().catch((error: unknown) => {
      if (mounted) setAuthError(readError(error, "We couldn't connect to your account."));
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    let active = true;
    if (!authInitialized || !userId) {
      setLoadedUserId(null);
      setIsLoadingData(false);
      return () => { active = false; };
    }

    setIsLoadingData(true);
    setDataError("");
    void appState.loadUserData()
      .then(() => {
        if (active) setLoadedUserId(userId);
      })
      .catch((error: unknown) => {
        if (active) setDataError(readError(error, "We couldn't load your spending data."));
      })
      .finally(() => {
        if (active) setIsLoadingData(false);
      });

    return () => { active = false; };
  }, [authInitialized, userId, loadAttempt]);

  async function signIn(email: string, password: string) {
    setAuthError("");
    setIsSigningIn(true);
    try {
      await appState.auth.signIn(email, password);
    } catch (error) {
      setAuthError(readError(error, "We couldn't sign you in. Check your email and password."));
    } finally {
      setIsSigningIn(false);
    }
  }

  async function signOut() {
    setAuthError("");
    setIsSigningOut(true);
    try {
      await appState.auth.signOut();
    } catch (error) {
      setAuthError(readError(error, "We couldn't sign you out."));
    } finally {
      setIsSigningOut(false);
    }
  }

  const dataReady = !!user && loadedUserId === userId && !isLoadingData && !dataError;
  if (dataReady && user) {
    return <>{children({ user, isSigningOut, authError, signOut })}</>;
  }

  return (
    <>
      <AppHeader
        userEmail={user?.email ?? undefined}
        isSigningOut={isSigningOut}
        onSignOut={user ? () => { void signOut(); } : undefined}
      />
      <main className={`${styles.mainContent} ${authInitialized && !user ? styles.signInContent : ""}`}>
        {!authInitialized && <div className={styles.statusCard} aria-live="polite">Connecting to your account…</div>}

        {authInitialized && !user && (
          <SignInPanel error={authError} isSubmitting={isSigningIn} onSignIn={signIn} />
        )}

        {user && (isLoadingData || loadedUserId !== userId) && !dataError && (
          <div className={styles.statusCard} aria-live="polite">Loading your spending data…</div>
        )}

        {user && dataError && (
          <section className={styles.statusCard}>
            <p className={styles.errorMessage} role="alert">{dataError}</p>
            <button className={styles.retryButton} onClick={() => setLoadAttempt((attempt) => attempt + 1)}>Try again</button>
          </section>
        )}
      </main>
    </>
  );
}

function readError(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}
