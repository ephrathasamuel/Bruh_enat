// One Stop Centre staff board words in 5 languages (owner 6 Dec). Claude draft, needs a native speaker check.
import { getPartnerLang } from './strings';

const en = {
  healthDesk: 'Health desk', healthWhat: 'Medical care, emergency contraception, HIV prevention, forensic notes',
  talkDesk: 'Someone to talk to', talkWhat: 'Counselling and emotional support',
  legalDesk: 'Legal desk', legalWhat: 'Legal advice, police statement only if she chooses',
  safetyDesk: 'Safety desk', safetyWhat: 'Safe place to stay, safety plan',
  notStarted: 'Not started', contacted: 'Contacted', inProgress: 'In progress', done: 'Done',
  title: 'Virtual One Stop Centre · shared case {code}',
  note: 'Demo board: kept in this tab only, gone when you close it. Desks work only on help she asked for.',
  urgent: 'Urgent: if the assault was recent, health care within 72 hours matters most. Start with the health desk.',
  progress: '{done} of {n} desks she asked for are done.',
  asked: 'She asked for this help.', status: 'Status', noteFor: 'Note for the other desks (no names)', addNote: 'Add note',
  wait: 'She did not ask for this. Ask her first; do not involve this desk without her yes.',
  timeline: 'Shared timeline', noSteps: 'No steps yet.',
};
type Key = keyof typeof en;

const OTHER: Record<'am' | 'om' | 'ti' | 'so', Record<Key, string>> = {
  am: {
    healthDesk: 'የጤና ዴስክ', healthWhat: 'የሕክምና እንክብካቤ፣ የድንገተኛ ጊዜ እርግዝና መከላከያ፣ የኤች አይ ቪ መከላከያ፣ የፎረንሲክ ማስታወሻ',
    talkDesk: 'የሚያዋራ ሰው', talkWhat: 'የምክር እና የስሜት ድጋፍ',
    legalDesk: 'የሕግ ዴስክ', legalWhat: 'የሕግ ምክር፣ የፖሊስ ቃል እሷ ከመረጠች ብቻ',
    safetyDesk: 'የደህንነት ዴስክ', safetyWhat: 'ደህና የመቆያ ቦታ፣ የደህንነት እቅድ',
    notStarted: 'አልተጀመረም', contacted: 'ተገናኝተናል', inProgress: 'በሂደት ላይ', done: 'ተጠናቋል',
    title: 'ምናባዊ የአንድ ማዕከል አገልግሎት · የጋራ ጉዳይ {code}',
    note: 'የማሳያ ሰሌዳ፦ በዚህ ትር ብቻ ይቆያል፣ ሲዘጉት ይጠፋል። ዴስኮች የሚሠሩት እሷ በጠየቀችው እርዳታ ብቻ ነው።',
    urgent: 'አስቸኳይ፦ ጥቃቱ በቅርቡ ከሆነ በ72 ሰዓት ውስጥ የጤና እንክብካቤ ከሁሉ ይበልጣል። በጤና ዴስክ ይጀምሩ።',
    progress: 'እሷ ከጠየቀቻቸው {n} ዴስኮች {done} ተጠናቀዋል።',
    asked: 'ይህን እርዳታ ጠይቃለች።', status: 'ሁኔታ', noteFor: 'ለሌሎች ዴስኮች ማስታወሻ (ስም አይጻፍም)', addNote: 'ማስታወሻ ያክሉ',
    wait: 'ይህን አልጠየቀችም። መጀመሪያ እሷን ይጠይቁ፤ ያለ እሷ ፈቃድ ይህን ዴስክ አያሳትፉ።',
    timeline: 'የጋራ የጊዜ ሰሌዳ', noSteps: 'እስካሁን ምንም እርምጃ የለም።',
  },
  om: {
    healthDesk: 'Deeskii fayyaa', healthWhat: 'Kunuunsa yaalaa, ittisa ulfa yeroo hatattamaa, ittisa HIV, yaadannoo forensikii',
    talkDesk: 'Nama itti haasofsiisu', talkWhat: 'Gorsaa fi deeggarsa miiraa',
    legalDesk: 'Deeskii seeraa', legalWhat: 'Gorsa seeraa, ibsa poolisii yoo ishiin filatte qofa',
    safetyDesk: 'Deeskii nageenyaa', safetyWhat: 'Bakka jireenyaa nagaa, karoora nageenyaa',
    notStarted: 'Hin jalqabamne', contacted: 'Quunnamameera', inProgress: 'Adeemsa irra jira', done: 'Xumurameera',
    title: 'Giddugala Tajaajila Tokkoo karaa interneetii · dhimma waloo {code}',
    note: 'Boordii agarsiisaa: tarree kana keessa qofa tura, yoo cufattan bada. Deeskiiwwan gargaarsa ishiin gaafatte qofa irratti hojjetu.',
    urgent: 'Hatattamaa: yoo miidhaan dhiyoo kana ta\'e, sa\'aatii 72 keessatti kunuunsi fayyaa hundaa caala. Deeskii fayyaatiin jalqabaa.',
    progress: 'Deeskiiwwan ishiin gaafatte {n} keessaa {done} xumuramaniiru.',
    asked: 'Gargaarsa kana gaafatteetti.', status: 'Haala', noteFor: 'Yaadannoo deeskiiwwan biroof (maqaa malee)', addNote: 'Yaadannoo dabali',
    wait: 'Kana hin gaafanne. Jalqaba ishii gaafadhaa; eeyyama ishii malee deeskii kana hin hirmaachisinaa.',
    timeline: 'Yeroo waloo', noSteps: 'Ammaaf tarkaanfiin hin jiru.',
  },
  ti: {
    healthDesk: 'ዴስክ ጥዕና', healthWhat: 'ሕክምናዊ ክንክን፣ ህጹጽ መከላኸሊ ጥንሲ፣ መከላኸሊ ኤች ኣይ ቪ፣ ፎረንሲክ ማስታወሻ',
    talkDesk: 'ዘዘራርብ ሰብ', talkWhat: 'ምኽርን ስምዒታዊ ደገፍን',
    legalDesk: 'ዴስክ ሕጊ', legalWhat: 'ሕጋዊ ምኽሪ፣ ቃል ፖሊስ ንሳ እንተ መሪጻ ጥራይ',
    safetyDesk: 'ዴስክ ድሕነት', safetyWhat: 'ውሑስ መጽንሒ ቦታ፣ መደብ ድሕነት',
    notStarted: 'ኣይጀመረን', contacted: 'ተራኺብና', inProgress: 'ኣብ መስርሕ', done: 'ተወዲኡ',
    title: 'ቨርቿል ሓደ ማእከል ኣገልግሎት · ሓባራዊ ጉዳይ {code}',
    note: 'ናይ መርኣያ ሰሌዳ፦ ኣብዚ ታብ ጥራይ ይጸንሕ፣ ምስ ዓጸኹምዎ ይጠፍእ። ዴስክታት ኣብቲ ንሳ ዝሓተቶ ሓገዝ ጥራይ ይሰርሑ።',
    urgent: 'ህጹጽ፦ እቲ መጥቃዕቲ ቀረባ እንተ ኾይኑ ኣብ ውሽጢ 72 ሰዓት ክንክን ጥዕና ካብ ኩሉ ይዓቢ። ብዴስክ ጥዕና ጀምሩ።',
    progress: 'ካብቶም ንሳ ዝሓተተቶም {n} ዴስክታት {done} ተወዲኦም።',
    asked: 'ነዚ ሓገዝ ሓቲታ እያ።', status: 'ኩነታት', noteFor: 'ማስታወሻ ንኻልኦት ዴስክታት (ብዘይ ስም)', addNote: 'ማስታወሻ ወስኹ',
    wait: 'ነዚ ኣይሓተተትን። መጀመርታ ንኣኣ ሕተቱ፤ ብዘይ ፍቓዳ ነዚ ዴስክ ኣየሳትፉ።',
    timeline: 'ሓባራዊ መስርሕ ግዜ', noSteps: 'ክሳብ ሕጂ ዝኾነ ስጉምቲ የለን።',
  },
  so: {
    healthDesk: 'Miiska caafimaadka', healthWhat: 'Daryeel caafimaad, ka hortagga uurka degdegga ah, ka hortagga HIV, qoraallo baaritaan',
    talkDesk: 'Qof lala hadlo', talkWhat: 'La talin iyo taageero dareen',
    legalDesk: 'Miiska sharciga', legalWhat: 'La talin sharci, war booliis haddii ay doorato oo keliya',
    safetyDesk: 'Miiska ammaanka', safetyWhat: 'Meel ammaan ah oo la joogo, qorshe ammaan',
    notStarted: 'Lama bilaabin', contacted: 'Lala xiriiray', inProgress: 'Socda', done: 'Dhammaaday',
    title: 'Xarun Hal Meel Adeeg oo online ah · kiis wadaag ah {code}',
    note: 'Looxa tijaabada: tab kan oo keliya ayuu ku jiraa, waa baaba\'aa marka aad xirto. Miisasku waxay ka shaqeeyaan caawimaadda ay codsatay oo keliya.',
    urgent: 'Degdeg: haddii weerarku dhowaan dhacay, daryeelka caafimaad 72 saacadood gudahood ayaa ugu muhiimsan. Ka bilow miiska caafimaadka.',
    progress: '{done} ka mid ah {n} miis ee ay codsatay waa dhammaadeen.',
    asked: 'Caawimaaddan ayay codsatay.', status: 'Xaalad', noteFor: 'Qoraal miisaska kale (magac la\'aan)', addNote: 'Ku dar qoraal',
    wait: 'Tan ma aysan codsan. Marka hore weydii; miiskan ha ku darin haa la\'aanteed.',
    timeline: 'Jadwal wadaag ah', noSteps: 'Weli tallaabo ma jirto.',
  },
};

export function oscWord(key: Key, vars: Record<string, string | number> = {}): string {
  const lang = getPartnerLang();
  const text = (lang === 'en' ? undefined : OTHER[lang]?.[key]) ?? en[key];
  return Object.entries(vars).reduce((s, [k, v]) => s.split(`{${k}}`).join(String(v)), text);
}
