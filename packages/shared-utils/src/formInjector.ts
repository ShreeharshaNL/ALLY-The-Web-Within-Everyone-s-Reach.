export interface FormAction {
  fieldId: string;
  value: string;
}

/**
 * Universal Form Value Injector.
 * Sets values using native property descriptor setters to bypass framework bindings (React, Vue, etc.)
 * and fires standard input, change, and blur events.
 */
export function injectFormValues(actions: FormAction[]) {
  for (const action of actions) {
    const element = document.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
      `[data-relay-id="${action.fieldId}"], #${action.fieldId}, [name="${action.fieldId}"]`
    );

    if (!element) {
      console.warn(`[injectFormValues] Element not found for fieldId: ${action.fieldId}`);
      continue;
    }

    // Focus the element
    element.focus();

    // Use native prototype property descriptor setter so React/Vue registers two-way state change
    const tag = element.tagName.toLowerCase();
    let proto: any;
    if (tag === 'textarea') {
      proto = HTMLTextAreaElement.prototype;
    } else if (tag === 'select') {
      proto = HTMLSelectElement.prototype;
    } else {
      proto = HTMLInputElement.prototype;
    }

    const nativeSetter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    if (nativeSetter) {
      nativeSetter.call(element, action.value);
    } else {
      element.value = action.value;
    }

    // Dispatch standard events
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
    element.dispatchEvent(new FocusEvent('blur', { bubbles: true }));

    // Support for Google Forms Material Design wrapper activation
    const parentContainer = element.closest('.rFrNMe, .Xb9hP, .zHQOtd');
    if (parentContainer) {
      parentContainer.classList.add('is-focused', 'has-value');
      parentContainer.dispatchEvent(new Event('input', { bubbles: true }));
    }

    // Apply high-visibility accessibility highlight (Amber focus ring)
    const originalBoxShadow = element.style.boxShadow;
    const originalTransition = element.style.transition;
    const originalOutline = element.style.outline;
    const originalOutlineOffset = element.style.outlineOffset;

    element.style.transition = 'box-shadow 0.3s ease, outline 0.3s ease';
    element.style.boxShadow = '0 0 0 4px #fbbf24, 0 0 12px rgba(251,191,36,0.4)';
    element.style.outline = '2px solid #fbbf24';
    element.style.outlineOffset = '2px';

    setTimeout(() => {
      element.style.boxShadow = originalBoxShadow;
      element.style.transition = originalTransition;
      element.style.outline = originalOutline;
      element.style.outlineOffset = originalOutlineOffset;
    }, 2000);
  }
}
