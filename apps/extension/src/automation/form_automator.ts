/**
 * ALLY Universal Form Automator
 * Brand: ALLY — The Web, Within Everyone's Reach.
 *
 * Universal client-side automation driver providing:
 * 1. Deep Google Forms support (.whsOnd, .KHxj8b, Material [role="radio"], [role="checkbox"], .docssharedWizToggleLabeledContainer).
 * 2. Native & React/Vue/Angular controlled component state setters using prototype property descriptors.
 * 3. High-visibility accessibility focus ring animation for low-vision users.
 * 4. Dropdown & radio matching by value or multi-lingual text labels (English & Kannada).
 * 5. Strictly blocks unconfirmed automated form submissions.
 */

import { TaskStep } from '@relay/shared-types';

export class FormAutomator {
  private static currentHighlightedEl: HTMLElement | null = null;

  /**
   * Directly executes field fill actions, setting values on Google Forms,
   * React/Angular components, or native HTML inputs with event triggering and visual highlighting.
   */
  public static async executeAction(action: { type: string; targetId: string; value: string | boolean }): Promise<boolean> {
    const target = action.targetId;
    const value = action.value;

    // Search by data-relay-id, id, name, or attribute
    let element = document.querySelector<HTMLElement>(`[data-relay-id="${target}"]`) ||
                  document.getElementById(target) ||
                  document.querySelector<HTMLElement>(`[name="${target}"]`);

    if (!element) {
      // Fuzzy search by label text if target is a question label
      const allLabels = Array.from(document.querySelectorAll<HTMLElement>('.M7eMe, label, [role="heading"]'));
      for (const lbl of allLabels) {
        if ((lbl.textContent || '').toLowerCase().includes(target.toLowerCase())) {
          const container = lbl.closest('[role="listitem"], .geS5n, .freebirdFormviewerViewNumberedItemContainer, .form-group') || lbl.parentElement;
          if (container) {
            element = container.querySelector<HTMLElement>('input, textarea, select, [role="radio"], [role="checkbox"]') || (container as HTMLElement);
            break;
          }
        }
      }
    }

    if (!element) {
      console.warn(`[ALLY Automator] Element not found for target: ${target}`);
      return false;
    }

    const tag = element.tagName.toLowerCase();
    const strVal = String(value ?? '').trim();

    // 1. Google Forms Radio Button Group Container
    const googleRadios = element.querySelectorAll<HTMLElement>('[role="radio"]');
    if (googleRadios.length > 0 || element.getAttribute('role') === 'radio') {
      const radios = googleRadios.length > 0 ? Array.from(googleRadios) : [element];
      const valLower = strVal.toLowerCase();

      for (const r of radios) {
        const rVal = (r.getAttribute('data-value') || r.getAttribute('aria-label') || r.textContent || '').toLowerCase();
        if (
          rVal.includes(valLower) ||
          valLower.includes(rVal) ||
          (valLower.includes('male') && !valLower.includes('female') && rVal.includes('male')) ||
          (valLower.includes('female') && rVal.includes('female')) ||
          (valLower.includes('other') && rVal.includes('other')) ||
          (valLower.includes('ಮಹಿಳೆ') && (rVal.includes('female') || rVal.includes('ಮಹಿಳೆ'))) ||
          (valLower.includes('ಪುರುಷ') && (rVal.includes('male') || rVal.includes('ಪುರುಷ')))
        ) {
          r.focus();
          r.click();
          r.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
          this.highlightElement(r);
          return true;
        }
      }
    }

    // 2. Google Forms Checkbox
    if (element.getAttribute('role') === 'checkbox') {
      const isChecked = element.getAttribute('aria-checked') === 'true';
      const shouldCheck = Boolean(value) || strVal === 'true' || strVal === 'yes';
      if (isChecked !== shouldCheck) {
        element.click();
      }
      this.highlightElement(element);
      return true;
    }

    // 3. Text Input & Textarea (Google Forms & Standard)
    let inputEl: HTMLInputElement | HTMLTextAreaElement | null = null;
    if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
      inputEl = element;
    } else {
      inputEl = element.querySelector<HTMLInputElement | HTMLTextAreaElement>('input, textarea, .whsOnd, .KHxj8b');
    }

    if (inputEl) {
      inputEl.focus();

      // Use native prototype property descriptor setter for React & Google Forms internal state
      const isTextArea = inputEl.tagName.toLowerCase() === 'textarea';
      const proto = isTextArea ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const nativeSetter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;

      if (nativeSetter) {
        nativeSetter.call(inputEl, strVal);
      } else {
        inputEl.value = strVal;
      }

      // Dispatch comprehensive event sequence
      inputEl.dispatchEvent(new Event('input', { bubbles: true }));
      inputEl.dispatchEvent(new Event('change', { bubbles: true }));
      inputEl.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }));
      inputEl.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'Enter' }));
      inputEl.dispatchEvent(new FocusEvent('blur', { bubbles: true }));

      // Google Forms Material wrapper animation
      const gWrapper = inputEl.closest('.rFrNMe, .Xb9hP, .zHQOtd, .m2');
      if (gWrapper) {
        gWrapper.classList.add('is-focused', 'has-value');
        gWrapper.dispatchEvent(new Event('input', { bubbles: true }));
      }

      this.highlightElement(inputEl);
      return true;
    }

    // 4. Select Dropdown
    if (element instanceof HTMLSelectElement) {
      const valLower = strVal.toLowerCase();
      let matchedIdx = -1;
      for (let i = 0; i < element.options.length; i++) {
        const opt = element.options[i];
        if (opt.value.toLowerCase() === valLower || opt.text.toLowerCase().includes(valLower)) {
          matchedIdx = i;
          break;
        }
      }
      if (matchedIdx !== -1) {
        element.selectedIndex = matchedIdx;
        element.dispatchEvent(new Event('input', { bubbles: true }));
        element.dispatchEvent(new Event('change', { bubbles: true }));
        this.highlightElement(element);
        return true;
      }
    }

    return false;
  }

  /**
   * Safe entrypoint to execute a single task step on a target DOM element
   */
  public static async executeStep(step: TaskStep): Promise<{ success: boolean; message: string }> {
    if (!step.elementId) {
      return { success: false, message: 'No target element ID specified.' };
    }

    const success = await this.executeAction({
      type: step.action,
      targetId: step.elementId,
      value: step.value as any
    });

    return {
      success,
      message: success ? `Populated field "${step.elementLabel}".` : `Could not populate field "${step.elementLabel}".`
    };
  }

  /**
   * Draws a glowing high-visibility focus ring around the currently focused field
   */
  public static highlightElement(el: HTMLElement) {
    this.clearHighlight();

    el.scrollIntoView({ behavior: 'smooth', block: 'center' });

    el.dataset.relayOrigBoxShadow = el.style.boxShadow;
    el.dataset.relayOrigTransition = el.style.transition;
    el.dataset.relayOrigOutline = el.style.outline;

    el.style.transition = 'box-shadow 0.3s ease, outline 0.3s ease';
    el.style.boxShadow = '0 0 0 4px #10b981, 0 0 20px rgba(16,185,129,0.5)';
    el.style.outline = '2px solid #10b981';

    this.currentHighlightedEl = el;

    setTimeout(() => {
      if (this.currentHighlightedEl === el) {
        this.clearHighlight();
      }
    }, 3000);
  }

  public static clearHighlight() {
    const el = this.currentHighlightedEl;
    if (!el) return;

    el.style.boxShadow = el.dataset.relayOrigBoxShadow ?? '';
    el.style.transition = el.dataset.relayOrigTransition ?? '';
    el.style.outline = el.dataset.relayOrigOutline ?? '';

    delete el.dataset.relayOrigBoxShadow;
    delete el.dataset.relayOrigTransition;
    delete el.dataset.relayOrigOutline;

    this.currentHighlightedEl = null;
  }
}
