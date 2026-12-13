// Resolve Select-family affixes while keeping Snippets opaque until rendering.
// Ant Design 6.7.3 and rc-select, MIT. See vendor/LICENSE.ant-design and vendor/LICENSE.rc-select.
import type { RenderEmptyContent } from '../types';
import type {
  SelectAllowClear, SelectMenuItemIconInfo, SelectRenderNode, SelectSuffixInfo, SelectTagRemoveIcon
} from './select-icons.types';

type SearchIconConfig = boolean | { searchIcon?: RenderEmptyContent };
type IconDefinition<Info> = { producer: true; value: (info: Info) => RenderEmptyContent }
  | { producer: false; value: RenderEmptyContent };

export interface SelectSuffixInput {
  suffix?: SelectRenderNode<SelectSuffixInfo>;
  suffixIcon?: RenderEmptyContent;
  loadingIcon?: RenderEmptyContent;
  showSearch?: SearchIconConfig;
  context?: {
    suffix?: SelectRenderNode<SelectSuffixInfo>;
    suffixIcon?: RenderEmptyContent;
    loadingIcon?: RenderEmptyContent;
    showSearch?: SearchIconConfig;
  };
  info: SelectSuffixInfo;
  hasFeedback?: boolean;
}

export interface SelectSuffixDefaults {
  down: RenderEmptyContent;
  search: RenderEmptyContent;
  loading: RenderEmptyContent;
}

export interface SelectSuffixResolution {
  content: RenderEmptyContent;
  appendFeedback: boolean;
  hasSuffix: boolean;
  visible: boolean;
}

export interface SelectIconResolution {
  content: RenderEmptyContent;
  /** Only undefined-result TransBtn creates an internal fallback span. */
  fallback: boolean;
}

export interface SelectMenuIconResolution extends SelectIconResolution {
  visible: boolean;
}

export interface SelectClearInput {
  allowClear?: boolean | SelectAllowClear | null;
  contextAllowClear?: boolean | SelectAllowClear | null;
  contextClearIcon?: RenderEmptyContent;
  combobox?: boolean;
  disabled?: boolean;
  displayCount: number;
  searchValue: string;
}

export interface SelectClearResolution {
  visible: boolean;
  content: RenderEmptyContent;
  label: string;
  tabIndex?: number;
}

/** The shared editor renders numeric zero while suppressing empty content. */
export function isSelectContent(content: RenderEmptyContent): boolean {
  return content !== undefined && content !== null && content !== false && content !== '';
}

// Preserve explicit falsy overrides when resolving icon precedence.
function firstDefined<Content>(...values: Content[]): Content | undefined {
  return values.find(value => value !== undefined);
}

// Choose the search affordance from the current input state.
function searchIcon(config: SearchIconConfig | undefined): RenderEmptyContent {
  if (config === false) {
    return null;
  }
  return typeof config === 'object' ? config.searchIcon : undefined;
}

// Keep icon producers distinct from static content until rendering.
function iconDefinition<Info>(
  own: SelectRenderNode<Info>,
  context: SelectRenderNode<Info>,
  fallback: RenderEmptyContent
): IconDefinition<Info> {
  const value = own !== undefined ? own : context;
  if (value === undefined) {
    return { producer: false, value: fallback };
  }
  return typeof value === 'function' ? { producer: true, value } : { producer: false, value };
}

/** Resolves the authored suffix without substituting fallback icons for its return value. */
export function resolveSelectSuffixOverride(
  suffix: SelectRenderNode<SelectSuffixInfo>,
  info: SelectSuffixInfo,
  hasFeedback = false
): SelectSuffixResolution {
  const content = typeof suffix === 'function' ? suffix({
    searchValue: info.searchValue,
    open: info.open,
    focused: info.focused,
    showSearch: info.showSearch,
    loading: info.loading
  }) : suffix;
  return resolveSelectSuffixContent(content, hasFeedback);
}

/** Feedback can occupy the affix even when the authored suffix is empty. */
export function resolveSelectSuffixContent(
  content: RenderEmptyContent,
  hasFeedback = false
): SelectSuffixResolution {
  const visible = isSelectContent(content) || hasFeedback;
  return { content, appendFeedback: hasFeedback, hasSuffix: visible, visible };
}

// Resolve the suffix from the configured content and current interaction state.
export function resolveSelectSuffix(
  input: SelectSuffixInput,
  defaults: SelectSuffixDefaults
): SelectSuffixResolution {
  const { info, hasFeedback } = input;
  if (input.suffix !== undefined) {
    return resolveSelectSuffixOverride(input.suffix, info, hasFeedback);
  }

  if (input.suffixIcon !== undefined) {
    return resolveSelectSuffixContent(input.suffixIcon, hasFeedback);
  }

  let content: RenderEmptyContent;
  if (info.loading) {
    content = firstDefined(
      input.loadingIcon,
      input.context?.loadingIcon,
      defaults.loading
    );
  }
  else if (info.open && info.showSearch) {
    content = firstDefined(
      searchIcon(input.showSearch),
      searchIcon(input.context?.showSearch),
      defaults.search
    );
  }
  else if (input.context?.suffix !== undefined) {
    return resolveSelectSuffixOverride(input.context.suffix, info, hasFeedback);
  }
  else {
    content = firstDefined(input.context?.suffixIcon, defaults.down);
  }

  return resolveSelectSuffixContent(content, hasFeedback);
}

// Evaluate the menu icon against the option's selection state.
export function resolveSelectMenuIcon<Value extends string | number>(
  own: SelectRenderNode<SelectMenuItemIconInfo<Value>>,
  context: SelectRenderNode<SelectMenuItemIconInfo<Value>>,
  fallbackContent: RenderEmptyContent,
  info: SelectMenuItemIconInfo<Value>
): SelectMenuIconResolution {
  const { producer, value: render } = iconDefinition(own, context, fallbackContent);
  if (!producer && isSelectContent(render) && !info.isSelected) {
    return { visible: false, content: undefined, fallback: false };
  }

  const content = producer ? render({
    value: info.value, disabled: info.disabled, isSelected: info.isSelected
  }) : render;
  return { visible: true, content: content === undefined ? info.isSelected ? '✓' : null : content,
    fallback: content === undefined };
}

/** Resolves the Select remove icon after applying local and provider precedence. */
export function resolveSelectRemoveIcon(
  own: SelectRenderNode<undefined>,
  context: SelectRenderNode<undefined>,
  fallbackContent: RenderEmptyContent
): SelectIconResolution {
  return resolveRemoveIconDefinition(iconDefinition(own, context, fallbackContent));
}

/** Resolves path and tree tag icons while treating direct snippets as static content. */
export function resolveSelectTagRemoveIcon(
  icon: SelectTagRemoveIcon,
  fallbackContent: RenderEmptyContent
): SelectIconResolution {
  if (icon && typeof icon === 'object' && 'render' in icon) {
    // Supply the current option state when the producer is evaluated.
    return resolveRemoveIconDefinition({ producer: true, value: info => icon.render(info) });
  }

  const content = icon === undefined ? fallbackContent : icon;
  return resolveRemoveIconDefinition({ producer: false, value: content });
}

/** Keeps the TransBtn fallback wrapper specific to an undefined producer result. */
function resolveRemoveIconDefinition(
  { producer, value: render }: IconDefinition<undefined>
): SelectIconResolution {
  const content = producer ? render(undefined) : render ?? '×';
  return { content: content === undefined ? '×' : content, fallback: content === undefined };
}

/** TransBtn derives the fallback glyph classes from every class of the remove control. */
export function selectRemoveFallbackClass(prefix: string, className?: string): string {
  const buttonClasses = [`${prefix}-selection-item-remove`, className].filter(Boolean).join(' ');
  return buttonClasses.split(/\s+/).map(name => name + '-icon').join(' ');
}

// Combine local and provider clear settings with the editor's current contents.
export function resolveSelectClear(
  input: SelectClearInput,
  defaultIcon: RenderEmptyContent,
  defaultLabel = 'Clear'
): SelectClearResolution {
  const allowClear = input.allowClear ?? input.contextAllowClear;
  const local = typeof input.allowClear === 'object' ? input.allowClear : undefined;
  const inherited = typeof input.contextAllowClear === 'object' ? input.contextAllowClear : undefined;
  const disabled = local?.disabled ?? inherited?.disabled;

  if (!allowClear || disabled || input.disabled || !(input.displayCount || input.searchValue)
    || input.combobox && input.searchValue === '') {
    return { visible: false, content: null, label: '' };
  }

  const icon = firstDefined(local?.clearIcon, inherited?.clearIcon, input.contextClearIcon, defaultIcon);
  return {
    visible: true,
    content: isSelectContent(icon) ? icon : '×',
    label: local?.label ?? inherited?.label ?? defaultLabel,
    tabIndex: local?.tabIndex ?? inherited?.tabIndex
  };
}
