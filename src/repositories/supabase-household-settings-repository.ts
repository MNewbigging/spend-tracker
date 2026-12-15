import type { HouseholdSettings } from "../models/household-settings";
import { supabase } from "../utils/supabase";
import type { HouseholdSettingsRepository } from "./household-settings-repository";

interface HouseholdSettingsRow {
  spending_period_start_day: number;
  spending_period_end_day: number;
}

export class SupabaseHouseholdSettingsRepository implements HouseholdSettingsRepository {
  async get(userId: string): Promise<HouseholdSettings | null> {
    const { data, error } = await supabase
      .from("household_settings")
      .select("spending_period_start_day, spending_period_end_day")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw error;
    return data ? fromRow(data as HouseholdSettingsRow) : null;
  }

  async createDefault(userId: string): Promise<HouseholdSettings> {
    const { data, error } = await supabase
      .from("household_settings")
      .insert({ user_id: userId })
      .select("spending_period_start_day, spending_period_end_day")
      .single();
    if (error) throw error;
    return fromRow(data as HouseholdSettingsRow);
  }

  async update(userId: string, settings: HouseholdSettings): Promise<HouseholdSettings> {
    const { data, error } = await supabase
      .from("household_settings")
      .update({
        spending_period_start_day: settings.spendingPeriodStartDay,
        spending_period_end_day: settings.spendingPeriodEndDay,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId)
      .select("spending_period_start_day, spending_period_end_day")
      .single();
    if (error) throw error;
    return fromRow(data as HouseholdSettingsRow);
  }
}

function fromRow(row: HouseholdSettingsRow): HouseholdSettings {
  return {
    spendingPeriodStartDay: row.spending_period_start_day,
    spendingPeriodEndDay: row.spending_period_end_day,
  };
}
