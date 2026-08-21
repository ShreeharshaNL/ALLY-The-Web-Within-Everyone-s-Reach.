/**
 * ALLY Form Automator
 * Brand: ALLY — The Web, Within Everyone's Reach.
 * Interacts with webpage inputs safely, updates React/Vue/Angular states,
 * supports radio groups, select dropdown options, and high-visibility focus rings.
 */

import { TaskStep } from '@relay/shared-types';

export class FormAutomator {
  private static currentHighlightedEl: HTMLElement | null = null;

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
   * Sets text value on native or React-controlled input
   */
  private static fillText(el: HTMLInputElement | HTMLTextAreaElement, value: string): { success: boolean; message: string } {
    el.focus();

    const nativeSetter = Object.getOwnPropertyDescriptor(
      el.tagName.toLowerCase() === 'textarea' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype,
      'value'
    )?.set;

    if (nativeSetter) {
      nativeSetter.call(el, value);
    } else {
      el.value = value;
    }

    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new FocusEvent('blur', { bubbles: true }));

    return { success: true, message: `Entered "${value}" into field.` };
  }

  /**
   * Selects an option from a <select> dropdown with text or value matching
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
   * Selects a radio button from a radio group based on value / label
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
   * Visual focus ring highlight — applied as inline styles directly on the target element.
   * Saves original inline styles as data attributes so they can be restored on clear.
   * Auto-removes after 2500 ms.
   */
  public static highlightElement(el: HTMLElement) {
    // Clear any previous highlight first
    this.clearHighlight();

    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.focus();

    // Persist original inline values so we can restore them
    el.dataset.relayOrigBoxShadow = el.style.boxShadow;
    el.dataset.relayOrigTransition = el.style.transition;
    el.dataset.relayOrigOutline = el.style.outline;
    el.dataset.relayOrigOutlineOffset = el.style.outlineOffset;

    // Apply highlight styles
    el.style.transition = 'box-shadow 0.3s ease, outline 0.3s ease';
    el.style.boxShadow = '0 0 0 4px #fbbf24, 0 0 12px rgba(251,191,36,0.4)';
    el.style.outline = '2px solid #fbbf24';
    el.style.outlineOffset = '2px';

    this.currentHighlightedEl = el;

    // Auto-remove after 2500 ms
    setTimeout(() => {
      if (this.currentHighlightedEl === el) {
        this.clearHighlight();
      }
    }, 2500);
  }

  public static clearHighlight() {
    const el = this.currentHighlightedEl;
    if (!el) return;

    // Restore original inline styles
    el.style.boxShadow = el.dataset.relayOrigBoxShadow ?? '';
    el.style.transition = el.dataset.relayOrigTransition ?? '';
    el.style.outline = el.dataset.relayOrigOutline ?? '';
    el.style.outlineOffset = el.dataset.relayOrigOutlineOffset ?? '';

    // Clean up data attributes
    delete el.dataset.relayOrigBoxShadow;
    delete el.dataset.relayOrigTransition;
    delete el.dataset.relayOrigOutline;
    delete el.dataset.relayOrigOutlineOffset;

    this.currentHighlightedEl = null;
  }
}
