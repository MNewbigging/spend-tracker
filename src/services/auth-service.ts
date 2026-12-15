import type { User } from "@supabase/supabase-js";
import { eventUpdater } from "../event-updater";
import type { AuthRepository } from "../repositories/auth-repository";

export class AuthService {
  private currentUser: User | null = null;
  private initialized = false;
  private initialization: Promise<void> | null = null;

  constructor(private readonly repository: AuthRepository) {}

  initialize(): Promise<void> {
    if (this.initialization) return this.initialization;

    this.repository.subscribeToAuthChanges((user) => this.setUser(user));
    this.initialization = this.repository.getCurrentUser()
      .then((user) => {
        this.setUser(user);
        this.initialized = true;
        eventUpdater.fire("auth-changed");
      })
      .catch((error: unknown) => {
        this.initialized = true;
        eventUpdater.fire("auth-changed");
        throw error;
      });

    return this.initialization;
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  requireUserId(): string {
    if (!this.currentUser) throw new Error("Sign in to continue.");
    return this.currentUser.id;
  }

  async signIn(email: string, password: string): Promise<void> {
    const user = await this.repository.signInWithPassword(email.trim(), password);
    this.setUser(user);
  }

  async signOut(): Promise<void> {
    await this.repository.signOut();
    this.setUser(null);
  }

  private setUser(user: User | null) {
    if (this.currentUser?.id === user?.id && this.currentUser?.email === user?.email) return;
    this.currentUser = user;
    eventUpdater.fire("auth-changed");
  }
}
