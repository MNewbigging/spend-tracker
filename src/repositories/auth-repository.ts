import type { User } from "@supabase/supabase-js";

export interface AuthRepository {
  getCurrentUser(): Promise<User | null>;
  subscribeToAuthChanges(onUserChange: (user: User | null) => void): () => void;
  signInWithPassword(email: string, password: string): Promise<User>;
  signOut(): Promise<void>;
}
