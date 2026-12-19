import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/**
 * Single choke point for tactile feedback. Respects the user preference and
 * never lets an unsupported platform break an interaction.
 */
class HapticsService {
  private enabled = true;

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  selection(): void {
    if (!this.enabled || Platform.OS === 'web') return;
    void Haptics.selectionAsync().catch(() => undefined);
  }

  light(): void {
    if (!this.enabled || Platform.OS === 'web') return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
      () => undefined,
    );
  }

  medium(): void {
    if (!this.enabled || Platform.OS === 'web') return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(
      () => undefined,
    );
  }

  success(): void {
    if (!this.enabled || Platform.OS === 'web') return;
    void Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Success,
    ).catch(() => undefined);
  }

  warning(): void {
    if (!this.enabled || Platform.OS === 'web') return;
    void Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Warning,
    ).catch(() => undefined);
  }
}

export const haptics = new HapticsService();
