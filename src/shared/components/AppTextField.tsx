import type { ComponentProps, ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { HelperText, TextInput } from 'react-native-paper';
import { fontFamily } from '@/core/theme/theme';
import { useAppTheme } from '@/shared/hooks/useAppTheme';

type PaperTextInputProps = ComponentProps<typeof TextInput>;

interface AppTextFieldProps
  extends Omit<
    PaperTextInputProps,
    'mode' | 'error' | 'outlineColor' | 'activeOutlineColor' | 'outlineStyle'
  > {
  label: string;
  errorText?: string;
  helperText?: string;
  leftIcon?: string;
  right?: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
}

/**
 * Outlined MD3 text field with the brand's crisper corners and mono helper
 * text. Errors stay in the layout rhythm instead of jumping the form.
 */
export function AppTextField({
  label,
  errorText,
  helperText,
  leftIcon,
  right,
  containerStyle,
  style,
  ...rest
}: AppTextFieldProps) {
  const { colors } = useAppTheme();
  const hasError = Boolean(errorText);

  return (
    <View style={containerStyle}>
      <TextInput
        mode="outlined"
        label={label}
        error={hasError}
        outlineStyle={[
          styles.outline,
          { borderColor: hasError ? colors.error : colors.outline },
        ]}
        outlineColor={hasError ? colors.error : colors.outline}
        activeOutlineColor={hasError ? colors.error : colors.primary}
        textColor={colors.onSurface}
        style={[
          {
            backgroundColor: colors.surface,
            fontFamily: fontFamily.regular,
            fontSize: 15,
          },
          style,
        ]}
        contentStyle={styles.content}
        left={
          leftIcon ? (
            <TextInput.Icon
              icon={leftIcon}
              color={hasError ? colors.error : colors.onSurfaceVariant}
              size={20}
            />
          ) : undefined
        }
        right={right}
        accessibilityLabel={label}
        {...rest}
      />
      {hasError ? (
        <HelperText
          type="error"
          visible
          padding="none"
          style={styles.helper}
          accessibilityLiveRegion="polite"
        >
          {errorText}
        </HelperText>
      ) : helperText ? (
        <HelperText type="info" visible padding="none" style={styles.helper}>
          {helperText}
        </HelperText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  outline: {
    borderRadius: 12,
    borderWidth: 1.3,
  },
  content: {
    fontFamily: fontFamily.regular,
    fontSize: 15,
  },
  helper: {
    fontFamily: fontFamily.mono,
    fontSize: 10,
    letterSpacing: 0.1,
    marginTop: 4,
    marginLeft: 4,
  },
});
