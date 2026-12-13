import { useConfig } from './config-context';
import { useForm } from '../form/form-context';
import { resolveVariant } from './variant.engine';
import type { Variant } from '../types';

type VariantComponent = 'input' | 'textArea' | 'inputPassword' | 'inputSearch' | 'otp'
  | 'inputNumber' | 'select' | 'treeSelect' | 'cascader' | 'mentions' | 'datePicker'
  | 'timePicker' | 'rangePicker' | 'card';

/** Total reactive boundary design; Search separately reads isConfigured for the button. */
export function useVariant(
  component: VariantComponent,
  getProps?: () => { variant?: Variant; },
  fallbackComponent?: VariantComponent
) {
  const config = useConfig();
  const form = useForm();
  const props = $derived(getProps?.());
  const state = $derived(resolveVariant({
    variant: props?.variant,
    formVariant: form?.variant,
    componentVariant: config[component]?.variant,
    fallbackVariant: fallbackComponent ? config[fallbackComponent]?.variant : undefined,
    globalVariant: config.variant
  }));

  return {
    get variant() { return state.variant; },
    get isConfigured() { return state.isConfigured; }
  };
}

type AppearanceComponent = 'button' | 'alert' | 'tag' | 'steps' | 'timeline' | 'divider';

/** Resolve priority before checking support. An unsupported Form variant resets the
 * component to its own default even if a lower-priority provider value is valid. */
export function useComponentVariant<const T extends string>(
  component: AppearanceComponent,
  local: () => T | undefined,
  supported: readonly T[],
  fallback: T
) {
  const config = useConfig();
  const form = useForm();
  const selected = $derived(
    local() ?? form?.variant ?? config[component]?.variant ?? config.variant
  );
  const variant = $derived(supported.find(value => value === selected) ?? fallback);

  return {
    get variant() { return variant; },
    get isConfigured() { return selected !== undefined; }
  };
}
