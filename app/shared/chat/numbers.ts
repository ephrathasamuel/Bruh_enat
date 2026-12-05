const nonText = /[\p{Cf}\p{Cc}]/gu;
const decimal = /\p{Nd}/u;
const ascii = /[0-9]/g;
const numberRun = /\+?\d(?:[\d\p{Zs}()./.‐‑‒–—−-]*\d)?/gu;

export function filterNumbers(text: string, allowed: ReadonlySet<string>): string {
  const normalized = text.normalize('NFKC').replace(nonText, (character) => character === '\n' || character === '\t' ? ' ' : '');
  return normalized
    .replace(numberRun, (number) => allowed.has(number.replace(/\D/g, '')) ? number : ' ')
    .replace(/[\p{Nd}፩-፼]/gu, (digit) => decimal.test(digit) && digit.replace(ascii, '') === '' ? digit : ' ')
    .replace(/[ \t]+/g, ' ').trim();
}
