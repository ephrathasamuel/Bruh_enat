// PIN shape rules: PIN A exactly 4 digits; PIN B and the Quiet PIN 4 or more (up to 12).
export const validPin = (slot: 'A' | 'B', pin: string): boolean =>
  /^\d+$/.test(pin) && (slot === 'A' ? pin.length === 4 : pin.length >= 4 && pin.length <= 12);
