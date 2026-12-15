import type { HouseholdSettings } from "../models/household-settings";

export interface HouseholdSettingsRepository {
  get(userId: string): Promise<HouseholdSettings | null>;
  createDefault(userId: string): Promise<HouseholdSettings>;
  update(userId: string, settings: HouseholdSettings): Promise<HouseholdSettings>;
}
