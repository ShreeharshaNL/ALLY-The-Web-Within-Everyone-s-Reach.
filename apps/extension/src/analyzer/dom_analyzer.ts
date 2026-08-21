/**
 * Relay DOM Analyzer
 * Parses accessible DOM structure, computes accessible names,
 * assigns stable IDs, and identifies security barriers.
 */

import { AnalyzedElement, PageAnalysisResult, PageHeading, SecurityAlert, ElementType, SelectOption } from '@relay/shared-types';

let elementCounter = 0;

export class DOMAnalyzer {
  /**
   * Resets counter and analyzes the active webpage
   */
  public static analyzePage(): PageAnalysisResult {
    elementCounter = 0;
    const url = window.location.href;
    const pageTitle = document.title || 'Untitled Webpage';

    const headings = this.extractHeadings();
    const elements = this.extractInteractiveElements();
    const securityAlerts = this.detectSecurityAlerts(elements);
    const forms = this.extractForms(elements);
    
    const interactiveElements = elements.filter(el => !['heading', 'paragraph', 'link', 'unknown'].includes(el.type));
    const requiredCount = interactiveElements.filter(el => el.required).length;

    // Build purpose and summary
    const purpose = this.determinePurpose(pageTitle, headings, interactiveElements);
    const summary = `Found ${interactiveElements.length} form fields (${requiredCount} required) on "${pageTitle}".`;
    const simplifiedSummary = `This is an online form page where you can submit your details.`;
    const kannadaSummary = `ಈ ಪುಟದಲ್ಲಿ ${interactiveElements.length} ನಮೂನೆ ಕ್ಷೇತ್ರಗಳಿವೆ (${requiredCount} ಕಡ್ಡಾಯ).`;

    return {
      url,
      pageTitle,
      pagePurpose: purpose,
      summary,
      simplifiedSummary,
      kannadaSummary,
      headings,
      elements,
      forms,
      interactiveCount: interactiveElements.length,
      requiredFieldsCount: requiredCount,
      securityAlerts,
      instructions: [
        'Fields marked with an asterisk (*) are mandatory.',
        'Enter valid 10-digit mobile number for status alerts.'
      ],
      timestamp: new Date().toISOString()
    };
  }

  private static extractHeadings(): PageHeading[] {
    const headings: PageHeading[] = [];
    const elements = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
    
    elements.forEach((el) => {
      const text = (el.textContent || '').trim();
      if (text) {
        const level = parseInt(el.tagName.substring(1), 10) || 1;
        headings.push({
          level,
          text,
          id: el.id || undefined
        });
      }
    });
    return headings;
  }

  private static extractInteractiveElements(): AnalyzedElement[] {
    const analyzed: AnalyzedElement[] = [];
    // Select all potential inputs, buttons, selects, and textareas
    const selector = 'input, select, textarea, button, [role="button"], [role="checkbox"], [role="radio"]';
    const rawElements = document.querySelectorAll<HTMLElement>(selector);

    rawElements.forEach((el) => {
      // Skip hidden, zero-sized or template elements
      if (!this.isVisible(el)) return;

      elementCounter++;
      const relayId = `relay-el-${elementCounter}`;
      el.setAttribute('data-relay-id', relayId);

      const type = this.determineElementType(el);
      const label = this.computeAccessibleName(el);
      const placeholder = el.getAttribute('placeholder') || undefined;
      const isRequired = el.hasAttribute('required') || el.getAttribute('aria-required') === 'true' || label.includes('*');
      const isDisabled = (el as any).disabled || el.getAttribute('aria-disabled') === 'true';
      const isReadOnly = (el as any).readOnly || el.getAttribute('aria-readonly') === 'true';

      // Options for select or radio groups
      let options: SelectOption[] | undefined;
      if (el.tagName.toLowerCase() === 'select') {
        const selectEl = el as HTMLSelectElement;
        options = Array.from(selectEl.options).map(opt => ({
          value: opt.value,
          text: opt.text.trim(),
          selected: opt.selected
        }));
      }

      // Check current value
      let value: string | boolean | undefined;
      if (type === 'checkbox') {
        value = (el as HTMLInputElement).checked;
      } else if (type === 'radio') {
        value = (el as HTMLInputElement).checked;
      } else if ('value' in el) {
        value = (el as HTMLInputElement).value;
      }

      // Rect bounds for visual focus ring
      const rect = el.getBoundingClientRect();

      analyzed.push({
        id: relayId,
        originalId: el.id || undefined,
        name: el.getAttribute('name') || undefined,
        type,
        tagName: el.tagName.toLowerCase(),
        label: label || placeholder || el.getAttribute('name') || `Field ${elementCounter}`,
        placeholder,
        value,
        required: isRequired,
        disabled: isDisabled,
        readOnly: isReadOnly,
        options,
        groupName: el.getAttribute('name') || undefined,
        nearbyText: this.getSurroundingText(el),
        boundingRect: {
          top: rect.top + window.scrollY,
          left: rect.left + window.scrollX,
          width: rect.width,
          height: rect.height
        }
      });
    });

    return analyzed;
  }

  private static computeAccessibleName(el: HTMLElement): string {
    // 1. Explicit aria-label
    const ariaLabel = el.getAttribute('aria-label');
    if (ariaLabel && ariaLabel.trim()) return ariaLabel.trim();

    // 2. aria-labelledby
    const ariaLabelledBy = el.getAttribute('aria-labelledby');
    if (ariaLabelledBy) {
      const labelEl = document.getElementById(ariaLabelledBy);
      if (labelEl && labelEl.textContent) return labelEl.textContent.trim();
    }

    // 3. HTML label tag with for="id"
    if (el.id) {
      const labelTag = document.querySelector(`label[for="${el.id}"]`);
      if (labelTag && labelTag.textContent) return labelTag.textContent.trim();
    }

    // 4. Wrapping label element
    const parentLabel = el.closest('label');
    if (parentLabel && parentLabel.textContent) {
      return parentLabel.textContent.replace(el.textContent || '', '').trim();
    }

    // 5. Button or anchor text content
    if (['button', 'submit'].includes(el.getAttribute('type') || '') || el.tagName.toLowerCase() === 'button') {
      const btnText = (el.textContent || '').trim();
      if (btnText) return btnText;
    }

    // 6. Nearby preceding text / legend
    const prev = el.previousElementSibling;
    if (prev && ['label', 'span', 'p', 'strong'].includes(prev.tagName.toLowerCase())) {
      const prevText = (prev.textContent || '').trim();
      if (prevText && prevText.length < 50) return prevText;
    }

    return el.getAttribute('placeholder') || el.getAttribute('name') || '';
  }

  private static determineElementType(el: HTMLElement): ElementType {
    const tag = el.tagName.toLowerCase();
    if (tag === 'textarea') return 'textarea';
    if (tag === 'select') return 'select';
    if (tag === 'button') {
      return el.getAttribute('type') === 'submit' ? 'submit' : 'button';
    }

    if (tag === 'input') {
      const inputType = (el.getAttribute('type') || 'text').toLowerCase();
      if (['text', 'email', 'tel', 'number', 'date', 'checkbox', 'radio', 'submit', 'button'].includes(inputType)) {
        return inputType as ElementType;
      }
      return 'text';
    }

    const role = el.getAttribute('role');
    if (role === 'button') return 'button';
    if (role === 'checkbox') return 'checkbox';
    if (role === 'radio') return 'radio';

    return 'unknown';
  }

  private static isVisible(el: HTMLElement): boolean {
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  private static getSurroundingText(el: HTMLElement): string {
    const parent = el.parentElement;
    if (!parent) return '';
    return (parent.textContent || '').slice(0, 100).trim();
  }

  private static detectSecurityAlerts(elements: AnalyzedElement[]): SecurityAlert[] {
    const alerts: SecurityAlert[] = [];
    const htmlLower = document.body.innerHTML.toLowerCase();

    // Check for CAPTCHA
    if (
      document.querySelector('iframe[src*="recaptcha"], iframe[src*="hcaptcha"], iframe[src*="turnstile"], .g-recaptcha, .h-captcha') ||
      htmlLower.includes('g-recaptcha') ||
      htmlLower.includes('enter captcha')
    ) {
      alerts.push({
        type: 'captcha',
        detected: true,
        message: 'Security CAPTCHA detected. Relay will pause for you to complete it manually.'
      });
    }

    // Check for OTP fields
    for (const el of elements) {
      const label = el.label.toLowerCase();
      if (label.includes('otp') || label.includes('one time password') || label.includes('verification code')) {
        alerts.push({
          type: 'otp',
          detected: true,
          message: 'OTP verification field detected. Please enter your mobile OTP when received.',
          elementId: el.id
        });
      }
    }

    return alerts;
  }

  private static extractForms(elements: AnalyzedElement[]) {
    const formEls = document.querySelectorAll('form');
    if (formEls.length === 0) {
      return [{
        id: 'default-form',
        fields: elements,
        hasSubmitButton: elements.some(e => e.type === 'submit')
      }];
    }

    return Array.from(formEls).map((form, idx) => {
      const formFields = elements.filter(el => {
        const domEl = document.querySelector(`[data-relay-id="${el.id}"]`);
        return domEl ? form.contains(domEl) : false;
      });
      return {
        id: form.id || `form-${idx + 1}`,
        name: form.getAttribute('name') || undefined,
        action: form.getAttribute('action') || undefined,
        fields: formFields,
        hasSubmitButton: formFields.some(e => e.type === 'submit')
      };
    });
  }

  private static determinePurpose(title: string, headings: PageHeading[], elements: AnalyzedElement[]): string {
    const corpus = `${title} ${headings.map(h => h.text).join(' ')}`.toLowerCase();
    if (corpus.includes('income') || corpus.includes('caste') || corpus.includes('revenue')) {
      return 'Income / Revenue Certificate Portal';
    }
    if (corpus.includes('residence') || corpus.includes('domicile')) {
      return 'Domicile & Residence Application';
    }
    if (corpus.includes('health') || corpus.includes('ayushman') || corpus.includes('scheme')) {
      return 'Citizen Scheme Registration Portal';
    }
    return 'Digital Citizen Service Application';
  }
}
