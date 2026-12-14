import { englishControls, russianControls } from '../locale-controls';
import type { ColorPickerLocale } from './color-picker.types';

export const colorPickerEnUS = englishControls.ColorPicker satisfies Required<ColorPickerLocale>;
export const colorPickerRuRU = russianControls.ColorPicker satisfies Required<ColorPickerLocale>;
