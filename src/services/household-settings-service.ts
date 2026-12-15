import type { HouseholdSettings } from "../models/household-settings";
import { eventUpdater } from "../event-updater";
import type { HouseholdSettingsRepository } from "../repositories/household-settings-repository";
import type { AuthService } from "./auth-service";

const defaultSettings: HouseholdSettings = {
  spendingPeriodStartDay: 25,
  spendingPeriodEndDay: 24,
};

export class HouseholdSettingsService {
  private settings: HouseholdSettings = { ...defaultSettings };

  constructor(
    private readonly repository: HouseholdSettingsRepository,
    private readonly auth: AuthService,
  ) {}

  get(): HouseholdSettings {
    return { ...this.settings };
  }

  async load(): Promise<void> {
    const userId = this.auth.requireUserId();
    let settings = await this.repository.get(userId);
    if (!settings) {
      try {
        settings = await this.repository.createDefault(userId);
      } catch (error) {
        if (!isUniqueViolation(error)) throw error;
        settings = await this.repository.get(userId);
      }
    }
    this.settings = settings ?? { ...defaultSettings };
    eventUpdater.fire("household-settings-changed");
  }

  async update(settings: HouseholdSettings): Promise<void> {
    validateDay(settings.spendingPeriodStartDay);
    validateDay(settings.spendingPeriodEndDay);
    this.settings = await this.repository.update(this.auth.requireUserId(), settings);
    eventUpdater.fire("household-settings-changed");
  }

  clear() {
    this.settings = { ...defaultSettings };
    eventUpdater.fire("household-settings-changed");
  }
}

function validateDay(day: number) {
  if (!Number.isInteger(day) || day < 1 || day > 31) {
    throw new Error("Pay period days must be whole numbers from 1 to 31.");
  }
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "23505";
}
