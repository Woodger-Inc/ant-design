// Single and range pickers share the same provider precedence. The editor still decides
// whether its current selection can be cleared.
import type { DatePickerAllowClear, DatePickerConfig } from './date-picker.types';

/** Only an omitted suffix falls through to the legacy alias or the provider. */
export function pickerSuffixContent(
  local: Pick<DatePickerConfig, 'suffix' | 'suffixIcon'>,
  provider?: Pick<DatePickerConfig, 'suffix' | 'suffixIcon'>
) {
  if (local.suffix !== undefined) return local.suffix;
  if (local.suffixIcon !== undefined) return local.suffixIcon;

  return provider?.suffix !== undefined ? provider.suffix : provider?.suffixIcon;
}

/** A local boolean controls availability. Each omitted option inherits independently. */
export function pickerClearOptions(
  local: DatePickerAllowClear | undefined,
  provider: DatePickerAllowClear | undefined
) {
  const options = typeof local === 'object' ? local : undefined;
  const defaults = typeof provider === 'object' ? provider : undefined;
  const disabled = options?.disabled ?? defaults?.disabled;

  return {
    enabled: (local ?? provider ?? true) !== false && !disabled,
    label: options?.label ?? defaults?.label,
    tabIndex: options?.tabIndex ?? defaults?.tabIndex,
    clearIcon: options?.clearIcon !== undefined ? options.clearIcon : defaults?.clearIcon
  };
}
