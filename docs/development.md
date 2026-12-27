# Developer guide

## Library development

- Repository structure. [Architecture](architecture/overview.md)
- Dependency direction and contract ownership. [UI architecture](architecture/ui.md)
- Component design and interaction patterns. [User interface standards and guidelines](reference/interface-standards.md)
- Coverage tracking and style extraction. [Registry and CSS tools](reference/ant-design-porting/readme.md)
- Source code for comparison. [Local Ant Design source](reference/ant-design-porting/upstream.md)
- Shared development rules. [Development policies](https://woodger.org/development)
- [Changelog](../CHANGELOG.md)

## Accessibility

The library targets **WCAG 2.2 level AA**. Apply the [level A and AA criteria](https://www.w3.org/TR/WCAG22/)
that the component controls, including its default styles, public states and interactions.
Preserve access when matching upstream behavior would reproduce a barrier. Record the
observable difference and add a regression test.

Prefer native HTML controls. Use [WAI-ARIA](https://www.w3.org/TR/wai-aria-1.2/) for roles,
names, relationships and state. Consult the [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/patterns/)
for keyboard and focus patterns. These examples guide design. Evaluate conformance against WCAG.

For a new or changed control, check the following.

- Supply a visible label and verify the computed accessible name, state, instructions and errors.
  Test both the default control and any replacement that the public API allows.
- Use the keyboard to enter, operate and leave the control. Check focus visibility, clipping,
  disabled and hidden content, popup dismissal and where focus returns.
- Check light and dark themes, text and control contrast, zoom, reflow and pointer targets.
  Evaluate spacing and other [target size exceptions](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
  before classifying small targets. Provide alternatives to dragging and color cues.
- Include an example in the [browser audit](../tests/browser/fixtures/accessibility/)
  and exercise behavior that a static scan cannot observe. Document any labels or other
  information that the application must supply.

The [component audit](reference/accessibility.md) records coverage, results and
manual checks. Applications must evaluate [complete pages and processes](https://www.w3.org/TR/WCAG22/#conformance-reqs)
with their actual content, overrides and assistive technologies.

## Local development

### Installation, build, and checks

Use Node.js 24.22 or later in the 24.x line, or Node.js 26.9 or later, to run
`@sveltejs/package`. Run these commands from the repository root.

```sh
npm ci
npm run lint
npm run build
npm run check
npm run cli -- check tests
npm test
npm run cli -- test package
```

- `npm ci` installs dependencies from the lockfile.
- `npm run lint` lints source code, tests, and tools.
- `npm run build` builds the package into `dist`.
- `npm run check` checks types and Svelte components. Build first because some source tests
  import fixtures that resolve `@woodger/antd` through `dist/types/index.d.ts`.
- `npm run cli -- check tests` builds the package and checks the types of tests and browser fixtures.
- `npm test` runs tests for the source code and tools.
- `npm run cli -- test package` builds the package and runs its SSR tests.

`npm run build` uses `@sveltejs/package` to write Svelte components, JavaScript
modules, CSS and licenses to `dist/src` and TypeScript declarations to `dist/types`.
`npm run dev` updates both directories in watch mode. The npm archive excludes tests.

Both type checks use TypeScript 7.1 through `svelte-check`. The content mapper in
`tsconfig.json` covers Svelte files in `src` and `tests`. Imports of the public
package resolve to its built declarations.

### Consumer bundle sizes

The package suite builds small consumer applications with Vite in production mode.
It checks the rendered modules, CSS selectors and total JavaScript and CSS sizes
across all chunks, both before and after gzip compression.

| Consumer | Expected result |
| --- | --- |
| Version, mentions parser and design tokens | No component modules or stylesheets |
| Input or Button alone | Shared styles and the requested control without a provider |
| README quick start | Button, Input and Select without other Input variants or responsive Grid styles |
| Grid form with InputPassword | Responsive column rules and password styles without InputSearch |
| DatePicker alone | Single editor without the range editor or standalone time picker |
| Table alone | No pager, filter panel, selection menu or their dependencies |
| Table with each optional control and all three together | Only the selected controls and their dependencies |
| Explicit `@woodger/antd/styles.css` import | The complete stylesheet, even without any components |

```sh
npm run cli -- test package -- --maxWorkers=1 tests/package/bundle
```

The Vite chunk-size review is closed. The accepted result is that unused component
families and optional Table controls can drop out of production builds. Vite can
still warn about a large JavaScript chunk when an application uses several controls.
The warning threshold is unchanged.

In the 0.2.0 consumer builds, Table alone used 149.3 kB of JavaScript and CSS after
gzip. Adding pagination, column filters and the selection menu brought the total to
328.5 kB. These figures describe the measured examples with this toolchain.
The [size budgets](../tests/package/bundle/consumer.test.ts) track regressions across
all chunks. See [component dependencies](architecture/overview.md#component-dependencies)
and the [Table composition decision](reference/ant-design-differences.md#table-controls).

### Browser checks

The component browser tests live in `tests/browser`, and the SSR tests for the built public
package live in `tests/package`. Each uses its own fixtures. The default browser run needs
only Chromium. Create the temporary directory for SSR and hydration fixtures on a fresh checkout.

```sh
mkdir -p .upstream/artifacts
npm exec -- playwright install chromium
npm run cli -- test browser
```

Playwright builds the current package and starts the Vite test app on `127.0.0.1:4175`.
Pass test runner options after the `--` separator in the CLI command.

```sh
npm run cli -- test package -- --maxWorkers=1
npm run cli -- test browser -- --workers=1 tests/browser/typography/typography.spec.ts
```

#### Browser coverage

The [Playwright projects](../playwright.config.ts) keep exact React reference measurements
in Chromium. Shared tests compare observable behavior and geometry within each engine.

| Project | Coverage |
| --- | --- |
| `chromium` | All desktop specs, including React comparisons |
| `firefox`, `webkit` | The same desktop checks as the Chromium CI smoke run |
| `chromium-mobile`, `webkit-mobile` | [Touch interactions](../tests/browser/compatibility/controls.spec.ts) with the Pixel 5 and iPhone 13 profiles, respectively |

The shared desktop checks include the [accessibility audit](reference/accessibility.md#scope)
in both themes, keyboard navigation, popup relationships, Button hydration, Grid without
JavaScript, form submission, InputOTP composition and Upload requests. The
[desktop interactions](../tests/browser/compatibility/desktop.spec.ts) exercise focus in
Drawer and Modal and pinned Table selection in both text directions. All five projects
check Select and DatePicker during scrolling, InputOTP editing and InputNumber controls.

Run the additional engines or just the touch profiles from the same checkout.

```sh
npm exec -- playwright install firefox webkit
npm run cli -- test browser -- --workers=1 --project=firefox
npm run cli -- test browser -- --workers=1 --project='webkit*'
npm run cli -- test browser -- --workers=1 --project='*-mobile'
```

Device profiles emulate touch input and viewport settings. Verify virtual keyboards,
browser chrome and platform assistive technologies separately on physical devices.

### Continuous integration

The [CI workflow](../.github/workflows/ci.yml) runs on pull requests and pushes to
`develop` and `main`. It checks lint, the build, library and test types, the local
porting registry, unit tests and the package suite. Chromium, Firefox and WebKit
run the [shared checks](#browser-coverage) in separate jobs with one worker each.
The Firefox job runs five shards in sequence to limit the number of page loads per
browser process. To reproduce a single shard, append `--shard=1/5` to the Firefox command.

On Sundays at 03:17 UTC, GitHub runs the full suite on `main`. For a release
candidate, open **Actions → CI → Run workflow** and select the candidate branch.
Both runs include `npm audit` and all Chromium tests in 16 shards, with up to
four shards running concurrently and one worker per shard. A manual run does
not create a tag or publish a package.

The jobs run only for public repositories on standard Ubuntu runners. The
workflow uses the job logs for diagnostics and saves no Actions caches or
artifacts. To block paid usage for this repository, an organisation owner
or billing manager can set a repository-level Actions budget of $0 and enable
**Stop usage when budget limit is reached** in
[Budgets and alerts](https://docs.github.com/en/billing/how-tos/set-up-budgets).

### Packaging

After installing dependencies, run this command from the repository root.

```sh
npm pack
```

The `prepack` hook runs `npm run build` before npm packages the library. `npm pack` writes
`woodger-antd-<version>.tgz` to the current directory and prints its filename. Install the
archive in an application with `npm install`.

### Development CLI

The CLI runs package checks and works with the coverage registry and CSS extracted
from Ant Design.

```sh
npm run cli -- --help
npm run cli -- registry check
npm run cli -- registry report
npm run cli -- registry show avatar
npm run cli -- css all --check
```

- `--help` lists available commands and options.
- `registry check` validates the registry, local evidence, and the generated summary.
- `registry report` updates the generated coverage summary.
- `registry show avatar` prints the Avatar entry. Substitute another component name to see its entry.
- `css all --check` compares the extracted styles with the repository files for each recipe.
  The check needs a local Ant Design archive. [CSS extraction](reference/ant-design-porting/readme.md#css-extraction)

`integration:` references identify checks that consumers run separately. Porting metadata
lives in the [repository registry](reference/ant-design-porting/registry.json).
