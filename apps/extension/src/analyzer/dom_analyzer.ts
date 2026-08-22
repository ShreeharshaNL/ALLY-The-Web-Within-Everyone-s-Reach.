/**
 * ALLY Universal DOM Analyzer
 * Brand: ALLY — The Web, Within Everyone's Reach.
 *
 * Universal DOM parser supporting:
 * 1. Standard HTML5 forms & e-Governance portals.
 * 2. Google Forms (Material Design dynamic components, [role="listitem"], .M7eMe, custom radios/checkboxes).
 * 3. Modern React/Vue/Angular dynamic single-page applications.
 * 4. Anti-bypass security barrier detection (CAPTCHA, OTP).
 */

import { AnalyzedElement, PageAnalysisResult, PageHeading, SecurityAlert, ElementType, SelectOption } from '@relay/shared-types';

let elementCounter = 0;

export class DOMAnalyzer {
  /**
   * Analyzes active webpage DOM structure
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

    const purpose = this.determinePurpose(pageTitle, headings, interactiveElements);
    const summary = `Found ${interactiveElements.length} form fields (${requiredCount} required) on "${pageTitle}".`;
    const simplifiedSummary = `This is an accessible online form where you can submit your details.`;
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
    const elements = document.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"]');

    elements.forEach((el) => {
      const text = (el.textContent || '').trim();
      if (text) {
        const level = el.tagName.startsWith('H') ? parseInt(el.tagName.substring(1), 10) || 2 : 2;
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

    // 1. Google Forms Item Containers (e.g. docs.google.com/forms)
    const isGoogleForm = window.location.hostname.includes('docs.google.com') && window.location.pathname.includes('/forms');
    if (isGoogleForm) {
      const gItems = document.querySelectorAll('[role="listitem"], .freebirdFormviewerViewNumberedItemContainer, .geS5n');
      if (gItems.length > 0) {
        gItems.forEach((container) => {
          const itemEl = container as HTMLElement;
          if (!this.isVisible(itemEl)) return;

          // Question Title
          const titleEl = itemEl.querySelector('.M7eMe, [role="heading"], .freebirdFormviewerViewItemsItemItemTitle');
          const questionLabel = titleEl?.textContent?.trim() || 'Form Question';
          const isReq = itemEl.textContent?.includes('*') || itemEl.querySelector('.vnumgf') !== null;

          // Check if text input
          const textInput = itemEl.querySelector<HTMLInputElement | HTMLTextAreaElement>('input[type="text"], input[type="email"], input[type="date"], textarea, .whsOnd');
          if (textInput) {
            elementCounter++;
            const relayId = `relay-el-${elementCounter}`;
            textInput.setAttribute('data-relay-id', relayId);
            const rect = textInput.getBoundingClientRect();
            analyzed.push({
              id: relayId,
              originalId: textInput.id || undefined,
              name: textInput.getAttribute('name') || undefined,
              type: textInput.tagName.toLowerCase() === 'textarea' ? 'textarea' : 'text',
              tagName: textInput.tagName.toLowerCase(),
              label: questionLabel,
              value: textInput.value || undefined,
              required: isReq,
              disabled: false,
              readOnly: false,
              nearbyText: questionLabel,
              boundingRect: {
                top: rect.top + window.scrollY,
                left: rect.left + window.scrollX,
                width: rect.width,
                height: rect.height
              }
            });
            return;
          }

          // Check if Google Forms Radio Group
          const radioGroup = itemEl.querySelectorAll('[role="radio"]');
          if (radioGroup.length > 0) {
            elementCounter++;
            const relayId = `relay-el-${elementCounter}`;
            itemEl.setAttribute('data-relay-id', relayId);

            const options: SelectOption[] = Array.from(radioGroup).map((r, rIdx) => {
              elementCounter++;
              const rId = `relay-el-${elementCounter}`;
              r.setAttribute('data-relay-id', rId);
              const rLabel = r.getAttribute('aria-label') || r.getAttribute('data-value') || r.parentElement?.textContent?.trim() || `Option ${rIdx + 1}`;
              return {
                value: r.getAttribute('data-value') || rLabel,
                text: rLabel,
                selected: r.getAttribute('aria-checked') === 'true'
              };
            });

            const rect = itemEl.getBoundingClientRect();
            analyzed.push({
              id: relayId,
              originalId: itemEl.id || undefined,
              name: questionLabel,
              type: 'radio',
              tagName: 'div',
              label: questionLabel,
              options,
              required: isReq,
              disabled: false,
              readOnly: false,
              boundingRect: {
                top: rect.top + window.scrollY,
                left: rect.left + window.scrollX,
                width: rect.width,
                height: rect.height
              }
            });
            return;
          }
        });

        // Add Submit Button if on Google Form
        const gSubmitBtn = document.querySelector<HTMLElement>('[role="button"][jsname], .uArJbe');
        if (gSubmitBtn && this.isVisible(gSubmitBtn)) {
          elementCounter++;
          const submitRelayId = `relay-el-${elementCounter}`;
          gSubmitBtn.setAttribute('data-relay-id', submitRelayId);
          analyzed.push({
            id: submitRelayId,
            type: 'submit',
            tagName: 'div',
            label: gSubmitBtn.textContent?.trim() || 'Submit',
            required: false,
            disabled: false,
            readOnly: false,
            boundingRect: { top: 0, left: 0, width: 100, height: 40 }
          });
        }

        if (analyzed.length > 0) return analyzed;
      }
    }

    // 2. Standard Web & e-District Portals
    const selector = 'input, select, textarea, button, [role="button"], [role="checkbox"], [role="radio"], [role="combobox"]';
    const rawElements = document.querySelectorAll<HTMLElement>(selector);

    rawElements.forEach((el) => {
      if (!this.isVisible(el)) return;

      const type = this.determineElementType(el);
      const name = el.getAttribute('name') || '';

      // Group radio buttons by name
      if (type === 'radio' && name) {
        if (processedRadioGroups.has(name)) {
          elementCounter++;
          el.setAttribute('data-relay-id', `relay-el-${elementCounter}`);
          return;
        }

        processedRadioGroups.add(name);

        const groupRadios = Array.from(document.querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${name}"], [role="radio"][name="${name}"]`));
        const options: SelectOption[] = groupRadios.map((r, rIdx) => {
          elementCounter++;
          const rRelayId = `relay-el-${elementCounter}`;
          r.setAttribute('data-relay-id', rRelayId);

          const rLabel = this.computeAccessibleName(r) || r.value || `Option ${rIdx + 1}`;
          return {
            value: r.value || rLabel,
            text: rLabel,
            selected: r.checked || r.getAttribute('aria-checked') === 'true'
          };
        });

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
        value = (el as HTMLInputElement).checked || el.getAttribute('aria-checked') === 'true';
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
    if (corpus.includes('google forms') || window.location.hostname.includes('docs.google.com')) {
      return 'Online Survey / Application Form';
    }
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

  /**
   * Scans all visible, non-hidden input, select, and textarea elements.
   * Extracts: id, name, type, label, currentValue, and isFilled.
   */
  public static getLiveFormSchema(): Array<{
    id: string;
    name?: string;
    type: string;
    label: string;
    currentValue: any;
    isFilled: boolean;
  }> {
    const inputs = document.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
      'input:not([type="hidden"]), select, textarea'
    );
    const schema: Array<{
      id: string;
      name?: string;
      type: string;
      label: string;
      currentValue: any;
      isFilled: boolean;
    }> = [];

    inputs.forEach((el) => {
      // Visibility checks
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
        return;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        return;
      }

      // Ensure dynamic/stable ID mapping
      let id = el.getAttribute('data-relay-id') || el.id;
      if (!id) {
        id = `relay-el-${Math.random().toString(36).substr(2, 9)}`;
        el.setAttribute('data-relay-id', id);
      }

      const name = el.getAttribute('name') || undefined;
      const tagName = el.tagName.toLowerCase();
      let type = el.getAttribute('type') || 'text';
      if (tagName === 'textarea') type = 'textarea';
      if (tagName === 'select') type = 'select';

      // Resolve accessible label
      let label = '';
      if (el.id) {
        const labelTag = document.querySelector(`label[for="${el.id}"]`);
        if (labelTag) label = labelTag.textContent?.trim() || '';
      }
      if (!label) {
        const parentLabel = el.closest('label');
        if (parentLabel) label = parentLabel.textContent?.trim() || '';
      }
      if (!label) {
        label = el.getAttribute('placeholder') || el.getAttribute('aria-label') || name || id;
      }

      // Check current value & filled status
      let currentValue: any = '';
      let isFilled = false;

      if (type === 'checkbox') {
        currentValue = (el as HTMLInputElement).checked;
        isFilled = currentValue === true;
      } else if (type === 'radio') {
        currentValue = (el as HTMLInputElement).checked ? el.value : '';
        isFilled = (el as HTMLInputElement).checked;
      } else {
        currentValue = el.value || '';
        isFilled = currentValue.trim().length > 0;
      }

      schema.push({
        id,
        name,
        type,
        label,
        currentValue,
        isFilled
      });
    });

    return schema;
  }

  /**
   * Attaches a MutationObserver and input event listeners to capture user typing in real-time,
   * syncing state changes back to the backend.
   */
  public static observeDOMChanges(callback: (schema: any[]) => void): () => void {
    const handleEvent = () => {
      callback(DOMAnalyzer.getLiveFormSchema());
    };

    // Capture manual typing and selection changes
    document.addEventListener('input', handleEvent, true);
    document.addEventListener('change', handleEvent, true);

    const observer = new MutationObserver(() => {
      handleEvent();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['value', 'checked', 'selected', 'disabled']
    });

    return () => {
      document.removeEventListener('input', handleEvent, true);
      document.removeEventListener('change', handleEvent, true);
      observer.disconnect();
    };
  }
}

