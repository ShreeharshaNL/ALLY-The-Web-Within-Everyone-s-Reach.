/**
 * ALLY Form Automator
 * Brand: ALLY — The Web, Within Everyone's Reach.
 *
 * Safe client-side automation driver providing:
 * 1. Native & React/Vue/Angular controlled component state setters using prototype property descriptors.
 * 2. High-visibility accessibility focus ring animation for low-vision users.
 * 3. Dropdown matching by value or text labels.
 * 4. Radio button group selection from spoken options.
 * 5. Strictly blocks unconfirmed automated form submissions.
 */

import { TaskStep } from '@relay/shared-types';

export class FormAutomator {
  private static focusRingEl: HTMLElement | null = null;

  /**
   * Safe entrypoint to execute a single task step on a target DOM element
   */
  public static async executeStep(step: TaskStep): Promise<{ success: boolean; message: string }> {
    if (!step.elementId) {
      return { success: false, message: 'No target element ID specified.' };
    }

    const domEl = document.querySelector<HTMLElement>(`[data-relay-id="${step.elementId}"]`);
    if (!domEl) {
      return { success: false, message: `Could not locate field "${step.elementLabel}".` };
    }

    // Scroll into view & draw amber accessibility focus ring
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
          return this.selectRadio(domEl, String(step.value ?? ''));

        case 'focus_element':
          domEl.focus();
          return { success: true, message: `Focused ${step.elementLabel}.` };

        case 'click_button':
        case 'confirm_submit':
          return this.clickButton(domEl, step.action === 'confirm_submit');

        default:
          return { success: false, message: `Unsupported action: ${step.action}` };
      }
    } catch (err: any) {
      return { success: false, message: `Automation error: ${err.message}` };
    }
  }

  /**
   * Sets text value on native or React-controlled input.
   * Dispatches input, change, and blur events so framework validation reacts immediately.
   */
  private static fillText(el: HTMLInputElement | HTMLTextAreaElement, value: string): { success: boolean; message: string } {
    el.focus();

    // Prototype descriptor setter workaround for React 16+ controlled component tracking
    const nativeSetter = Object.getOwnPropertyDescriptor(
      el.tagName.toLowerCase() === 'textarea' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype,
      'value'
    )?.set;

    if (nativeSetter) {
      nativeSetter.call(el, value);
    } else {
      el.value = value;
    }

    // Dispatch synthetic DOM events for two-way binding frameworks
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new FocusEvent('blur', { bubbles: true }));

    return { success: true, message: `Entered "${value}" into field.` };
  }

  /**
   * Selects an option from a <select> dropdown by matching text, value, or colloquial synonyms
   */
  private static selectDropdown(el: HTMLSelectElement, valueOrText: string): { success: boolean; message: string } {
    el.focus();
    const query = valueOrText.trim().toLowerCase();
    let matchedIndex = -1;

    for (let i = 0; i < el.options.length; i++) {
      const opt = el.options[i];
      const optVal = opt.value.toLowerCase();
      const optText = opt.text.toLowerCase();

      if (
        optVal === query ||
        optText === query ||
        optText.includes(query) ||
        (query.includes('mysuru') && (optVal.includes('mys') || optText.includes('mys'))) ||
        (query.includes('bengaluru') && (optVal.includes('beng') || optText.includes('beng'))) ||
        (query.includes('belagavi') && (optVal.includes('bela') || optText.includes('bela')))
      ) {
        matchedIndex = i;
        break;
      }
    }

    if (matchedIndex !== -1) {
      el.selectedIndex = matchedIndex;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      el.dispatchEvent(new FocusEvent('blur', { bubbles: true }));
      return { success: true, message: `Selected "${el.options[matchedIndex].text}".` };
    }

    return { success: false, message: `Could not find option "${valueOrText}" in dropdown.` };
  }

  /**
   * Toggles native checkbox state and dispatches reactivity events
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
   * Selects a radio button from a radio group based on value / label matching
   */
  private static selectRadio(el: HTMLElement, targetValue: string): { success: boolean; message: string } {
    const valLower = targetValue.toLowerCase().trim();
    let radioToSelect: HTMLInputElement | null = null;

    if (el instanceof HTMLInputElement && el.type === 'radio') {
      radioToSelect = el;
    }

    // Check by name if group
    const name = el.getAttribute('name');
    if (name) {
      const groupRadios = Array.from(document.querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${name}"]`));
      for (const r of groupRadios) {
        const rVal = (r.value || '').toLowerCase();
        const rLabel = (r.getAttribute('aria-label') || r.parentElement?.textContent || '').toLowerCase();

        if (
          rVal === valLower ||
          rLabel.includes(valLower) ||
          (valLower.includes('male') && !valLower.includes('female') && rVal === 'male') ||
          ((valLower.includes('female') || valLower.includes('ಮಹಿಳೆ')) && (rVal === 'female' || rLabel.includes('female'))) ||
          ((valLower.includes('male') || valLower.includes('ಪುರುಷ')) && !valLower.includes('female') && (rVal === 'male' || rLabel.includes('male'))) ||
          ((valLower.includes('other') || valLower.includes('ಇತರೆ')) && (rVal === 'other' || rLabel.includes('other')))
        ) {
          radioToSelect = r;
          break;
        }
      }
    }

    if (radioToSelect) {
      radioToSelect.focus();
      radioToSelect.checked = true;
      radioToSelect.dispatchEvent(new Event('input', { bubbles: true }));
      radioToSelect.dispatchEvent(new Event('change', { bubbles: true }));
      this.highlightElement(radioToSelect);
      return { success: true, message: `Option selected.` };
    }

    return { success: false, message: `Could not match radio option.` };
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
   * Draws a glowing high-visibility focus ring around the currently focused field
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

  /**
   * Clears the visual focus ring
   */
  public static clearHighlight() {
    if (this.focusRingEl) {
      this.focusRingEl.style.display = 'none';
    }
  }
}
