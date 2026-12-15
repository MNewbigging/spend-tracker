import { supabase } from "../utils/supabase";
import type { AuthRepository } from "./auth-repository";

export class SupabaseAuthRepository implements AuthRepository {
  async getCurrentUser() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session?.user ?? null;
  }

  subscribeToAuthChanges(onUserChange: Parameters<AuthRepository["subscribeToAuthChanges"]>[0]) {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      onUserChange(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }

  async signInWithPassword(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (!data.user) throw new Error("The sign-in completed without returning a user.");
    return data.user;
  }

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }
}
