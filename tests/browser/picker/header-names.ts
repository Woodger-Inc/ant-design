// The React captures retain the action alone. Calendar headings now include the visible period.
interface Header {
  text: string | null;
  label: string | null;
}

/** Adjust only text-bearing buttons in the expected headers. Keep navigation arrows unchanged. */
export function withPeriodNames<T extends { headers: Header[] }>(panels: T[]) {
  return panels.map(panel => ({
    ...panel,
    headers: panel.headers.map(button => button.text
      ? { ...button, label: `${button.text} — ${button.label}` }
      : button)
  }));
}
