export type UssdLang = 'en' | 'am' | 'om' | 'ti' | 'so';
export interface UssdNode {
  id: string;
  text: string;
  options?: { key: string; label: string; next: string }[];
  end?: boolean;
}
export type Menu = Record<string, UssdNode>;
export type UssdMenus = Record<UssdLang, Menu>;

export const SHORT_CODE = '*123#';
export const SCREEN_MS = 30_000;

export function todayText(now = new Date()): string {
  return new Intl.DateTimeFormat('en-ET-u-ca-ethiopic', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Addis_Ababa',
  }).format(now);
}

export function validContact(value: string): boolean {
  return /^[0-9]{9,13}$/.test(value);
}

export function lookupNode(menu: Menu, node: UssdNode, key: string): UssdNode | null {
  const target = node.options?.find((option) => option.key === key);
  return target ? menu[target.next] ?? null : null;
}

export function verifiedReferralText(text: string, verified: ReadonlySet<string>): string {
  return text.split('\n').filter((line) => {
    const numbers = [...line.matchAll(/\+?\d(?:[ ().-]*\d){2,14}/g)];
    return numbers.length > 0 && numbers.every(([number]) => verified.has(number.replace(/\D/g, '')));
  }).join('\n');
}

export function contactStep(menu: Menu, node: UssdNode, input: string, number: string) {
  const resolve = (id: string, contact = number) => {
    const next = menu[id];
    return next ? { node: next, contact } : null;
  };
  if (node.id === 'contact' || node.id === 'contact_bad') {
    if (input === '0') return resolve('health');
    return validContact(input) ? resolve('contact_saved', input) : resolve('contact_bad');
  }
  if (node.id === 'contact_has') {
    switch (input) {
      case '0': return resolve('health');
      case '1': return resolve('contact_sent');
      case '2': return resolve('contact');
      case '3': return resolve('contact_removed', '');
      default: return null;
    }
  }
  const next = lookupNode(menu, node, input);
  if (next?.id === 'contact' && number) return resolve('contact_has') ?? { node: next, contact: number };
  return next ? { node: next, contact: number } : null;
}

export function fillScreen(text: string, reference: string, contact: string, now = new Date()): string {
  return text.replace(/\{(code|today|contact)\}/g, (_, key: string) => {
    if (key === 'code') return reference;
    if (key === 'contact') return contact;
    return todayText(now);
  });
}
