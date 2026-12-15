import styles from "./app-header.module.scss";

export type AppView = "import" | "history" | "settings";

interface AppHeaderProps {
  userEmail?: string;
  isSigningOut?: boolean;
  onSignOut?: () => void;
  activeView?: AppView;
  onNavigate?: (view: AppView) => void;
}

export function AppHeader({ userEmail, isSigningOut = false, onSignOut, activeView = "import", onNavigate }: AppHeaderProps) {
  return (
    <header className={styles.topbar}>
      <a className={styles.brand} href="#home" aria-label="Household spending home">
        <span className={styles.brandMark} aria-hidden="true"><span /><span /><span /></span>
        <span>melsie<span className={styles.brandLight}>ledger</span></span>
      </a>
      {onNavigate && (
        <nav className={styles.appNavigation} aria-label="Main navigation">
          <button className={activeView === "import" ? styles.activeNavigation : ""} aria-current={activeView === "import" ? "page" : undefined} onClick={() => onNavigate("import")}>Import</button>
          <button className={activeView === "history" ? styles.activeNavigation : ""} aria-current={activeView === "history" ? "page" : undefined} onClick={() => onNavigate("history")}>History</button>
          <button className={activeView === "settings" ? styles.activeNavigation : ""} aria-current={activeView === "settings" ? "page" : undefined} onClick={() => onNavigate("settings")}>Settings</button>
        </nav>
      )}
      {onSignOut ? (
        <div className={styles.accountActions}>
          <span className={styles.userEmail}>{userEmail}</span>
          <button className={styles.signOutButton} onClick={onSignOut} disabled={isSigningOut}>
            {isSigningOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      ) : (
        <div className={styles.topbarNote}><span className={styles.statusDot} /> Household finances</div>
      )}
    </header>
  );
}
