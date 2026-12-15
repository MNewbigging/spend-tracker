import { useState } from "react";
import type { AppSessionContext } from "../app-session/app-session";
import { AppHeader, type AppView } from "../app-header/app-header";
import { HistoryPage } from "../history-page/history-page";
import { SettingsPage } from "../settings-page/settings-page";
import { TransactionImportPage } from "../transaction-import-page/transaction-import-page";
import styles from "./authenticated-app.module.scss";

export function AuthenticatedApp({ session }: { session: AppSessionContext }) {
  const [activeView, setActiveView] = useState<AppView>("import");

  return (
    <>
      <AppHeader
        userEmail={session.user.email ?? undefined}
        isSigningOut={session.isSigningOut}
        onSignOut={() => { void session.signOut(); }}
        activeView={activeView}
        onNavigate={setActiveView}
      />
      <main className={styles.mainContent}>
        {session.authError && <p className={styles.errorBanner} role="alert">{session.authError}</p>}
        <div hidden={activeView !== "import"}>
          <TransactionImportPage />
        </div>
        {activeView === "history" && <HistoryPage />}
        {activeView === "settings" && <SettingsPage />}
      </main>
    </>
  );
}
