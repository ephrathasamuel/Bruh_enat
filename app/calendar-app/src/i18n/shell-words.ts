// Lane A words for the shell, calendar, PIN pad, cover and diary. NEED (copilot): copy these keys into
// app/content/<lang>.json (and om, ti, so); app/content wins once merged. Gentle words only (rule 8).
const M_AM = ['መስከረም', 'ጥቅምት', 'ኅዳር', 'ታኅሣሥ', 'ጥር', 'የካቲት', 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜን'];
const M_EN = ['Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tir', 'Yekatit', 'Megabit', 'Miyazya', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume'];
const W_AM = ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ'];
const W_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const list = (p: string, xs: string[], from = 1) => Object.fromEntries(xs.map((x, i) => [`${p}${i + from}`, x]));

export const SHELL_WORDS: Record<'am' | 'en', Record<string, string>> = {
  am: {
    ...list('cal.m', M_AM), ...list('cal.wd', W_AM, 0),
    'cal.title': 'ቀን መቁጠሪያ', 'cal.prev': 'ያለፈው ወር', 'cal.next': 'የሚቀጥለው ወር', 'cal.today': 'ዛሬ',
    'cal.dayTitle': '{month} {day}', 'cal.reminder': 'ማስታወሻ ለዚህ ቀን', 'cal.add': 'ጨምር', 'cal.delete': 'አጥፋ',
    'cal.none': 'ለዚህ ቀን ማስታወሻ የለም', 'cal.hasNotes': 'ማስታወሻ አለ',
    'nav.notes': 'የእኔ ማስታወሻዎች', 'nav.notesHint': 'ለመክፈት ሦስት ጊዜ ይንኩ',
    'pin.title': 'ፒን ያስገቡ', 'pin.wrong': 'ትክክል አይደለም። እንደገና ይሞክሩ።', 'pin.ok': 'ክፈት', 'pin.del': 'አንዱን አጥፋ',
    'pin.cancel': 'ተመለስ', 'pin.count': '{n} ቁጥሮች ገብተዋል', 'pin.wait': 'እየከፈተ ነው…',
    'setup.a1': 'ለማስታወሻዎ 4 ቁጥር ፒን ይምረጡ', 'setup.again': 'ፒኑን እንደገና ያስገቡ', 'setup.mismatch': 'ፒኖቹ አይመሳሰሉም። እንደገና ይጀምሩ።',
    'setup.inuse': 'ይህ ፒን መጠቀም አይቻልም። ሌላ ይምረጡ።', 'setup.b1': 'ሁለተኛ ፒን ይምረጡ (4 ወይም ከዚያ በላይ ቁጥሮች)',
    'setup.short': 'ቁጥሮቹ በቂ አይደሉም', 'setup.saved': 'ተቀምጧል',
    'cover.title': 'የገበያ ዝርዝር', 'cover.new': 'አዲስ ዕቃ', 'cover.add': 'ጨምር', 'cover.edit': 'አስተካክል', 'cover.save': 'አስቀምጥ',
    'cover.delete': 'አጥፋ', 'cover.close': 'ዝጋ', 'cover.empty': 'ዝርዝሩ ባዶ ነው', 'cover.bought': 'ተገዝቷል', 'cover.editing': '{item} በማስተካከል ላይ',
    'diary.title': 'ማስታወሻ ደብተር', 'diary.new': 'አዲስ ጽሑፍ', 'diary.empty': 'እስካሁን ምንም የለም',
    'safety.title': 'የእኔ ቦታ', 'safety.soon': 'ይህ ቦታ በሚቀጥለው ደረጃ ይሞላል።', 'shell.lock': 'ቆልፍ', 'shell.exit': 'ውጣ',
    'voice.title': 'የድምፅ ማስታወሻ', 'what.voice': 'ድምፅዎን ይቅዱ። የሚቀመጠው በዚህ ስልክ ላይ ብቻ ነው፣ ተቆልፎ። እስከ 1 ደቂቃ።',
    'voice.record': 'መቅዳት ጀምር', 'voice.stop': 'መቅዳት አቁም', 'voice.recording': 'እየቀዳ ነው…', 'voice.saved': 'ተቀምጧል',
    'voice.play': 'አጫውት', 'voice.delete': 'አጥፋ', 'voice.full': 'ቦታው ሞልቷል። መጀመሪያ አንዱን ያጥፉ።', 'voice.noMic': 'ይህ ስልክ መቅዳት አልቻለም።',
    'voice.empty': 'እስካሁን የድምፅ ማስታወሻ የለም', 'voice.item': 'ማስታወሻ {n}፣ {s} ሰከንድ',
    'alarm.title': 'ድምፅ እየጮኸ ነው', 'alarm.stop': 'ድምፁን አቁም', 'alarm.pin': 'ድምፁን ለማቆም ፒን ያስገቡ',
  },
  en: {
    ...list('cal.m', M_EN), ...list('cal.wd', W_EN, 0),
    'cal.title': 'Calendar', 'cal.prev': 'Previous month', 'cal.next': 'Next month', 'cal.today': 'Today',
    'cal.dayTitle': '{month} {day}', 'cal.reminder': 'Reminder for this day', 'cal.add': 'Add', 'cal.delete': 'Delete',
    'cal.none': 'No reminders for this day', 'cal.hasNotes': 'has reminders',
    'nav.notes': 'My notes', 'nav.notesHint': 'Tap three times to open',
    'pin.title': 'Enter PIN', 'pin.wrong': 'Not right. Try again.', 'pin.ok': 'Open', 'pin.del': 'Delete one',
    'pin.cancel': 'Back', 'pin.count': '{n} digits entered', 'pin.wait': 'Opening…',
    'setup.a1': 'Choose a 4 digit PIN for your notes', 'setup.again': 'Enter the PIN again', 'setup.mismatch': 'The PINs do not match. Start again.',
    'setup.inuse': 'This PIN cannot be used. Choose another.', 'setup.b1': 'Choose a second PIN (4 or more digits)',
    'setup.short': 'Not enough digits', 'setup.saved': 'Saved',
    'cover.title': 'Shopping list', 'cover.new': 'New item', 'cover.add': 'Add', 'cover.edit': 'Edit', 'cover.save': 'Save',
    'cover.delete': 'Delete', 'cover.close': 'Close', 'cover.empty': 'The list is empty', 'cover.bought': 'Bought', 'cover.editing': 'Editing {item}',
    'diary.title': 'Diary', 'diary.new': 'New entry', 'diary.empty': 'Nothing yet',
    'safety.title': 'My space', 'safety.soon': 'This space is filled in the next phase.', 'shell.lock': 'Lock', 'shell.exit': 'Exit',
    'voice.title': 'Voice notes', 'what.voice': 'Record your voice. It is kept only on this phone, locked. Up to 1 minute.',
    'voice.record': 'Start recording', 'voice.stop': 'Stop recording', 'voice.recording': 'Recording…', 'voice.saved': 'Saved',
    'voice.play': 'Play', 'voice.delete': 'Delete', 'voice.full': 'Space is full. Delete one first.', 'voice.noMic': 'This phone could not record.',
    'voice.empty': 'No voice notes yet', 'voice.item': 'Note {n}, {s} seconds',
    'alarm.title': 'Sound is playing', 'alarm.stop': 'Stop the sound', 'alarm.pin': 'Enter a PIN to stop the sound',
  },
};
