# WUIS 001 pilot — Keyboard interaction and reference lifetime

**16 December 2026 · Limited evaluation against [WUIS 001, Working Draft 0.1][draft]**

ArrowRight moved focus without changing the selected tab in all three tab
configurations. Only two supplied a panel for every declared relationship
before activation. The difference was observable before the first Enter key.
The pilot therefore records command handling and reference validity separately.

## Scope and sources

The pilot applied selected observations from [A.2][a2], [A.3][a3] and
[A.4][a4] to two implementations outside the Svelte library. The tab cases
exercise the same activation policy. The comboboxes have different editing
models and share only the opening, navigation and dismissal observations.
A separate React form exercises selection through submission.

| Source | Unit and configuration |
| --- | --- |
| W3C ARIA Authoring Practices Guide (APG) | [Manual tabs][tabs] and [editable combobox with list autocomplete][combo] on their published example pages. Only the example widget was examined. |
| [Ant Design React 6.7.4][react] | Four tabs with default mounting, then four with `forceRender: true` on every item. An uncontrolled Select alone and inside a form. |

The APG pages serve as independent implementations. Their examples do not
determine the expected result. The criteria were taken from the [identified
revision of WUIS 001][draft]. The findings below apply to that draft only.
There was no separate WCAG assessment or accessibility certification.

## Observation record

The automated evaluator ran each of six configurations twice in a new browser
context per run. All 12 runs completed. The two observations of each sequence
agreed. The host was Fedora Linux 44, Node.js 24.22.3, Playwright 1.66.0 and
system Chromium 159.0.8154.58 in headless mode. The viewport was 1280 by
720 CSS pixels at default zoom, device scale factor 1, light colour scheme,
locale `en-US` and time zone UTC. No clock override was applied.

The evaluator waited for fonts, two animation frames, settlement of finite
document animations and two more frames at each observation. It recorded
DOM focus, declared states and the number of matching IDs in the main
document. A target recorded as shown had a client rectangle and visible
computed visibility. This check supplies no determination about occlusion,
focus contrast or spoken output.

### Manual tab activation

On the APG page, focus the first tab of the example. In the isolated React
page press Tab to reach the first tab. Press ArrowRight once and then Enter.
Read all four tabs and their targets at each step, including the tabs that
have never been visited. The observed order is left to right.

| Observation | First tab focused | After ArrowRight | After Enter |
| --- | --- | --- | --- |
| Focused tab in all configurations | 1 | 2 | 2 |
| Sole selected tab and sole shown panel in all configurations | 1 | 1 | 2 |
| APG, references resolving to one tabpanel | 4 of 4 | 4 of 4 | 4 of 4 |
| React, default mounting | 1 of 4 | 1 of 4 | 2 of 4 |
| React, all items with `forceRender` | 4 of 4 | 4 of 4 | 4 of 4 |

Every tab supplied `aria-controls`. In the default React case the second
reference had no target even while the second tab had focus. On activation,
the first panel remained present and hidden. The second became visible.

- **Pass** for the tested movement and Enter activation under [7.3.2][manual]
  in all three configurations.
- **Fail** for default React panel references under [5.3.1][refs] and the
  relationship provision in [7.3.2][manual]. This is one observed condition
  relevant to both provisions. The same reference check passed in the APG and
  eagerly mounted React cases.
- **Unresolved** for other key paths, orientations and removal during
  navigation. No assessment of the cost of eager mounting was made.

### First opening and dismissal

Use the initially empty field. Record the control before focus, after focus,
after ArrowDown and after Escape. Focus the APG input directly. On the React
page press Tab from the document. Both fields had an explicit `combobox`
role and neither had a native `list` attribute.

| Observation | Initial | Focused | ArrowDown | Escape |
| --- | --- | --- | --- | --- |
| `aria-expanded` in both cases | false | false | true | false |
| APG `aria-controls` target | One hidden listbox | One hidden listbox | One shown listbox | One hidden listbox |
| React `aria-controls` target | Attribute absent | Attribute absent | One shown listbox | Attribute absent |
| Active descendant in both cases | Absent | Absent | One option inside that listbox | Absent |

Focus remained on the input from entry through Escape. Both cases passed
the observed expansion and open-state relationship checks in
[8.2.2][expansion] and [8.3.1][active]. The APG case passed the sampled
continuity checks in [8.2.1][continuous]. React failed that provision before
opening and after dismissal. An absent attribute and a supplied identifier
with no target are different observations.

The draft deliberately checks a longer interval than the visible-popup
case allowed in the [APG combobox guidance][apg-guidance]. The distinction
and the existing Svelte findings are recorded in [WUIS 001 B.2][b2].
These runs did not examine transient intermediate DOM mutations.

### Application task — Select a team and save

The host accepts the selected option on the first Enter and saves only on
explicit form submission. Start with an empty selection and receipt in a
fresh React page. The host records every change and submission.

| Key | Focus after the action | New record | Receipt |
| --- | --- | --- | --- |
| Tab | Team | None | Empty |
| ArrowDown | Team | None | Empty |
| Enter | Team | `change("n")` | Empty |
| Tab | Save | None | Empty |
| Enter | Save | `submit("n")` | `Saved n` |

The chosen value was delivered once. Closing the list and leaving the field
caused no second commitment. The observed deliveries passed [6.3.2][delivery]
and [6.3.4][repeat]. The collapsed field still failed [8.2.1][continuous].
The successful receipt cannot cancel that failure under [4.4][aggregate].
The task ends at the client receipt. It exercises no persistence service.

## Reproduction details

The [verified loader][loader] identifies the npm archives and checks both
archive and script hashes. Use `loadAntDesignReactScripts(currentAntDesignReactReference)`
from the pinned revision. The loader reads `react-18.3.1.tgz`,
`react-dom-18.3.1.tgz` and [`antd-6.7.4.tgz`][archives] from
`.upstream/artifacts/` relative to the repository root and Day.js 1.11.23
from the installed dependencies. Load its returned scripts in order in an
empty standards-mode English document containing `<main id="app"></main>`.
The following fixture defines the three render choices.
Set `kind` to `tabs`, `choice` or `workflow` before mounting. Use a fresh
page for each value of `eager`.

```js
function mount(kind, eager = false) {
  const h = React.createElement;
  const events = [];
  let value = null;

  const select = h(antd.Select, {
    id: 'team',
    style: { width: 240 },
    'aria-label': 'Team',
    options: [{ label: 'North', value: 'n' }, { label: 'South', value: 's' }],
    onChange(next) {
      events.push(['change', next]);
      value = next;
    }
  });

  function submit(event) {
    event.preventDefault();
    events.push(['submit', value]);
    document.getElementById('receipt').textContent = 'Saved ' + value;
  }

  const items = ['One', 'Two', 'Three', 'Four'].map((label, index) => ({
    key: String(index + 1),
    label,
    ...(eager ? { forceRender: true } : {}),
    children: 'Panel ' + (index + 1)
  }));

  const cases = {
    tabs: h(antd.Tabs, { items }),
    choice: select,
    workflow: h('form', { onSubmit: submit }, select,
      h('button', { type: 'submit' }, 'Save'), h('output', { id: 'receipt' }))
  };

  ReactDOM.createRoot(document.getElementById('app')).render(cases[kind]);
  return events;
}
```

The APG pages can change. These SHA-256 values identify the response bodies
of the example documents and their principal interaction scripts in both runs.

| Resource | SHA-256 |
| --- | --- |
| [Tabs page][tabs] | `17af0891b125c5cf6fd1a694a98f4f1ea116226cfe7fe484886949b8e458e1b9` |
| [Tabs script][tabs-js] | `546985d94acf58e5a393989ff53abbbe9130dde6ee5549ee442326fb9be300eb` |
| [Combobox page][combo] | `5a0c4f2b336824b0b6ec9028699edd2989dd60ca42a2bea6ed7cd800fa86c8eb` |
| [Combobox script][combo-js] | `86ef48c9d2dc1a296823f1ab56aa7d328e865a043a45587eecbdadb46fe5aaea` |

## Implications for the draft

Record the number of supplied references and matching targets before any
activation. Keep the keyboard outcome, the reference lifetime and the host
receipt as separate observations. Exercising only the selected tab or
inspecting only an open popup would have missed both failures.

The exercise covered one environment and one automated evaluator. Independent
evaluator agreement, assistive technology sessions, pointer paths and complete
production workflows remain open under [D.5][future]. The pilot introduces
no change to the requirements of WUIS 001.

[draft]: https://github.com/Woodger-Inc/ant-design/blob/7ab955bf1053fc973c1c87abc00a7b28bb5d888d/docs/standards/web-user-interfaces.md
[react]: https://github.com/ant-design/ant-design/tree/f7d669e065e0d1a4cc0f36c9afbb37a98a699812
[tabs]: https://www.w3.org/WAI/ARIA/apg/patterns/tabs/examples/tabs-manual/
[tabs-js]: https://www.w3.org/WAI/content-assets/wai-aria-practices/patterns/tabs/examples/js/tabs-manual.js
[combo]: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-autocomplete-list/
[combo-js]: https://www.w3.org/WAI/content-assets/wai-aria-practices/patterns/combobox/examples/js/combobox-autocomplete.js
[apg-guidance]: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
[loader]: https://github.com/Woodger-Inc/ant-design/blob/b691d62ea8969ee63b64bd775a6a705af3143edc/tests/browser/fixtures/ant-design-react-source.mjs
[archives]: ant-design-porting/upgrade-6.7.4.md#reference-data
[a2]: ../standards/web-user-interfaces.md#a2-state-transitions-and-identity
[a3]: ../standards/web-user-interfaces.md#a3-traversal-and-composite-operation
[a4]: ../standards/web-user-interfaces.md#a4-surfaces-and-dismissal
[refs]: ../standards/web-user-interfaces.md#clause-5-3-1
[manual]: ../standards/web-user-interfaces.md#clause-7-3-2
[continuous]: ../standards/web-user-interfaces.md#clause-8-2-1
[expansion]: ../standards/web-user-interfaces.md#clause-8-2-2
[active]: ../standards/web-user-interfaces.md#clause-8-3-1
[delivery]: ../standards/web-user-interfaces.md#clause-6-3-2
[repeat]: ../standards/web-user-interfaces.md#clause-6-3-4
[aggregate]: ../standards/web-user-interfaces.md#44-aggregation
[b2]: ../standards/web-user-interfaces.md#b2-collapsed-comboboxes
[future]: ../standards/web-user-interfaces.md#d5-proposed-procedure-before-publication
