// PIN shape rules: PIN A exactly 4 keys; PIN B and the Quiet PIN 4 or more (up to 12).
// Keys are all numbers or all pictures (pictures type the letters a to j), never mixed.
export const validPin = (slot: 'A' | 'B', pin: string): boolean =>
  (/^\d+$/.test(pin) || /^[a-j]+$/.test(pin)) && (slot === 'A' ? pin.length === 4 : pin.length >= 4 && pin.length <= 12);
