import { FeedbackCubit } from '@/core/feedback/feedbackCubit';
import { MemoryStore } from '@/core/storage/memoryStore';
import { JsonStore } from '@/core/storage/keyValueStore';
import {
  defaultSettings,
  SettingsRepository,
  type AppSettings,
} from '../settingsRepository';
import { SettingsCubit } from '../settingsCubit';

const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

describe('SettingsRepository', () => {
  it('returns defaults when nothing has been saved', async () => {
    const repository = new SettingsRepository(new JsonStore(new MemoryStore()));
    await expect(repository.load()).resolves.toEqual(defaultSettings);
  });

  it('round-trips saved settings', async () => {
    const repository = new SettingsRepository(new JsonStore(new MemoryStore()));
    const settings: AppSettings = { themeMode: 'dark', hapticsEnabled: false };

    await repository.save(settings);
    await expect(repository.load()).resolves.toEqual(settings);
  });

  it('sanitises corrupted or partial values', async () => {
    const store = new MemoryStore();
    await store.setItem(
      '@gigflow/settings/v1',
      JSON.stringify({ themeMode: 'neon', hapticsEnabled: 'yes' }),
    );
    const repository = new SettingsRepository(new JsonStore(store));

    await expect(repository.load()).resolves.toEqual(defaultSettings);

    await store.setItem('@gigflow/settings/v1', '{not valid json');
    await expect(repository.load()).resolves.toEqual(defaultSettings);
  });
});

describe('SettingsCubit', () => {
  it('loads persisted settings and marks itself ready', async () => {
    const store = new MemoryStore();
    const repository = new SettingsRepository(new JsonStore(store));
    await repository.save({ themeMode: 'dark', hapticsEnabled: false });

    const cubit = new SettingsCubit(repository);
    expect(cubit.state).toEqual({ ...defaultSettings, ready: false });

    await cubit.load();
    expect(cubit.state).toEqual({ themeMode: 'dark', hapticsEnabled: false, ready: true });
  });

  it('falls back to defaults when loading fails', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    const cubit = new SettingsCubit({
      load: () => Promise.reject(new Error('storage unavailable')),
      save: () => Promise.reject(new Error('storage unavailable')),
    });

    await cubit.load();
    expect(cubit.state).toEqual({ ...defaultSettings, ready: true });

    cubit.setThemeMode('light');
    cubit.setHapticsEnabled(false);
    await flush();
    expect(cubit.state).toEqual({ themeMode: 'light', hapticsEnabled: false, ready: true });
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('updates theme and haptics and persists each change without the ready flag', async () => {
    const saved: AppSettings[] = [];
    const cubit = new SettingsCubit({
      load: async () => defaultSettings,
      save: async (settings) => {
        saved.push(settings);
      },
    });
    await cubit.load();

    cubit.setThemeMode('light');
    cubit.setThemeMode('light'); // No-op: same value.
    cubit.setHapticsEnabled(false);
    await flush();

    expect(saved).toEqual([
      { themeMode: 'light', hapticsEnabled: true },
      { themeMode: 'light', hapticsEnabled: false },
    ]);
    expect(cubit.state).toEqual({ themeMode: 'light', hapticsEnabled: false, ready: true });
  });
});

describe('FeedbackCubit', () => {
  it('publishes sequenced messages and dismisses them', () => {
    const cubit = new FeedbackCubit();
    expect(cubit.state).toBeNull();

    cubit.success('Task deleted.');
    expect(cubit.state).toEqual({
      id: 1,
      message: 'Task deleted.',
      kind: 'success',
      actionLabel: undefined,
    });

    cubit.error('Something failed.');
    cubit.show('Heads up', 'info', 'Undo');
    expect(cubit.state).toEqual({
      id: 3,
      message: 'Heads up',
      kind: 'info',
      actionLabel: 'Undo',
    });

    const onAction = jest.fn();
    cubit.show('Task completed.', 'success', 'Undo', onAction);
    expect(cubit.state).toMatchObject({
      id: 4,
      message: 'Task completed.',
      kind: 'success',
      actionLabel: 'Undo',
    });
    expect(cubit.state?.onAction).toBe(onAction);

    cubit.dismiss();
    expect(cubit.state).toBeNull();
  });
});
