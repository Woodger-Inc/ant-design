<script lang="ts">
  import { Alert, ConfigProvider, Tag, theme, type ThemeConfig } from '@woodger/antd';

  const profiles = {
    native: { mode: 'dark' },
    variables: { mode: 'dark', cssVar: {} },
    algorithm: { algorithm: theme.darkAlgorithm }
  } satisfies Record<string, ThemeConfig>;
  const alerts = ['info', 'success', 'warning', 'error'] as const;
  const tags = ['processing', 'success', 'warning', 'error', 'blue', 'green'] as const;
  const variants = ['filled', 'outlined'] as const;
  let dark = $state(true);
</script>

<section id="status-theme-fixture">
  {#each Object.entries(profiles) as [name, profile]}
    <ConfigProvider theme={profile} class={`status-${name}`}>
      {#each alerts as type}
        <Alert {type} title={type} description="Description" showIcon />
        <Tag color={type === 'info' ? 'processing' : type} variant="solid">{type} solid</Tag>
      {/each}
      {#each tags as color}
        {#each variants as variant}
          <Tag {color} {variant}>{color} {variant}</Tag>
        {/each}
      {/each}
    </ConfigProvider>
  {/each}

  <label><input type="checkbox" bind:checked={dark} /> Dark status theme</label>
  <ConfigProvider theme={{
    mode: dark ? 'dark' : 'light',
    cssVar: { prefix: 'brand' },
    components: { Tag: { colorError: '#ffaabb' } }
  }}>
    <Alert id="status-alert" type="info" title="Information" />
    <Tag id="status-prefix" color="processing" prefixCls="brand-tag">Processing</Tag>
    <Tag id="status-component" color="error">Custom component</Tag>
    <Tag id="status-local" color="processing" style="color:#cceeff">Local style</Tag>
    <Tag id="status-disabled" color="processing" disabled>Disabled</Tag>
  </ConfigProvider>
</section>
