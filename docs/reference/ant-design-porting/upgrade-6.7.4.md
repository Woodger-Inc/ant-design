# Ant Design React 6.7.3 to 6.7.4

[Release notes](https://github.com/ant-design/ant-design/releases/tag/6.7.4) ·
[Source comparison](https://github.com/ant-design/ant-design/compare/6.7.3...6.7.4) ·
[Registry](registry.json) · [Previous update](upgrade-6.7.3.md)

`@woodger/antd` 0.2.4 keeps the same named Svelte imports, props and dependencies.
The upgrade changes four observable behaviors and refreshes the locale and
theme data. Deploy server and client builds together so both use the same
generated theme classes.

## Behavior

| Component | What to check |
| --- | --- |
| [LayoutSider](../components/layout.md) | With `breakpoint="xxxl"`, the responsive query ends at 1919.98px. The sider collapses at 1919px and expands at 1920px. [Browser test](../../../tests/browser/layout/layout.spec.ts) |
| [Upload](../components/upload.md) | When `beforeUpload` returns `false`, `onChange` receives a separate file with the original `webkitRelativePath` and `lastModified`, including zero. The list retains the original file. [Directory test](../../../tests/browser/upload/upload-directory.spec.ts) |
| [FormItem](../forms.md#field-descriptions) | ColorPicker, Rate and Segmented keep the control's description IDs ahead of the active message and extra IDs. Removing help and extra preserves focus and the original description. [SSR](../../../tests/package/form/form-description-controls.ssr.test.ts) · [Browser](../../../tests/browser/form/form-description-controls.spec.ts) |
| [Transfer](../components/transfer.md) | In RTL, `left` always identifies the source and `right` the target. Filters, custom bodies, footers and empty messages follow this order. Arrows still mirror. [Interaction](../../../tests/browser/transfer/transfer.spec.ts) · [Hydration](../../../tests/browser/transfer/transfer-section-renderers.spec.ts) |

The [Transfer renderer measurements](../../../tests/reference/ant-design-transfer-section-renderers-reference.json)
cover 22 server renders plus browser interactions. The [CSS measurements](../../../tests/browser/fixtures/ant-design-transfer-css-object-reference.json)
cover three updates with a live query, a selection and a moved record. Both
captures were repeated against React 6.7.4. The footer sides changed while
the measured declarations, focus, selection and event sequence stayed the same.

## Existing support

- [RadioGroup and CheckableTagGroup](../../../tests/browser/config-provider/patch-controls.spec.ts)
  distinguish numeric and string option values across replacement and reordering.
  The same test exercises TreeSelect with a custom prefix and a numeric
  `popupMatchSelectWidth`. The virtual scrollbar thumb in the default dark theme
  uses `rgba(253, 253, 253, 0.12)`. React 6.7.4 corrects the earlier prefix issue.
  Svelte keeps its shared Tree adapter.
- ConfigProvider already accepts numeric popup widths. The [icon test](../../../tests/browser/config-provider/form-icon-prefix.spec.ts)
  checks that zero-runtime mode skips the generated icon reset.
- Spin already uses a local timer. React removed its direct dependency on
  `throttle-debounce`. The Button cleanup and Descriptions documentation
  correction require no API changes. The deprecated React List remains
  [outside the port](readme.md#registry).

## Reference data

The [source checkout](upstream.md) and [npm archive](https://registry.npmjs.org/antd/-/antd-6.7.4.tgz)
are pinned separately. The archive SHA-256 is
`faabef25e55c24ebce25a0c220cf4f79e0f8a60f562f51c3b7d0e6fa97b2d7fb`.
The [loader](../../../tests/browser/fixtures/ant-design-react-source.mjs) also
verifies the executable bytes. Historical tests retain the pins for the releases
used to record them.

- The official bundle now supplies `Input.otpCell` in 48 of 73 dictionaries.
  It replaces 39 local entries, changing the wording of eight. The remaining
  25 use [supplementary translations](../../../tools/locale-labels.json).
  The 51 explicit `global.clear` labels take priority over localized picker
  labels. The catalog also includes the Hindi, Indonesian and Malay corrections.
  Malay validation messages now pass the same placeholder checks as other locales.
- The [24 static token cases](../../../tests/reference/ant-design-theme-reference.json)
  retained their values and key order. In the [23 provider cases](../../../tests/reference/ant-design-theme-context-reference.json)
  only the versioned hashes changed. The default production class is
  `css-13xtzji`. The published `antd.css` and `reset.css` are byte-identical
  to 6.7.3. All 152 extracted files changed only in their source headers.

Use the [porting commands](readme.md#registry) with the pinned checkout and
archives to verify the registry, regenerate dictionaries and check the CSS.

## Verification scope

The [coverage report](status.md) retains 71 target families, 134 public
Svelte components and 234 supported v1 criteria. The TreeSelect prefix
entry remains partial because the shared Svelte Tree uses its own classes.
The application-level `integration:` checks belong to the consuming projects.

Separate builds of the pre-upgrade commit `de367f53` and the updated library
produced the same 1,579 declaration paths. Only the JSDoc for Transfer
directions and the theme version changed. The package export map, scripts
and dependency ranges are unchanged.
