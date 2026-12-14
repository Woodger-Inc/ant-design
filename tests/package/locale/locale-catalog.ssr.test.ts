import { createHash } from 'node:crypto';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { enUS, ruRU, type AntDesignLocale } from '@woodger/antd';
import english from '@woodger/antd/locale/en_US';
import russian from '@woodger/antd/locale/ru_RU';
import { checkLocale } from '../../locale-coverage';
import LocaleControls from '../../browser/fixtures/LocaleControls.svelte';
import { current as registry } from '../../porting-registry';
import { renderLocaleFixture } from '../../browser/fixtures/locale-catalog.server';
import catalog from '../fixtures/ant-design-locales-reference.json';
import CloseLocale from './CloseLocale.svelte';

// Svelte escapes ampersands and quotes in attribute values during SSR.
function ariaLabel(value?: string) {
  const escaped = value?.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
  return `aria-label="${escaped}"`;
}

describe('Published Ant Design locale catalog', () => {
  it('records every dictionary from the pinned UMD', () => {
    expect(catalog).toMatchObject({
      version: registry.upstream.version,
      revision: registry.upstream.revision,
      archiveSha256: registry.upstream.archiveSha256,
      source: 'package/dist/antd-with-locales.min.js',
      repeated: 2
    });
    expect(Object.keys(catalog.locales)).toHaveLength(73);
  });

  for (const [code, digest] of Object.entries(catalog.locales)) {
    it(`publishes complete ${code} labels and renders localized controls`, async () => {
      const { default: locale }: { default: AntDesignLocale; } =
        await import(`@woodger/antd/locale/${code}`);
      expect(checkLocale(code, english, locale).errors).toEqual([]);
      const fingerprint = createHash('sha256').update(JSON.stringify(locale)).digest('hex');

      expect(fingerprint).toBe(digest);
      expect(locale.Calendar).toBe(locale.DatePicker);
      expect(locale.DatePicker?.lang).not.toHaveProperty('dayFormat');

      const { body } = render(LocaleControls, { props: { locale } });
      const fields = body.match(/<input\b[^>]*ant-otp-input[^>]*>/g) ?? [];
      expect(fields).toHaveLength(4);
      for (const [index, field] of fields.entries()) {
        const label = locale.Input?.otpCell
          ?.replaceAll('${index}', String(index + 1)).replaceAll('${total}', '4');
        expect(field).toContain(ariaLabel(label));
      }
      expect(body).toContain(ariaLabel(locale.ColorPicker?.clearColor));
      expect(body).toContain(ariaLabel(locale.ColorPicker?.colorFormat));
      expect(body).toContain(ariaLabel(locale.InputNumber?.increase));
    });
  }

  it('keeps custom dictionaries partial and preserves local parameter order', () => {
    const locale = {
      locale: 'custom',
      Input: { otpCell: '${total} cells, position ${index}' },
      ColorPicker: { clearColor: 'Clear & reset' }
    };

    const { body } = render(LocaleControls, { props: { locale } });

    expect(body).toContain('aria-label="4 cells, position 1"');
    expect(body).toContain('aria-label="Clear &amp; reset"');
    expect(body).toContain('aria-label="Color format"');
    expect(body).toContain('aria-label="Increase value"');
    expect(body).toContain('aria-label="Decrease value"');
  });

  it('preserves the localized SSR field labels and initial formats', () => {
    const { body } = renderLocaleFixture('de_DE');

    expect(body).toContain('placeholder="Datum auswählen"');
    expect(body).toContain('value="19.06.2024"');
    expect(body).toContain('title="Vorherige Seite"');
  });

  it('preserves the Native English and Russian provider defaults', () => {
    expect(enUS.datePicker.lang.placeholder).toBe('Select date');
    expect(ruRU.datePicker.lang.placeholder).toBe('Выберите дату');
    expect(ruRU.okText).toBe('Подтвердить');

    for (const [native, dictionary] of [[ruRU, russian], [enUS, english]] as const) {
      expect(native.Input).toEqual(dictionary.Input);
      expect(native.Splitter).toEqual(dictionary.Splitter);
      expect(native.image).toEqual(dictionary.Image);
      expect(native.colorPicker).toEqual(dictionary.ColorPicker);
      expect(native.inputNumber).toMatchObject(dictionary.InputNumber ?? {});
    }
  });

  it.each([
    { locale: { global: { close: 'Fermer' } }, expected: 'Fermer' },
    { locale: { global: { show: 'Afficher' } }, expected: 'Close' },
    { locale: { global: { close: 'Fermer' }, closeText: 'Dismiss' }, expected: 'Dismiss' },
    { locale: { global: { close: '' } }, expected: '' }
  ])('resolves close labels within a partial locale %j', ({ locale, expected }) => {
    const { body } = render(CloseLocale, { props: { locale } });
    const buttons = body.match(/<button\b[^>]*>/g) ?? [];
    const labels = buttons
      .filter(button => /data-ant-(?:alert-part="close"|[\w-]+-close\b)/.test(button))
      .map(button => button.match(/aria-label="([^"]*)"/)?.[1]);

    expect(labels).toEqual([expected, expected, expected, expected, expected, 'Close']);
  });
});
