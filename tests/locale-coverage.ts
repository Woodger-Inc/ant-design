// Inspect dictionaries before ConfigProvider can fill gaps from another language.
// English supplies the field names and parameters. Word order can vary by language.
interface Coverage {
  errors: string[];
  identical: string[];
}

const metadata = new Set([
  'locale', 'DatePicker.lang.locale', 'DatePicker.lang.yearFormat', 'DatePicker.lang.cellMeridiemFormat'
]);

// Empty suffixes and default transfer headings are meaningful in the source catalog.
function allowsEmpty(code: string, path: string) {
  return path === 'Pagination.page' || path.startsWith('Transfer.titles.')
    || (code === 'km_KH' && path === 'Transfer.itemUnit');
}

// Some languages repeat a parameter. Each named value must still be available.
function parameters(text: string) {
  const matches = text.match(/\$\{[^{}]+\}/g) ?? [];
  return new Set(matches);
}

// The original Malay min/max messages can omit the field name but still require the bound.
function optionalParameter(code: string, path: string, name: string) {
  return code === 'ms_MY' && name === '${label}'
    && /^Form\.defaultValidateMessages\.(string|number)\.(min|max)$/.test(path);
}

// Check explicit strings, including placeholders in array entries such as range captions.
function checkText(result: Coverage, code: string, path: string, english: string, value: unknown) {
  const field = `${code} ${path}`;
  if (typeof value !== 'string') {
    const type = value === null ? 'null' : typeof value;
    result.errors.push(`${field}: expected string, got ${type}`);
    return;
  }
  if (!value.trim() && !(value === '' && allowsEmpty(code, path))) {
    result.errors.push(`${field}: empty translation`);
    return;
  }

  const required = parameters(english);
  const actual = parameters(value);
  for (const name of required) {
    if (!actual.has(name) && !optionalParameter(code, path, name)) {
      result.errors.push(`${field}: missing placeholder ${name}`);
    }
  }
  for (const name of actual) {
    if (!required.has(name)) result.errors.push(`${field}: unexpected placeholder ${name}`);
  }

  // Shared terms are review hints. Codes, format strings and acronyms like OK are not prose.
  if (!code.startsWith('en_') && english === value && /[a-z]/.test(value) && !metadata.has(path)) {
    result.identical.push(path);
  }
}

// Inspect the full public shape, including new English sections, without resolving any fallback.
export function checkLocale(code: string, english: object, locale: unknown): Coverage {
  const result: Coverage = { errors: [], identical: [] };

  // Calendar shares DatePicker's object. Meridiem formatting is optional in 24-hour locales.
  function visit(path: string, expected: unknown, value: unknown) {
    if (path === 'Calendar') return;
    if (value === undefined) {
      if (path === 'DatePicker.lang.cellMeridiemFormat') return;
      result.errors.push(`${code} ${path}: missing`);
      return;
    }
    if (typeof expected === 'string') {
      checkText(result, code, path, expected, value);
      return;
    }
    if (typeof expected !== 'object' || expected === null) {
      if (typeof expected !== typeof value) {
        result.errors.push(`${code} ${path}: expected ${typeof expected}`);
      }
      return;
    }
    if (!value || typeof value !== 'object' || Array.isArray(expected) !== Array.isArray(value)) {
      const type = Array.isArray(expected) ? 'array' : 'object';
      result.errors.push(`${code} ${path}: expected ${type}`);
      return;
    }

    for (const [key, child] of Object.entries(expected)) {
      const field = path ? `${path}.${key}` : key;
      visit(field, child, Reflect.get(value, key));
    }
  }

  visit('', english, locale);
  return result;
}
