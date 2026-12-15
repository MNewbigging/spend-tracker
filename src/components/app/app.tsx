import { AppSession } from "../app-session/app-session";
import { AuthenticatedApp } from "../authenticated-app/authenticated-app";
import styles from "./app.module.scss";

export function App() {
  return (
    <div className={styles.appShell}>
      <AppSession>
        {(session) => <AuthenticatedApp key={session.user.id} session={session} />}
      </AppSession>
    </div>
  );
}
