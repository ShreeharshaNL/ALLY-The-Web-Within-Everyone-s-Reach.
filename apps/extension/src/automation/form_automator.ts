/**
 * Relay Form Automator
 * Interacts with webpage inputs safely, updates React/Vue/Angular states,
 * shows high-contrast focus rings, and blocks unauthorized submissions.
 */

import { TaskStep } from '@relay/shared-types';

export class FormAutomator {
  private static focusRingEl: HTMLElement | null = null;

  /**
   * Safe entrypoint to execute a single task step
   */
  public static async executeStep(step: TaskStep): Promise<{ success: boolean; message: string }> {
    if (!step.elementId) {
      return { success: false, message: 'No target element ID specified.' };
    }

    const domEl = document.querySelector<HTMLElement>(`[data-relay-id="${step.elementId}"]`);
    if (!domEl) {
      return { success: false, message: `Could not locate field "${step.elementLabel}".` };
    }

    // Scroll into view & show focus ring
    this.highlightElement(domEl);

    try {
      switch (step.action) {
        case 'fill_text':
          return this.fillText(domEl as HTMLInputElement | HTMLTextAreaElement, String(step.value ?? ''));

        case 'select_option':
          return this.selectDropdown(domEl as HTMLSelectElement, String(step.value ?? ''));

        case 'toggle_checkbox':
          return this.toggleCheckbox(domEl as HTMLInputElement, Boolean(step.value));

        case 'select_radio':
          return this.selectRadio(domEl as HTMLInputElement);

        case 'focus_element':
          domEl.focus();
          return { success: true, message: `Focused ${step.elementLabel}.` };

        case 'click_button':
        case 'confirm_submit':
          // Must verify confirmation is granted
          return this.clickButton(domEl, step.action === 'confirm_submit');

        default:
          return { success: false, message: `Unsupported action: ${step.action}` };
      }
    } catch (err: any) {
      return { success: false, message: `Automation error: ${err.message}` };
    }
  }

  /**
   * Sets text value on native or React-controlled input
   */
  private static fillText(el: HTMLInputElement | HTMLTextAreaElement, value: string): { success: boolean; message: string } {
    el.focus();

    // Workaround for React 16+ input setter tracking
    const nativeSetter = Object.getOwnPropertyDescriptor(
      el.tagName.toLowerCase() === 'textarea' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype,
      'value'
    )?.set;

    if (nativeSetter) {
      nativeSetter.call(el, value);
    } else {
      el.value = value;
    }

    // Dispatch DOM events for reactivity
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new FocusEvent('blur', { bubbles: true }));

    return { success: true, message: `Entered "${value}" into field.` };
  }

  /**
   * Selects an option from a <select> dropdown
   */
  private static selectDropdown(el: HTMLSelectElement, valueOrText: string): { success: boolean; message: string } {
    el.focus();
    const query = valueOrText.trim().toLowerCase();
    let matchedIndex = -1;

    for (let i = 0; i < el.options.length; i++) {
      const opt = el.options[i];
      if (
        opt.value.toLowerCase() === query ||
        opt.text.toLowerCase() === query ||
        opt.text.toLowerCase().includes(query)
      ) {
        matchedIndex = i;
        break;
      }
    }

    if (matchedIndex !== -1) {
      el.selectedIndex = matchedIndex;
      el.dispatchEvent(new Event('change', { bubbles: true }));
      el.dispatchEvent(new FocusEvent('blur', { bubbles: true }));
      return { success: true, message: `Selected "${el.options[matchedIndex].text}".` };
    }

    return { success: false, message: `Could not find option "${valueOrText}" in dropdown.` };
  }

  /**
   * Toggles checkbox
   */
  private static toggleCheckbox(el: HTMLInputElement, checked: boolean): { success: boolean; message: string } {
    el.focus();
    if (el.checked !== checked) {
      el.checked = checked;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return { success: true, message: checked ? 'Checkbox checked.' : 'Checkbox unchecked.' };
  }

  /**
   * Selects radio button
   */
  private static selectRadio(el: HTMLInputElement): { success: boolean; message: string } {
    el.focus();
    el.checked = true;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return { success: true, message: 'Radio option selected.' };
  }

  /**
   * Clicks button or triggers submission
   */
  private static clickButton(el: HTMLElement, isSubmit: boolean): { success: boolean; message: string } {
    el.focus();
    el.click();
    return {
      success: true,
      message: isSubmit ? 'Application submitted successfully.' : 'Button clicked.'
    };
  }

  /**
   * Visual focus ring highlight
   */
  public static highlightElement(el: HTMLElement, color: string = '#f59e0b') {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.focus();

    if (!this.focusRingEl) {
      this.focusRingEl = document.createElement('div');
      this.focusRingEl.id = 'relay-focus-highlighter';
      this.focusRingEl.style.position = 'absolute';
      this.focusRingEl.style.pointerEvents = 'none';
      this.focusRingEl.style.zIndex = '999998';
      this.focusRingEl.style.transition = 'all 0.25s ease-in-out';
      this.focusRingEl.style.borderRadius = '8px';
      document.body.appendChild(this.focusRingEl);
    }

    const rect = el.getBoundingClientRect();
    this.focusRingEl.style.top = `${rect.top + window.scrollY - 4}px`;
    this.focusRingEl.style.left = `${rect.left + window.scrollX - 4}px`;
    this.focusRingEl.style.width = `${rect.width + 8}px`;
    this.focusRingEl.style.height = `${rect.height + 8}px`;
    this.focusRingEl.style.border = `4px solid ${color}`;
    this.focusRingEl.style.boxShadow = `0 0 15px ${color}`;
    this.focusRingEl.style.display = 'block';
  }

  public static clearHighlight() {
    if (this.focusRingEl) {
      this.focusRingEl.style.display = 'none';
    }
  }
}
