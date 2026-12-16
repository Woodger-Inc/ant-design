// Calendar has two different uses for primary blue. Only mini calendars fill selected dates.
import { actionFill, actionInk } from '../theme/contrast-expectations';

interface CalendarMetrics {
  radio: { color: string } | null;
  selected: {
    inner: { 'background-color': string } | null;
    today: { 'border-color': string } | null;
  } | null;
}

/** Adjust a cloned expectation for the mode button and the selected date's fill and ring. */
export function applyCalendarColors({ radio, selected }: CalendarMetrics) {
  if (radio) radio.color = actionInk(radio.color);
  if (!selected?.inner) return;

  const fill = selected.inner['background-color'];
  if (actionFill(fill) === fill) return;

  selected.inner['background-color'] = actionFill(fill);
  if (selected.today) {
    selected.today['border-color'] = actionFill(selected.today['border-color']);
  }
}
