<script lang="ts">
  import '../style/base.css';
  import '../vendor/space-compact.css';
  import { useConfig } from '../config-provider/config-context';
  import { getSpaceCompactPrefixCss } from './space-compact-prefix.engine';
  import { useRuntimeStyles } from '../theme/theme-context.svelte';
  import ThemeScopeStyle from '../theme/ThemeScopeStyle.svelte';
  import { useCompact } from './space-compact-context';
  import { compactEntries } from './space-compact.engine';
  import { spaceOrientation } from './space.engine';
  import { useSpaceFocus } from './space-focus.svelte';
  import SpaceCompactItem from './SpaceCompactItem.svelte';
  import { inlineStyleText } from '../style/inline-style-layers.engine';
  import type { SpaceCompactProps } from './space-compact.types';

  let {
    prefixCls,
    items,
    children,
    size,
    orientation,
    vertical,
    block = false,
    class: className = '',
    rootClassName = '',
    style,
    nativeElement = $bindable(),
    ...rest
  }: SpaceCompactProps = $props();
  const config = useConfig();
  let componentPrefix = $derived(config.getPrefixCls('space-compact', prefixCls));
  const runtimeStyles = useRuntimeStyles();
  const hasCustomPrefix = $derived(componentPrefix !== 'ant-space-compact');
  let prefixCss = $derived(runtimeStyles && getSpaceCompactPrefixCss(componentPrefix));
  const parent = useCompact();
  let entries = $derived(compactEntries(items, children));
  let actualOrientation = $derived(spaceOrientation(orientation, vertical));
  let actualSize = $derived(size ?? config.explicitComponentSize);

  useSpaceFocus(() => nativeElement, () => entries.length > 0);
</script>

{#if entries.length}
  {#if prefixCss}<ThemeScopeStyle css={prefixCss} scope={`space-compact-prefix:${componentPrefix}`} />{/if}<div {...rest} bind:this={nativeElement} dir={config.direction} class={[
      `${componentPrefix} ant-space-compact-css-var`,
      actualOrientation === 'vertical' && `${componentPrefix}-vertical`,
      block && `${componentPrefix}-block`,
      config.direction === 'rtl' && `${componentPrefix}-rtl`,
      className,
      rootClassName
    ]} data-ant-space-compact-prefix={hasCustomPrefix ? componentPrefix : undefined}
    style={style == null ? undefined : inlineStyleText(style)}>
    {#each entries as item, index (item.key)}
      <SpaceCompactItem children={item.children} size={actualSize} orientation={actualOrientation} first={index === 0 && (!parent || parent.first)} last={index === entries.length - 1 && (!parent || parent.last)} />
    {/each}
  </div>
{/if}
