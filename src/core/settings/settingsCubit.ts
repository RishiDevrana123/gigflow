import { Cubit } from '@/core/bloc/cubit';
import { haptics } from '@/core/utils/haptics';
import type { ThemeMode } from '@/core/theme/theme';
import {
  defaultSettings,
  type AppSettings,
  type SettingsStore,
} from './settingsRepository';

export interface SettingsState extends AppSettings {
  readonly ready: boolean;
}

const initialState: SettingsState = {
  ...defaultSettings,
  ready: false,
};

export class SettingsCubit extends Cubit<SettingsState> {
  constructor(private readonly repository: SettingsStore) {
    super(initialState);
  }

  async load(): Promise<void> {
    try {
      const settings = await this.repository.load();
      haptics.setEnabled(settings.hapticsEnabled);
      this.setState({ ...settings, ready: true });
    } catch (error) {
      console.warn('[Settings] falling back to defaults', error);
      this.setState({ ...defaultSettings, ready: true });
    }
  }

  setThemeMode(themeMode: ThemeMode): void {
    if (themeMode === this.state.themeMode) return;
    this.setState({ ...this.state, themeMode });
    void this.persist();
  }

  setHapticsEnabled(hapticsEnabled: boolean): void {
    haptics.setEnabled(hapticsEnabled);
    this.setState({ ...this.state, hapticsEnabled });
    void this.persist();
  }

  private async persist(): Promise<void> {
    const { ready: _ready, ...settings } = this.state;
    try {
      await this.repository.save(settings);
    } catch (error) {
      console.warn('[Settings] failed to persist', error);
    }
  }
}
