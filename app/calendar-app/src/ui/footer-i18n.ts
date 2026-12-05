// Demo login footers on the staff pages (partner, hew, register) are plain HTML. This swaps their English text for
// the page language and back (owner 6 Dec). Usernames, passwords and codes stay as they are. Claude draft, native check.
type Lang = 'am' | 'om' | 'ti' | 'so';
const W: Record<string, Record<Lang, string>> = {
  'Demo logins for judges (fictional, public on purpose)': { am: 'ለዳኞች የሙከራ መግቢያዎች (ልብ ወለድ፣ ሆን ተብሎ ይፋ)', om: 'Seensa agarsiisaa abbootii murtiitiif (kan dhugaa hin taane, beekamee ifa godhame)', ti: 'ናይ ሙከራ ምእታው ንፈረድቲ (ልብ ወለድ፣ ብፍላጥ ግሉጽ)', so: 'Gelitaanka tijaabada garsoorayaasha (khayaali, si ula kac ah loo shaaciyay)' },
  'Username:': { am: 'የተጠቃሚ ስም፦', om: 'Maqaa fayyadamaa:', ti: 'ስም ተጠቃሚ፦', so: 'Magaca isticmaalaha:' },
  'Password:': { am: 'የይለፍ ቃል፦', om: 'Jecha icciitii:', ti: 'ቃል ምሕላፍ፦', so: 'Furaha sirta:' },
  'Use fictional details only. These accounts open demo data, never real cases.': { am: 'ልብ ወለድ መረጃ ብቻ ይጠቀሙ። እነዚህ መለያዎች የማሳያ መረጃ ብቻ ይከፍታሉ፣ እውነተኛ ጉዳይ በጭራሽ።', om: 'Odeeffannoo dhugaa hin taane qofa fayyadamaa. Herregoonni kun ragaa agarsiisaa qofa banu, dhimma dhugaa gonkumaa.', ti: 'ልብ ወለድ ሓበሬታ ጥራይ ተጠቐሙ። እዞም ሕሳባት ናይ መርኣያ ሓበሬታ ጥራይ ይኸፍቱ፣ ሓቀኛ ጉዳይ ፈጺሙ።', so: 'Isticmaal faahfaahin khayaali ah oo keliya. Akoonnadani waxay furaan xog tijaabo ah, marnaba kiisas dhab ah.' },
  'All pages and how they connect:': { am: 'ሁሉም ገጾችና እንዴት እንደሚገናኙ፦', om: 'Fuulota hundaa fi akkaataa itti walqunnaman:', ti: 'ኩሎም ገጻትን ከመይ ከም ዝራኸቡን፦', so: 'Dhammaan bogagga iyo sida ay isugu xiran yihiin:' },
  'How everything connects': { am: 'ሁሉም እንዴት እንደሚገናኝ', om: 'Akkaataa hundi itti walqunnamu', ti: 'ኩሉ ከመይ ከም ዝራኸብ', so: 'Sida wax walba isugu xiran yihiin' },
  'Sample legal aid service, staff 1': { am: 'የናሙና የሕግ ድጋፍ አገልግሎት፣ ሠራተኛ 1', om: 'Tajaajila gargaarsa seeraa fakkeenyaa, hojjetaa 1', ti: 'ኣብነት ኣገልግሎት ሕጋዊ ሓገዝ፣ ሰራሕተኛ 1', so: 'Adeeg caawimaad sharci oo tusaale ah, shaqaale 1' },
  'Sample legal aid service, staff 2': { am: 'የናሙና የሕግ ድጋፍ አገልግሎት፣ ሠራተኛ 2', om: 'Tajaajila gargaarsa seeraa fakkeenyaa, hojjetaa 2', ti: 'ኣብነት ኣገልግሎት ሕጋዊ ሓገዝ፣ ሰራሕተኛ 2', so: 'Adeeg caawimaad sharci oo tusaale ah, shaqaale 2' },
  'Sample Zone One Stop Centre (shared case board)': { am: 'የናሙና የዞን የአንድ ማዕከል አገልግሎት (የጋራ ጉዳይ ሰሌዳ)', om: 'Giddugala Tajaajila Tokkoo Godinaa fakkeenyaa (boordii dhimma waloo)', ti: 'ኣብነት ናይ ዞባ ሓደ ማእከል ኣገልግሎት (ሓባራዊ ሰሌዳ ጉዳይ)', so: 'Xarun Hal Meel Adeeg oo Gobol tusaale ah (looxa kiiska wadaagga)' },
  'Sample college gender office (school reports, code SCHOOL-DEMO-01)': { am: 'የናሙና የኮሌጅ የሥርዓተ ፆታ ቢሮ (የትምህርት ቤት ሪፖርቶች፣ ኮድ SCHOOL-DEMO-01)', om: 'Waajjira saala kolleejjii fakkeenyaa (gabaasa mana barumsaa, koodii SCHOOL-DEMO-01)', ti: 'ኣብነት ቤት ጽሕፈት ጾታ ኮሌጅ (ጸብጻብ ቤት ትምህርቲ፣ ኮድ SCHOOL-DEMO-01)', so: 'Xafiiska jinsiga kulliyad tusaale ah (warbixinnada dugsiga, kood SCHOOL-DEMO-01)' },
  'Sample factory safe desk (workplace reports, code WORK-DEMO-01)': { am: 'የናሙና የፋብሪካ ሚስጥራዊ ዴስክ (የሥራ ቦታ ሪፖርቶች፣ ኮድ WORK-DEMO-01)', om: 'Deeskii nageenyaa warshaa fakkeenyaa (gabaasa bakka hojii, koodii WORK-DEMO-01)', ti: 'ኣብነት ውሑስ ዴስክ ፋብሪካ (ጸብጻብ ቦታ ስራሕ፣ ኮድ WORK-DEMO-01)', so: 'Miiska ammaanka warshad tusaale ah (warbixinnada goobta shaqada, kood WORK-DEMO-01)' },
  'Health extension worker': { am: 'የጤና ኤክስቴንሽን ባለሙያ', om: 'Hojjetaa ekisteenshinii fayyaa', ti: 'ሰራሕተኛ ኤክስቴንሽን ጥዕና', so: 'Shaqaalaha fidinta caafimaadka' },
  'Admin tab (approve places)': { am: 'የአስተዳዳሪ ትር (ቦታዎችን ማጽደቅ)', om: 'Tarree bulchiinsaa (bakkeewwan raggaasisuu)', ti: 'ታብ ኣመሓዳሪ (ቦታታት ምጽዳቕ)', so: 'Tabka maamulka (ansixi goobaha)' },
};

const ORIGINAL = new WeakMap<Text, string>();

export function translateFooters(lang: string): void {
  if (typeof document === 'undefined') return;
  for (const footer of Array.from(document.querySelectorAll('.demo-logins'))) {
    const walk = document.createTreeWalker(footer, NodeFilter.SHOW_TEXT);
    for (let node = walk.nextNode() as Text | null; node; node = walk.nextNode() as Text | null) {
      if (node.parentElement?.closest('code')) continue;
      const en = ORIGINAL.get(node) ?? node.data.trim();
      const words = W[en];
      if (!words) continue;
      ORIGINAL.set(node, en);
      const next = lang in words ? words[lang as Lang] : en;
      node.data = node.data.replace(node.data.trim() || en, next);
    }
  }
}
