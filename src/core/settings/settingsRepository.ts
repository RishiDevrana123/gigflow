import type { JsonStore } from '@/core/storage/keyValueStore';
import type { ThemeMode } from '@/core/theme/theme';

export interface AppSettings {
  readonly themeMode: ThemeMode;
  readonly hapticsEnabled: boolean;
}

export const defaultSettings: AppSettings = {
  themeMode: 'system',
  hapticsEnabled: true,
};

const SETTINGS_KEY = '@gigflow/settings/v1';

const isThemeMode = (value: unknown): value is ThemeMode =>
  value === 'system' || value === 'light' || value === 'dark';

/** Persistence boundary consumed by the settings cubit. */
export interface SettingsStore {
  load(): Promise<AppSettings>;
  save(settings: AppSettings): Promise<void>;
}

export class SettingsRepository implements SettingsStore {
  constructor(private readonly store: JsonStore) {}

  async load(): Promise<AppSettings> {
    const raw = await this.store.get<Partial<AppSettings>>(SETTINGS_KEY);
    if (!raw) return defaultSettings;
    return {
      themeMode: isThemeMode(raw.themeMode)
        ? raw.themeMode
        : defaultSettings.themeMode,
      hapticsEnabled:
        typeof raw.hapticsEnabled === 'boolean'
          ? raw.hapticsEnabled
          : defaultSettings.hapticsEnabled,
    };
  }

  async save(settings: AppSettings): Promise<void> {
    await this.store.set(SETTINGS_KEY, settings);
  }
}
