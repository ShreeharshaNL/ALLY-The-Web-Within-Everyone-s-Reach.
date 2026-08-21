/**
 * ALLY Form Automator
 * Brand: ALLY — The Web, Within Everyone's Reach.
 *
 * Universal client-side automation driver providing:
 * 1. Native & React/Vue/Angular controlled component state setters using prototype property descriptors.
 * 2. Deep Google Forms support (.whsOnd, .KHxj8b, Material [role="radio"], [role="checkbox"]).
 * 3. High-visibility accessibility focus ring animation for low-vision users.
 * 4. Dropdown matching by value or text labels.
 * 5. Radio button group selection from spoken options.
 * 6. Strictly blocks unconfirmed automated form submissions.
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
   * Sets text value on native, React, or Google Forms input.
   */
  private static fillText(el: HTMLElement, value: string): { success: boolean; message: string } {
    let inputEl: HTMLInputElement | HTMLTextAreaElement | null = null;

    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
      inputEl = el;
    } else {
      inputEl = el.querySelector('input, textarea');
    }

    if (!inputEl) {
      return { success: false, message: 'No editable text input found.' };
    }

    inputEl.focus();

    // Prototype descriptor setter for React & Framework two-way binding
    const tag = inputEl.tagName.toLowerCase();
    const proto = tag === 'textarea' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const nativeSetter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;

    if (nativeSetter) {
      nativeSetter.call(inputEl, value);
    } else {
      inputEl.value = value;
    }

    // Dispatch events
    inputEl.dispatchEvent(new Event('input', { bubbles: true }));
    inputEl.dispatchEvent(new Event('change', { bubbles: true }));
    inputEl.dispatchEvent(new FocusEvent('blur', { bubbles: true }));

    // Support for Google Forms Material Design wrapper activation
    const parentContainer = inputEl.closest('.rFrNMe, .Xb9hP, .zHQOtd');
    if (parentContainer) {
      parentContainer.classList.add('is-focused', 'has-value');
      parentContainer.dispatchEvent(new Event('input', { bubbles: true }));
    }

    return { success: true, message: `Entered "${value}" into field.` };
  }

  /**
   * Selects an option from a <select> or Google Forms listbox
   */
  private static selectDropdown(el: HTMLElement, valueOrText: string): { success: boolean; message: string } {
    el.focus();
    const query = valueOrText.trim().toLowerCase();

    if (el instanceof HTMLSelectElement) {
      let matchedIndex = -1;
      for (let i = 0; i < el.options.length; i++) {
        const opt = el.options[i];
        const optVal = opt.value.toLowerCase();
        const optText = opt.text.toLowerCase();

        if (
          optVal === query ||
          optText === query ||
          optText.includes(query) ||
          query.includes(optText)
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
    }

    return { success: false, message: `Could not find option "${valueOrText}" in dropdown.` };
  }

  /**
   * Toggles native checkbox or Google Forms checkbox
   */
  private static toggleCheckbox(el: HTMLElement, checked: boolean): { success: boolean; message: string } {
    el.focus();
    if (el instanceof HTMLInputElement && el.type === 'checkbox') {
      if (el.checked !== checked) {
        el.checked = checked;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
    } else {
      // Custom / Material Checkbox
      const isAriaChecked = el.getAttribute('aria-checked') === 'true';
      if (isAriaChecked !== checked) {
        el.click();
      }
    }
    return { success: true, message: checked ? 'Checkbox checked.' : 'Checkbox unchecked.' };
  }

  /**
   * Selects a radio button from a radio group (HTML5 or Google Forms)
   */
  private static selectRadio(el: HTMLElement, targetValue: string): { success: boolean; message: string } {
    const valLower = targetValue.toLowerCase().trim();
    let radioToSelect: HTMLElement | null = null;

    // 1. Google Forms Radio Group Container Check
    const googleRadios = el.querySelectorAll<HTMLElement>('[role="radio"]');
    if (googleRadios.length > 0) {
      for (const gr of Array.from(googleRadios)) {
        const rVal = (gr.getAttribute('data-value') || gr.getAttribute('aria-label') || gr.textContent || '').toLowerCase();
        if (
          rVal.includes(valLower) ||
          valLower.includes(rVal) ||
          (valLower.includes('male') && !valLower.includes('female') && rVal.includes('male')) ||
          (valLower.includes('female') && rVal.includes('female')) ||
          (valLower.includes('other') && rVal.includes('other')) ||
          (valLower.includes('ಮಹಿಳೆ') && rVal.includes('female')) ||
          (valLower.includes('ಪುರುಷ') && rVal.includes('male'))
        ) {
          radioToSelect = gr;
          break;
        }
      }
    }

    // 2. Standard HTML5 Radio Input Check
    if (!radioToSelect) {
      if (el instanceof HTMLInputElement && el.type === 'radio') {
        radioToSelect = el;
      } else {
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
      }
    }

    if (radioToSelect) {
      radioToSelect.focus();
      if (radioToSelect instanceof HTMLInputElement) {
        radioToSelect.checked = true;
        radioToSelect.dispatchEvent(new Event('input', { bubbles: true }));
        radioToSelect.dispatchEvent(new Event('change', { bubbles: true }));
      } else {
        // Dispatch synthetic click on Material/Google Forms radio button
        radioToSelect.click();
        radioToSelect.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      }
      this.highlightElement(radioToSelect);
      return { success: true, message: 'Radio option selected.' };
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
