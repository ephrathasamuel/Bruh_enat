const en = {
  title: 'Health extension worker',
  demo: 'Fictional rehearsal only. Do not enter anyone’s real details.',
  worker: 'Username (worker ID)', pass: 'Password', login: 'Sign in', leave: 'Leave now',
  loginError: 'Demo sign-in failed. Check your details or whether this rehearsal is enabled.',
  expired: 'The session ended. Sign in again.',
  exitUnknown: 'This screen was cleared. Server sign-out could not be confirmed.',
  visit: 'Private visit', cases: 'Follow-up list', privateQuestion: 'Can you speak privately and safely?',
  yes: 'Yes, we can speak privately', no: 'No, pause here', paused: 'The visit is paused until you can speak privately.',
  needs: 'What support would help?', health: 'Health care', psychosocial: 'Someone to talk to', legal: 'Legal support', safety: 'Help staying safe',
  timing: 'Time since the fictional event (hours, if known)', review: 'Clinician review pending',
  handoff: 'A clinician should assess options as soon as possible, including when the timing is uncertain or outside these windows.',
  unknown: 'Timing is unknown.',
  within72: 'Within the 72-hour assessment window for HIV PEP and the five-day window for emergency contraception.',
  within120: 'Beyond the 72-hour HIV PEP window. Within the five-day window for emergency contraception.',
  later: 'Beyond the example timing windows shown in this rehearsal.',
  urgent: 'Mark this fictional follow-up as urgent', choice: 'Choose a demo next step',
  'keep-code': 'Keep a reference code', 'conversation-concept': 'Plan a private conversation (demo only)',
  concept: 'No appointment is booked and no referral is sent. This rehearsal saves only the reference, follow-up date, and chosen demo step.',
  save: 'Save fictional visit', saveError: 'The fictional visit could not be saved.',
  print: 'Print reference', code: 'Reference', date: 'Suggested follow-up', another: 'Start another visit',
  empty: 'No fictional follow-ups saved.', listError: 'Could not open your follow-up list.',
  wait: 'Please wait…', language: 'Language',
} as const;

const am: Record<keyof typeof en, string> = {
  title: 'የጤና ኤክስቴንሽን ባለሙያ',
  demo: 'የልምምድ ማሳያ ብቻ። የማንንም እውነተኛ መረጃ አያስገቡ።',
  worker: 'የተጠቃሚ ስም (የሠራተኛ መለያ)', pass: 'የይለፍ ቃል', login: 'ይግቡ', leave: 'አሁን ይውጡ',
  loginError: 'ወደ ማሳያው መግባት አልተቻለም። የመግቢያ መረጃዎን ያረጋግጡ።',
  expired: 'ክፍለ ጊዜው አልቋል። እንደገና ይግቡ።',
  exitUnknown: 'ይህ ገጽ ተጸድቷል። ከአገልጋዩ መውጣቱ አልተረጋገጠም።',
  visit: 'የግል ውይይት', cases: 'የክትትል ዝርዝር', privateQuestion: 'በግልና በደህንነት መነጋገር ይችላሉ?',
  yes: 'አዎን፣ በግል መነጋገር እንችላለን', no: 'አይ፣ ለጊዜው ያቁሙ', paused: 'በግል መነጋገር እስኪቻል ድረስ ውይይቱ ቆሟል።',
  needs: 'ምን ዓይነት ድጋፍ ይጠቅማል?', health: 'የጤና እንክብካቤ', psychosocial: 'የሚያነጋግሩት ሰው', legal: 'የሕግ ድጋፍ', safety: 'የደህንነት ድጋፍ',
  timing: 'ከልምምዱ ክስተት ያለፈ ጊዜ (ከታወቀ፣ በሰዓት)', review: 'የጤና ባለሙያ ግምገማ ይጠበቃል',
  handoff: 'ጊዜው ባይታወቅም ወይም ከተጠቀሱት ጊዜያት ቢያልፍም የጤና ባለሙያ በቶሎ መገምገም አለበት።',
  unknown: 'ያለፈው ጊዜ አልታወቀም።',
  within72: 'ለኤችአይቪ PEP ምርመራ በ72 ሰዓት ውስጥ፣ ለአስቸኳይ የእርግዝና መከላከያ በ5 ቀን ውስጥ።',
  within120: 'የኤችአይቪ PEP 72 ሰዓት አልፏል። ለአስቸኳይ የእርግዝና መከላከያ በ5 ቀን ውስጥ ነው።',
  later: 'በዚህ ልምምድ የተጠቀሱት ጊዜያት አልፈዋል።',
  urgent: 'ይህን የልምምድ ክትትል አስቸኳይ ብለው ይምረጡ', choice: 'የማሳያ ቀጣይ እርምጃ ይምረጡ',
  'keep-code': 'የማጣቀሻ ኮድ ያስቀምጡ', 'conversation-concept': 'የግል ውይይት ያቅዱ (ማሳያ ብቻ)',
  concept: 'ቀጠሮ አይያዝም፣ መረጃ ወደ ሌላ አገልግሎት አይላክም። ኮድ፣ የክትትል ቀንና የልምምድ ምርጫ ብቻ ይቀመጣሉ።',
  save: 'የልምምድ ውይይቱን ያስቀምጡ', saveError: 'የልምምድ ውይይቱን ማስቀመጥ አልተቻለም።',
  print: 'ማጣቀሻውን ያትሙ', code: 'ማጣቀሻ', date: 'የተጠቆመ የክትትል ቀን', another: 'ሌላ ውይይት ይጀምሩ',
  empty: 'የተቀመጠ የልምምድ ክትትል የለም።', listError: 'የክትትል ዝርዝሩን መክፈት አልተቻለም።',
  wait: 'እባክዎ ይጠብቁ…', language: 'ቋንቋ',
};

export type HewLang = 'en' | 'am';
export type HewKey = keyof typeof en;
export const hewStrings = { en, am };
export function t(lang: HewLang, key: HewKey): string { return hewStrings[lang][key]; }
