/**
 * ALLY Shared Utilities
 * Brand: ALLY — The Web, Within Everyone's Reach.
 * Robust speech parsing, multi-turn error correction, field validation, and Kannada/English localization.
 */

import { UserProfile, AnalyzedElement, TaskStep } from '@relay/shared-types';

/**
 * Converts spoken English words to numbers (e.g. "nine eight seven" -> "987", "one lakh twenty thousand" -> "120000")
 */
export function parseSpokenNumber(text: string): string {
  if (!text) return '';
  let cleaned = text.toLowerCase().trim();

  // Word to digit mappings
  const wordMap: Record<string, string> = {
    zero: '0', one: '1', two: '2', three: '3', four: '4',
    five: '5', six: '6', seven: '7', eight: '8', nine: '9',
    ten: '10', eleven: '11', twelve: '12', thirteen: '13', fourteen: '14',
    fifteen: '15', sixteen: '16', seventeen: '17', eighteen: '18', nineteen: '19',
    twenty: '20', thirty: '30', forty: '40', fifty: '50', sixty: '60',
    seventy: '70', eighty: '80', ninety: '90'
  };

  // Check for Indian currency terms like "lakh" / "thousand"
  if (cleaned.includes('lakh') || cleaned.includes('thousand')) {
    let total = 0;
    const lakhMatch = cleaned.match(/(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s*lakh/);
    if (lakhMatch) {
      const val = parseInt(wordMap[lakhMatch[1]] || lakhMatch[1], 10) || 1;
      total += val * 100000;
    }
    const thousandMatch = cleaned.match(/(\d+|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|ten|one|two|three|four|five|six|seven|eight|nine)\s*thousand/);
    if (thousandMatch) {
      const val = parseInt(wordMap[thousandMatch[1]] || thousandMatch[1], 10) || 1;
      total += val * 1000;
    }
    if (total > 0) return String(total);
  }

  // Convert individual digit words
  const words = cleaned.split(/[\s\-]+/);
  let result = '';
  for (const w of words) {
    if (wordMap[w]) {
      result += wordMap[w];
    } else if (/^\d+$/.test(w)) {
      result += w;
    }
  }

  return result.length > 0 ? result : text;
}

/**
 * Validates 10-digit Indian Mobile Numbers
 */
export function isValidIndianPhone(phone: string): boolean {
  if (!phone) return false;
  const digits = parseSpokenNumber(phone).replace(/\D/g, '');
  const match = digits.match(/^(?:91)?([6-9]\d{9})$/);
  return match !== null;
}

/**
 * Normalizes Indian Phone to 10 digits
 */
export function normalizeIndianPhone(phone: string): string {
  const digits = parseSpokenNumber(phone).replace(/\D/g, '');
  const match = digits.match(/^(?:91)?([6-9]\d{9})$/);
  return match ? match[1] : digits;
}

/**
 * Validates 6-digit Indian PIN Code
 */
export function isValidIndianPinCode(pin: string): boolean {
  if (!pin) return false;
  const digits = parseSpokenNumber(pin).replace(/\D/g, '');
  return /^[1-9][0-9]{5}$/.test(digits);
}

/**
 * Standard Email Validation
 */
export function isValidEmail(email: string): boolean {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

/**
 * Parses spoken or written dates into HTML5 standard YYYY-MM-DD format.
 * Handles: ordinals, filler words, spoken-word years, Kannada transliterations,
 * numeric formats, and ambiguous digit sequences.
 */
export function normalizeDate(dateStr: string): string {
  if (!dateStr) return '';

  // ── Pre-clean: strip ordinals and noise words ─────────────────────────────
  let cleaned = dateStr.toLowerCase().trim()
    .replace(/,/g, ' ')
    .replace(/\bof\b/g, ' ')       // "20th of march" → "20 march"
    .replace(/\bthe\b/g, ' ')      // "march the 20th" → "march 20"
    .replace(/\bin\b/g, ' ')       // "born in march 2000"
    .replace(/\band\b/g, ' ')      // "two thousand and three" → "two thousand three"
    .replace(/(st|nd|rd|th)\b/g, '') // strip ordinals: "20th" → "20"
    .replace(/\s+/g, ' ')
    .trim();

  // ── Strategy 0: Already YYYY-MM-DD ───────────────────────────────────────
  if (/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) return cleaned;

  // ── Strategy 1: Spoken ordinal day words → digits ────────────────────────
  const ordinalWords: Array<[RegExp, string]> = [
    [/\bthirty[\s-]?first\b/g, '31'],  [/\bthirtieth\b/g, '30'],
    [/\btwenty[\s-]?ninth\b/g, '29'],  [/\btwenty[\s-]?eighth\b/g, '28'],
    [/\btwenty[\s-]?seventh\b/g, '27'],[/\btwenty[\s-]?sixth\b/g, '26'],
    [/\btwenty[\s-]?fifth\b/g, '25'],  [/\btwenty[\s-]?fourth\b/g, '24'],
    [/\btwenty[\s-]?third\b/g, '23'],  [/\btwenty[\s-]?second\b/g, '22'],
    [/\btwenty[\s-]?first\b/g, '21'],  [/\btwentieth\b/g, '20'],
    [/\bnineteenth\b/g, '19'],         [/\beighteenth\b/g, '18'],
    [/\bseventeenth\b/g, '17'],        [/\bsixteenth\b/g, '16'],
    [/\bfifteenth\b/g, '15'],          [/\bfourteenth\b/g, '14'],
    [/\bthirteenth\b/g, '13'],         [/\btwelfth\b/g, '12'],
    [/\beleventh\b/g, '11'],           [/\btenth\b/g, '10'],
    [/\bninth\b/g, '9'],               [/\beighth\b/g, '8'],
    [/\bseventh\b/g, '7'],             [/\bsixth\b/g, '6'],
    [/\bfifth\b/g, '5'],               [/\bfourth\b/g, '4'],
    [/\bthird\b/g, '3'],               [/\bsecond\b/g, '2'],
    [/\bfirst\b/g, '1'],
  ];
  for (const [pattern, num] of ordinalWords) {
    cleaned = cleaned.replace(pattern, num);
  }

  // ── Strategy 1.5: Pre-convert spoken day/month/year numbers to digits ──────
  // This turns "twenty" -> "20", "twelve" -> "12" to make sure digit extraction works.
  const numericWords: Array<[RegExp, string]> = [
    [/\btwenties\b/g, '20s'],
    [/\bthirty\b/g, '30'], [/\btwenty\b/g, '20'],
    [/\bnineteen\b/g, '19'], [/\beighteen\b/g, '18'], [/\bseventeen\b/g, '17'],
    [/\bsixteen\b/g, '16'], [/\bfifteenth\b/g, '15'], [/\bfourteen\b/g, '14'],
    [/\bthirteen\b/g, '13'], [/\btwelve\b/g, '12'], [/\beleven\b/g, '11'],
    [/\bten\b/g, '10'], [/\bnine\b/g, '9'], [/\beight\b/g, '8'],
    [/\bseven\b/g, '7'], [/\bsix\b/g, '6'], [/\bfive\b/g, '5'],
    [/\bfour\b/g, '4'], [/\bthree\b/g, '3'], [/\btwo\b/g, '2'],
    [/\bone\b/g, '1']
  ];
  for (const [pattern, num] of numericWords) {
    // Avoid replacing parts of words or years like "nineteen ninety"
    // Apply word boundary checks
    cleaned = cleaned.replace(pattern, num);
  }

  // ── Strategy 2: Spoken year words → 4-digit year ─────────────────────────
  // "2000" or other spoken years conversion helper
  cleaned = cleaned.replace(
    /2\s+thousand\s+(?:and\s+)?(\d+)?\b/g,
    (_m, rest) => {
      if (!rest) return '2000';
      return `20${rest.padStart(2, '0')}`;
    }
  );
  cleaned = cleaned.replace(/\b2\s+thousand\b/g, '2000');

  // "19 90" or "nineteen ninety" represented as digits
  cleaned = cleaned.replace(
    /\b19\s+(20|30|40|50|60|70|80|90)\s*(\d+)?\b/g,
    (_m, decade, unit) => {
      const u = unit ? unit : '0';
      return `19${decade[0]}${u}`;
    }
  );

  // ── Month dictionary ──────────────────────────────────────────────────────
  const months: Array<[RegExp, string]> = [
    [/\b(january|jan)\b/g,    '01'],
    [/\b(february|feb)\b/g,   '02'],
    [/\b(march|mar)\b/g,      '03'],
    [/\b(april|apr)\b/g,      '04'],
    [/\b(may)\b/g,            '05'],
    [/\b(june|jun)\b/g,       '06'],
    [/\b(july|jul)\b/g,       '07'],
    [/\b(august|aug)\b/g,     '08'],
    [/\b(september|sept?)\b/g,'09'],
    [/\b(october|oct)\b/g,    '10'],
    [/\b(november|nov)\b/g,   '11'],
    [/\b(december|dec)\b/g,   '12'],
    // Kannada spoken transliterations
    [/\b(januvari)\b/g,       '01'],
    [/\b(phebruvari|feb[a-z]*)\b/g, '02'],
    [/\b(maarchi?|maarch)\b/g,'03'],
    [/\b(epril)\b/g,          '04'],
    [/\b(julai)\b/g,          '07'],
    [/\b(agastu?)\b/g,        '08'],
    [/\b(navaembar|novaembar)\b/g, '11'],
    [/\b(disambar|disambara)\b/g, '12'],
  ];

  // ── Strategy 3: Numeric-only formats ─────────────────────────────────────
  // DD/MM/YYYY or DD-MM-YYYY (Indian convention)
  const numDMY = cleaned.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/);
  if (numDMY) {
    const [, a, b, yr] = numDMY;
    // If a > 12 → a is day; else assume DD/MM (Indian)
    const day = parseInt(a) > 12 ? a : a;
    const mon = parseInt(a) > 12 ? b : b;
    return `${yr}-${mon.padStart(2,'0')}-${day.padStart(2,'0')}`;
  }
  // YYYY/MM/DD
  const numYMD = cleaned.match(/^(\d{4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})$/);
  if (numYMD) {
    const [, yr, mon, day] = numYMD;
    return `${yr}-${mon.padStart(2,'0')}-${day.padStart(2,'0')}`;
  }

  // ── Strategy 4: Named month present ──────────────────────────────────────
  for (const [pattern, mNum] of months) {
    if (!pattern.test(cleaned)) continue;
    pattern.lastIndex = 0; // reset regex state

    const withoutMonth = cleaned.replace(pattern, ' ').replace(/\s+/g, ' ').trim();
    const digits = withoutMonth.match(/\d+/g) ?? [];

    if (digits.length >= 2) {
      const nums = digits.map(Number);
      // year = the number > 1000 (or 4 digits), day = the remaining small number
      const yearNum = nums.find(n => n > 999);
      const dayNum  = nums.find(n => n !== yearNum && n >= 1 && n <= 31);

      if (yearNum && dayNum) {
        return `${yearNum}-${mNum}-${String(dayNum).padStart(2,'0')}`;
      }
      // Only year found (no day spoken)
      if (yearNum && !dayNum) {
        return `${yearNum}-${mNum}-01`;
      }
    } else if (digits.length === 1) {
      const n = Number(digits[0]);
      if (n > 999) return `${n}-${mNum}-01`; // just year
      // just day — no year, can't build full date
    }
    // Month matched but couldn't extract numbers — fall through
  }

  // ── Strategy 5: JS Date parse (handles "March 20 2000" etc.) ─────────────
  const jsDate = new Date(dateStr); // use original string, not cleaned
  if (!isNaN(jsDate.getTime()) && jsDate.getFullYear() > 1900) {
    const y = jsDate.getFullYear();
    const m = String(jsDate.getMonth() + 1).padStart(2, '0');
    const d = String(jsDate.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  // ── Strategy 6: Three standalone digit groups ─────────────────────────────
  const allNums = cleaned.match(/\d+/g)?.map(Number) ?? [];
  if (allNums.length === 3) {
    const year  = allNums.find(n => n > 999);
    const rest  = allNums.filter(n => n !== year);
    if (year && rest.length === 2) {
      // Indian convention: first of the pair is day, second is month
      // But if rest[0] > 12 it must be the day
      const [a, b] = rest;
      const day   = a > 12 ? a : a;
      const month = a > 12 ? b : b;
      if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
        return `${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
      }
    }
  }

  return cleaned; // best-effort: don't wipe what we have
}

/**
 * Validates conversational input for a specific task step
 */
export function validateFieldInput(value: string, step: TaskStep): { valid: boolean; formattedValue: any; errorMsg?: string; errorMsgKn?: string } {
  const labelLower = (step.elementLabel || '').toLowerCase();
  const raw = value.trim();

  // 1. Phone number validation
  if (labelLower.includes('phone') || labelLower.includes('mobile') || labelLower.includes('contact')) {
    const normalized = normalizeIndianPhone(raw);
    if (!isValidIndianPhone(normalized)) {
      return {
        valid: false,
        formattedValue: normalized,
        errorMsg: 'The phone number appears invalid. Please say your 10-digit mobile number.',
        errorMsgKn: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಸರಿಯಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ನಿಮ್ಮ 10 ಅಂಕಿಗಳ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ತಿಳಿಸಿ.'
      };
    }
    return { valid: true, formattedValue: normalized };
  }

  // 2. Date of birth validation
  if (labelLower.includes('birth') || labelLower.includes('dob') || (step.action === 'fill_text' && labelLower.includes('date'))) {
    const dateFormatted = normalizeDate(raw);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateFormatted)) {
      return {
        valid: false,
        formattedValue: raw,
        errorMsg: 'Could not format date. Please say day, month, and year (for example: 12th March 2000).',
        errorMsgKn: 'ದಿನಾಂಕ ಸರಿಯಾಗಿ ಅರ್ಥವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ದಿನ, ತಿಂಗಳು ಮತ್ತು ವರ್ಷವನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಹೇಳಿ.'
      };
    }
    return { valid: true, formattedValue: dateFormatted };
  }

  // 3. PIN code validation
  if (labelLower.includes('pin') || labelLower.includes('postal')) {
    const pin = parseSpokenNumber(raw).replace(/\D/g, '');
    if (!isValidIndianPinCode(pin)) {
      return {
        valid: false,
        formattedValue: pin,
        errorMsg: 'PIN code must be a 6-digit number. Please say your 6-digit PIN code.',
        errorMsgKn: 'ಪಿನ್ ಕೋಡ್ 6 ಅಂಕಿಗಳಾಗಿರಬೇಕು. ದಯವಿಟ್ಟು 6 ಅಂಕಿಗಳ ಪಿನ್ ಕೋಡ್ ತಿಳಿಸಿ.'
      };
    }
    return { valid: true, formattedValue: pin };
  }

  // 4. Annual Income / Currency validation
  if (labelLower.includes('income') || labelLower.includes('salary')) {
    const inc = parseSpokenNumber(raw).replace(/\D/g, '');
    if (!inc || parseInt(inc, 10) <= 0) {
      return {
        valid: false,
        formattedValue: inc,
        errorMsg: 'Please state your annual family income in rupees (for example: 120000 or 1 lakh).',
        errorMsgKn: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯವನ್ನು ರೂಪಾಯಿಗಳಲ್ಲಿ ತಿಳಿಸಿ.'
      };
    }
    return { valid: true, formattedValue: inc };
  }

  // 5. General text validation
  return { valid: true, formattedValue: raw };
}

/**
 * Intelligent Navigation, Mistake Detection, and "Go Back" Intent Matcher
 */
export function matchNavigationCommand(
  utterance: string,
  steps: TaskStep[],
  currentIndex: number = 0
): {
  isNavigation: boolean;
  targetStepIndex?: number;
  isRetryCurrent?: boolean;
  message?: string;
  messageKn?: string;
} {
  const lower = utterance.toLowerCase().trim();

  // Check for error / mistake keywords on current field
  const isMistakeOnCurrent =
    lower === 'wrong' ||
    lower === 'wrong input' ||
    lower === 'that is wrong' ||
    lower === 'mistake' ||
    lower === 'incorrect' ||
    lower === 'redo' ||
    lower === 'clear' ||
    lower === 'try again' ||
    lower === 'ತಪ್ಪು' ||
    lower === 'ತಪ್ಪಾಗಿದೆ' ||
    lower.includes('wrong input') ||
    lower.includes('that is incorrect') ||
    lower.includes('clear and retry');

  if (isMistakeOnCurrent) {
    const currentStep = steps[currentIndex];
    const label = currentStep?.elementLabel || 'current field';
    return {
      isNavigation: true,
      isRetryCurrent: true,
      targetStepIndex: currentIndex,
      message: `Cleared ${label}. Please provide your ${label} again.`,
      messageKn: `${label} ಅನ್ನು ತೆರವುಗೊಳಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ತಿಳಿಸಿ.`
    };
  }

  // Check for navigation keywords
  const isBack =
    lower.includes('go back') ||
    lower.includes('previous') ||
    lower.includes('change') ||
    lower.includes('edit') ||
    lower.includes('correct') ||
    lower.includes('undo') ||
    lower.includes('re-enter') ||
    lower.includes('hinde') ||
    lower.includes('hinde hogu') ||
    lower.includes('ಹಿಂತಿರುಗಿ') ||
    lower.includes('ಹಿಂದೆ') ||
    lower.includes('ಬದಲಿಸಿ');

  const isJump =
    lower.includes('go to') ||
    lower.includes('jump to') ||
    lower.includes('take me to') ||
    lower.includes('switch to');

  if (!isBack && !isJump) {
    return { isNavigation: false };
  }

  // 1. Check if a specific step field is referenced by name
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    const label = (s.elementLabel || '').toLowerCase();

    if (
      (lower.includes('name') && label.includes('name') && !lower.includes('father') && !lower.includes('mother')) ||
      ((lower.includes('birth') || lower.includes('dob') || lower.includes('date')) && (label.includes('birth') || label.includes('dob') || (s.action === 'fill_text' && label.includes('date')))) ||
      ((lower.includes('phone') || lower.includes('mobile') || lower.includes('contact')) && (label.includes('phone') || label.includes('mobile'))) ||
      ((lower.includes('district') || lower.includes('jilla')) && label.includes('district')) ||
      (lower.includes('state') && label.includes('state')) ||
      ((lower.includes('pin') || lower.includes('pincode') || lower.includes('postal')) && label.includes('pin')) ||
      ((lower.includes('income') || lower.includes('salary')) && label.includes('income')) ||
      ((lower.includes('address') || lower.includes('street')) && label.includes('address')) ||
      (lower.includes('gender') && label.includes('gender'))
    ) {
      return {
        isNavigation: true,
        targetStepIndex: i,
        message: `Going back to ${s.elementLabel}.`,
        messageKn: `${s.elementLabel} ಗೆ ಹಿಂತಿರುಗಲಾಗುತ್ತಿದೆ.`
      };
    }
  }

  // 2. Generic "Go back" or "Previous" -> Jump 1 step back
  if (lower.includes('previous') || lower.includes('go back') || lower.includes('undo') || lower.includes('hinde') || lower.includes('ಹಿಂದೆ')) {
    const prevIdx = Math.max(0, currentIndex - 1);
    const prevStep = steps[prevIdx];
    const label = prevStep?.elementLabel || 'previous field';
    return {
      isNavigation: true,
      targetStepIndex: prevIdx,
      message: `Going back to ${label}.`,
      messageKn: `${label} ಗೆ ಹಿಂತಿರುಗಲಾಗುತ್ತಿದೆ.`
    };
  }

  return { isNavigation: false };
}

/**
 * Masks sensitive PII for logs
 */
export function maskSensitiveData(text: string): string {
  if (!text) return '';
  let masked = text.replace(/\b([6-9]\d{2})\d{4}(\d{3})\b/g, '$1****$2');
  masked = masked.replace(/\b([a-zA-Z0-9_.+-])[a-zA-Z0-9_.+-]*@([a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+)\b/g, '$1***@$2');
  masked = masked.replace(/\b\d{4}[ -]?\d{4}[ -]?(\d{4})\b/g, '**** **** $1');
  return masked;
}

/**
 * Matches a detected form element against a user profile field safely
 */
export function matchProfileField(element: AnalyzedElement, profile?: UserProfile | null): { matched: boolean; fieldName?: string; value?: string | boolean } {
  if (!profile) return { matched: false };

  const label = (element.label || '').toLowerCase();
  const name = (element.name || '').toLowerCase();
  const placeholder = (element.placeholder || '').toLowerCase();
  const combined = `${label} ${name} ${placeholder}`;

  if (
    combined.includes('full name') ||
    combined.includes('applicant name') ||
    combined.includes('candidate name') ||
    (combined.includes('name') && !combined.includes('father') && !combined.includes('mother') && !combined.includes('district'))
  ) {
    if (profile.fullName) return { matched: true, fieldName: 'fullName', value: profile.fullName };
  }

  if (combined.includes('date of birth') || combined.includes('dob') || combined.includes('birth date') || element.type === 'date') {
    if (profile.dob) return { matched: true, fieldName: 'dob', value: normalizeDate(profile.dob) };
  }

  if (combined.includes('mobile') || combined.includes('phone') || combined.includes('contact number') || element.type === 'tel') {
    if (profile.phoneNumber) return { matched: true, fieldName: 'phoneNumber', value: normalizeIndianPhone(profile.phoneNumber) };
  }

  if (combined.includes('email') || combined.includes('e-mail') || element.type === 'email') {
    if (profile.email) return { matched: true, fieldName: 'email', value: profile.email };
  }

  if (combined.includes('state') || combined.includes('province') || combined.includes('rajya')) {
    if (profile.state) return { matched: true, fieldName: 'state', value: profile.state };
  }

  if (combined.includes('district') || combined.includes('jilla') || combined.includes('zilla')) {
    if (profile.district) return { matched: true, fieldName: 'district', value: profile.district };
  }

  if (combined.includes('pincode') || combined.includes('pin code') || combined.includes('postal code') || combined.includes('zip')) {
    if (profile.pinCode) return { matched: true, fieldName: 'pinCode', value: profile.pinCode };
  }

  if (combined.includes('city') || combined.includes('town') || combined.includes('village')) {
    if (profile.city) return { matched: true, fieldName: 'city', value: profile.city };
  }

  if (combined.includes('address') || combined.includes('street') || combined.includes('residential')) {
    if (profile.address) return { matched: true, fieldName: 'address', value: profile.address };
  }

  if (combined.includes('gender') || combined.includes('sex')) {
    if (profile.gender) return { matched: true, fieldName: 'gender', value: profile.gender };
  }

  return { matched: false };
}

/**
 * ALLY Localization Dictionary
 */
export const I18N = {
  'en-IN': {
    appName: 'ALLY',
    tagline: "The Web, Within Everyone's Reach.",
    welcome: 'ALLY is active and ready to assist you.',
    analyzing: 'Analyzing webpage structure...',
    analysis_complete: 'Webpage analysis complete.',
    found_fields: (count: number) => `I found ${count} interactive form fields.`,
    required_fields: (count: number) => `${count} fields are required.`,
    start_filling: 'Let us complete this form together. I will guide you step by step.',
    field_filled: (name: string) => `${name} entered.`,
    ask_input: (name: string) => `Please provide your ${name}.`,
    review_summary: 'I have filled all available fields. Please review the details before submission.',
    confirm_submission: 'Would you like me to submit this form now? Please confirm.',
    submission_cancelled: 'Form submission cancelled upon your request.',
    submitting: 'Submitting form on your behalf...',
    success: 'Form submitted successfully.',
    captcha_detected: 'Security verification or CAPTCHA detected. ALLY cannot bypass this. Please complete the verification manually.',
    otp_detected: 'OTP verification required. Please enter the OTP sent to your device.',
    error_invalid_phone: 'The phone number appears invalid. Please provide a 10-digit Indian mobile number.',
    error_invalid_pincode: 'Please provide a valid 6-digit PIN code.',
    high_contrast_on: 'High contrast mode enabled.',
    high_contrast_off: 'High contrast mode disabled.',
    reading_page: 'Reading page content.',
    reading_headings: 'Reading page headings.',
    simplify_header: 'Simplified Explanation',
    voice_listening: 'Listening... speak clearly.',
    voice_stopped: 'Voice recognition paused.',
    help_prompt: 'You can say: Fill this form, Go back to Date of Birth, Wrong input, Read page, Explain this, or Switch to Kannada.'
  },
  'kn-IN': {
    appName: 'ಅಲೈ (ALLY)',
    tagline: 'ಎಲ್ಲರ ಕೈಗೆಟುಕುವ ಅಂತರ್ಜಾಲ.',
    welcome: 'ಅಲೈ (ALLY) ಸಕ್ರಿಯವಾಗಿದೆ ಮತ್ತು ನಿಮಗೆ ಸಹಾಯ ಮಾಡಲು ಸಿದ್ಧವಾಗಿದೆ.',
    analyzing: 'ವೆಬ್‌ಪುಟದ ರಚನೆಯನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...',
    analysis_complete: 'ವೆಬ್‌ಪುಟದ ವಿಶ್ಲೇಷಣೆ ಪೂರ್ಣಗೊಂಡಿದೆ.',
    found_fields: (count: number) => `ನಾನು ${count} ನಮೂನೆ ಕ್ಷೇತ್ರಗಳನ್ನು ಕಂಡುಕೊಂಡಿದ್ದೇನೆ.`,
    required_fields: (count: number) => `${count} ಕಡ್ಡಾಯ ಕ್ಷೇತ್ರಗಳಿವೆ.`,
    start_filling: 'ಬನ್ನಿ, ನಾವು ಒಟ್ಟಾಗಿ ಈ ಫಾರ್ಮ್ ಅನ್ನು ಭರ್ತಿ ಮಾಡೋಣ. ನಾನು ನಿಮಗೆ ಹಂತ-ಹಂತವಾಗಿ ಮಾರ್ಗದರ್ಶನ ನೀಡುತ್ತೇನೆ.',
    field_filled: (name: string) => `${name} ಭರ್ತಿ ಮಾಡಲಾಗಿದೆ.`,
    ask_input: (name: string) => `ದಯವಿಟ್ಟು ನಿಮ್ಮ ${name} ಅನ್ನು ತಿಳಿಸಿ.`,
    review_summary: 'ನಾನು ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿದ್ದೇನೆ. ದಯವಿಟ್ಟು ಸಲ್ಲಿಸುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ.',
    confirm_submission: 'ನಾನು ಈ ಫಾರ್ಮ್ ಅನ್ನು ಈಗ ಸಲ್ಲಿಸಬೇಕೇ? ದಯವಿಟ್ಟು ದೃಢೀಕರಿಸಿ.',
    submission_cancelled: 'ನಿಮ್ಮ ಕೋರಿಕೆಯ ಮೇರೆಗೆ ಫಾರ್ಮ್ ಸಲ್ಲಿಕೆಯನ್ನು ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ.',
    submitting: 'ನಿಮ್ಮ ಪರವಾಗಿ ಫಾರ್ಮ್ ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...',
    success: 'ಫಾರ್ಮ್ ಯಶಸ್ವಿಯಾಗಿ ಸಲ್ಲಿಸಲಾಗಿದೆ.',
    captcha_detected: 'ಕ್ಯಾಪ್ಚಾ ಅಥವಾ ಭದ್ರತಾ ಪರಿಶೀಲನೆ ಕಂಡುಬಂದಿದೆ. ದಯವಿಟ್ಟು ಅದನ್ನು ನೀವೇ ಪೂರ್ಣಗೊಳಿಸಿ.',
    otp_detected: 'ಒಟಿಪಿ ಪರಿಶೀಲನೆ ಅಗತ್ಯವಿದೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಮೊಬೈಲ್‌ಗೆ ಬಂದ ಒಟಿಪಿ ನಮೂದಿಸಿ.',
    error_invalid_phone: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಸರಿಯಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು 10 ಅಂಕಿಗಳ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನೀಡಿ.',
    error_invalid_pincode: 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ 6 ಅಂಕಿಗಳ ಪಿನ್ ಕೋಡ್ ನೀಡಿ.',
    high_contrast_on: 'ಹೈ ಕಾಂಟ್ರಾಸ್ಟ್ ಮೋಡ್ ಸಕ್ರಿಯಗೊಳಿಸಲಾಗಿದೆ.',
    high_contrast_off: 'ಹೈ ಕಾಂಟ್ರಾಸ್ಟ್ ಮೋಡ್ ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಲಾಗಿದೆ.',
    reading_page: 'ಪುಟದ ವಿವರಗಳನ್ನು ಓದಲಾಗುತ್ತಿದೆ.',
    reading_headings: 'ಮುಖ್ಯಾಂಶಗಳನ್ನು ಓದಲಾಗುತ್ತಿದೆ.',
    simplify_header: 'ಸರಳ ವಿವರಣೆ',
    voice_listening: 'ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದ್ದೇನೆ... ಮಾತನಾಡಿ.',
    voice_stopped: 'ಧ್ವನಿ ಗ್ರಹಿಕೆ ನಿಲ್ಲಿಸಲಾಗಿದೆ.',
    help_prompt: 'ನೀವು ಹೇಳಬಹುದು: ಫಾರ್ಮ್ ಭರ್ತಿ ಮಾಡಿ, ಜನ್ಮ ದಿನಾಂಕಕ್ಕೆ ಹಿಂತಿರುಗಿ, ತಪ್ಪಾಗಿದೆ, ಪುಟ ಓದಿ, ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ಗೆ ಬದಲಿಸಿ.'
  }
};

export * from './formInjector';

