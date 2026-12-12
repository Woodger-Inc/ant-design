import { render } from 'svelte/server';
import FormFeedbackControlCase from './FormFeedbackControlCase.svelte';
import { feedbackHydrationSample } from './form-feedback-control-cases';
export function renderFormFeedbackControl(control: string) {
  return render(FormFeedbackControlCase, {
    props: { sample: feedbackHydrationSample(control) },
    idPrefix: 'form-feedback-control-hydration'
  });
}
