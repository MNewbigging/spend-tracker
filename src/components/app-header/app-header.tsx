import styles from "./app-header.module.scss";

interface AppHeaderProps {
  userEmail?: string;
  isSigningOut?: boolean;
  onSignOut?: () => void;
}

export function AppHeader({ userEmail, isSigningOut = false, onSignOut }: AppHeaderProps) {
  return (
    <header className={styles.topbar}>
      <a className={styles.brand} href="#home" aria-label="Household spending home">
        <span className={styles.brandMark} aria-hidden="true"><span /><span /><span /></span>
        <span>melsie<span className={styles.brandLight}>ledger</span></span>
      </a>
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
