/**
 * ALLY DOM Analyzer
 * Brand: ALLY — The Web, Within Everyone's Reach.
 * Parses accessible DOM structure, groups radio buttons by name,
 * extracts all options from select dropdowns, and identifies security barriers.
 */

import { AnalyzedElement, PageAnalysisResult, PageHeading, SecurityAlert, ElementType, SelectOption } from '@relay/shared-types';

let elementCounter = 0;

export class DOMAnalyzer {
  /**
   * Analyzes the active webpage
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

    // Build summary
    const purpose = this.determinePurpose(pageTitle, headings, interactiveElements);
    const summary = `Found ${interactiveElements.length} form fields (${requiredCount} required) on "${pageTitle}".`;
    const simplifiedSummary = `This is an accessible online form page where you can submit your details.`;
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
    const processedRadioGroups = new Set<string>();

    const selector = 'input, select, textarea, button, [role="button"], [role="checkbox"], [role="radio"]';
    const rawElements = document.querySelectorAll<HTMLElement>(selector);

    rawElements.forEach((el) => {
      if (!this.isVisible(el)) return;

      const type = this.determineElementType(el);
      const name = el.getAttribute('name') || '';

      // GROUP RADIO BUTTONS BY NAME: Ask only ONCE per radio group!
      if (type === 'radio' && name) {
        if (processedRadioGroups.has(name)) {
          // Tag this radio button with relay-id but do not create a separate task step
          elementCounter++;
          const relayId = `relay-el-${elementCounter}`;
          el.setAttribute('data-relay-id', relayId);
          return;
        }

        processedRadioGroups.add(name);

        // Find all radio options in this group
        const groupRadios = Array.from(document.querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${name}"], [role="radio"][name="${name}"]`));
        const options: SelectOption[] = groupRadios.map((r, rIdx) => {
          elementCounter++;
          const rRelayId = `relay-el-${elementCounter}`;
          r.setAttribute('data-relay-id', rRelayId);

          const rLabel = this.computeAccessibleName(r) || r.value || `Option ${rIdx + 1}`;
          return {
            value: r.value || rLabel,
            text: rLabel,
            selected: r.checked
          };
        });

        // Compute group label from fieldset legend or nearby label
        const fieldset = el.closest('fieldset');
        const legend = fieldset ? fieldset.querySelector('legend')?.textContent?.trim() : '';
        const groupLabel = legend || name.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

        elementCounter++;
        const groupRelayId = `relay-el-${elementCounter}`;
        el.setAttribute('data-relay-id', groupRelayId);

        const rect = el.getBoundingClientRect();
        analyzed.push({
          id: groupRelayId,
          originalId: el.id || undefined,
          name,
          type: 'radio',
          tagName: 'input',
          label: groupLabel,
          value: groupRadios.find(r => r.checked)?.value || undefined,
          currentValue: groupRadios.find(r => r.checked)?.value ?? null,
          isEmpty: !groupRadios.some(r => r.checked),
          required: groupRadios.some(r => r.required),
          disabled: groupRadios.every(r => r.disabled),
          readOnly: false,
          options,
          groupName: name,
          nearbyText: this.getSurroundingText(el),
          boundingRect: {
            top: rect.top + window.scrollY,
            left: rect.left + window.scrollX,
            width: rect.width,
            height: rect.height
          }
        });
        return;
      }

      elementCounter++;
      const relayId = `relay-el-${elementCounter}`;
      el.setAttribute('data-relay-id', relayId);

      const label = this.computeAccessibleName(el);
      const placeholder = el.getAttribute('placeholder') || undefined;
      const isRequired = el.hasAttribute('required') || el.getAttribute('aria-required') === 'true' || label.includes('*');
      const isDisabled = (el as any).disabled || el.getAttribute('aria-disabled') === 'true';
      const isReadOnly = (el as any).readOnly || el.getAttribute('aria-readonly') === 'true';

      // EXTRACT ALL DROPDOWN OPTIONS
      let options: SelectOption[] | undefined;
      if (el.tagName.toLowerCase() === 'select') {
        const selectEl = el as HTMLSelectElement;
        options = Array.from(selectEl.options)
          .filter(opt => opt.value !== '' || opt.text.trim() !== '')
          .map(opt => ({
            value: opt.value,
            text: opt.text.trim(),
            selected: opt.selected
          }));
      }

      let value: string | boolean | undefined;
      let currentValue: string | boolean | null = null;
      let isEmpty = true;

      if (type === 'checkbox') {
        value = (el as HTMLInputElement).checked;
        currentValue = (el as HTMLInputElement).checked;
        isEmpty = !(el as HTMLInputElement).checked;
      } else if (type === 'select') {
        const selEl = el as HTMLSelectElement;
        value = selEl.value;
        currentValue = selEl.value || null;
        isEmpty = !selEl.value || selEl.selectedIndex <= 0;
      } else if ('value' in el) {
        const rawVal = (el as HTMLInputElement).value;
        value = rawVal;
        currentValue = rawVal || null;
        isEmpty = rawVal.trim().length === 0;
      }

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
        currentValue,
        isEmpty,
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
    const ariaLabel = el.getAttribute('aria-label');
    if (ariaLabel && ariaLabel.trim()) return ariaLabel.trim();

    const ariaLabelledBy = el.getAttribute('aria-labelledby');
    if (ariaLabelledBy) {
      const labelEl = document.getElementById(ariaLabelledBy);
      if (labelEl && labelEl.textContent) return labelEl.textContent.trim();
    }

    if (el.id) {
      const labelTag = document.querySelector(`label[for="${el.id}"]`);
      if (labelTag && labelTag.textContent) return labelTag.textContent.trim();
    }

    const parentLabel = el.closest('label');
    if (parentLabel && parentLabel.textContent) {
      return parentLabel.textContent.replace(el.textContent || '', '').trim();
    }

    if (['button', 'submit'].includes(el.getAttribute('type') || '') || el.tagName.toLowerCase() === 'button') {
      const btnText = (el.textContent || '').trim();
      if (btnText) return btnText;
    }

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

    if (
      document.querySelector('iframe[src*="recaptcha"], iframe[src*="hcaptcha"], iframe[src*="turnstile"], .g-recaptcha, .h-captcha') ||
      htmlLower.includes('g-recaptcha') ||
      htmlLower.includes('enter captcha')
    ) {
      alerts.push({
        type: 'captcha',
        detected: true,
        message: 'Security CAPTCHA detected. ALLY will pause for you to complete it manually.'
      });
    }

    for (const el of elements) {
      const label = el.label.toLowerCase();
      if (label.includes('otp') || label.includes('one time password') || label.includes('verification code')) {
        alerts.push({
          type: 'otp',
          detected: true,
          message: 'OTP verification required. Please enter your mobile OTP when received.',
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
