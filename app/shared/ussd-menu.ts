// USSD menu tree for the pitch simulator (SPEC 21: 30 s cap, 160 chars, help in 3 screens). Draft by Codex 4 Dec,
// SYNTHETIC demo: nothing is sent. am/om/ti/so need a native check. 8044 = Marie Stopes women's health line (verified in services.json), 5 Dec fix.
export interface UssdNode {
  id: string;
  text: string;
  options?: { key: string; label: string; next: string }[];
  end?: boolean;
}

export const USSD: Record<
  'en' | 'am' | 'om' | 'ti' | 'so',
  Record<string, UssdNode>
> = {
  en: {
    root: {
      id: 'root',
      text: 'Calendar & Health Info\n1 Holidays\n2 Health info\n3 Exit',
      options: [
        { key: '1', label: 'Holidays', next: 'holidays' },
        { key: '2', label: 'Health info', next: 'health' },
        { key: '3', label: 'Exit', next: 'exit' },
      ],
    },
    holidays: {
      id: 'holidays',
      text: 'Calendar\n1 Today: {today}\n2 More dates\n0 Back',
      options: [
        { key: '1', label: 'Today', next: 'today' },
        { key: '2', label: 'More dates', next: 'more_dates' },
        { key: '0', label: 'Back', next: 'root' },
      ],
    },
    today: {
      id: 'today',
      text: 'Today: {today}. Check local calendar for holidays.',
      end: true,
    },
    more_dates: {
      id: 'more_dates',
      text: 'For holiday dates, check your local calendar.',
      end: true,
    },
    health: {
      id: 'health',
      text: 'Health info\n1 Talk to someone\n2 Nearby help\n3 Request a call\n4 Helpful tips\n5 My trusted contact\n0 Back',
      options: [
        { key: '1', label: 'Talk to someone', next: 'talk' },
        { key: '2', label: 'Nearby help', next: 'region' },
        { key: '3', label: 'Request a call', next: 'call_time' },
        { key: '4', label: 'Helpful tips', next: 'tips' },
        { key: '5', label: 'My trusted contact', next: 'contact' },
        { key: '0', label: 'Back', next: 'root' },
      ],
    },
    talk: {
      id: 'talk',
      text: 'Free legal help: 7711\nWomen’s health line (free): 8044. End session to call.',
      end: true,
    },
    region: {
      id: 'region',
      text: 'Choose your region\n1 Addis Ababa\n2 Oromia\n3 Amhara\n4 Tigray',
      options: [
        { key: '1', label: 'Addis Ababa', next: 'places_sent' },
        { key: '2', label: 'Oromia', next: 'places_sent' },
        { key: '3', label: 'Amhara', next: 'places_sent' },
        { key: '4', label: 'Tigray', next: 'places_sent' },
      ],
    },
    places_sent: {
      id: 'places_sent',
      text: 'Demo: an SMS with places will be sent. No SMS is sent in this demo.',
      end: true,
    },
    call_time: {
      id: 'call_time',
      text: 'Choose a safe time\n1 Morning\n2 Afternoon\n3 Evening',
      options: [
        { key: '1', label: 'Morning', next: 'callback' },
        { key: '2', label: 'Afternoon', next: 'callback' },
        { key: '3', label: 'Evening', next: 'callback' },
      ],
    },
    callback: {
      id: 'callback',
      text: 'Demo request noted. Reference: {code}. No call will be made in this demo.',
      end: true,
    },
    tips: {
      id: 'tips',
      text: 'Helpful tips:\n1 Keep a trusted contact in mind.\n2 Choose a time and place that feels right.\n3 Memorize a helpful number.',
      end: true,
    },
    exit: {
      id: 'exit',
      text: 'Thank you. Session ended.',
      end: true,
    },
    contact: { id: 'contact', text: 'No trusted contact yet.\nType their phone number and press Send.\n0 Back', end: true },
    contact_has: { id: 'contact_has', text: 'Trusted contact: {contact}\n1 Send "please check on me"\n2 Change\n3 Remove\n0 Back', end: true },
    contact_saved: { id: 'contact_saved', text: 'Saved: {contact}. Dial *123# then 2, 5, 1 to ask them to check on you.', end: true },
    contact_sent: { id: 'contact_sent', text: 'Demo: {contact} would get an SMS "please check on me". No SMS is sent in this demo.', end: true },
    contact_removed: { id: 'contact_removed', text: 'Trusted contact removed.', end: true },
    contact_bad: { id: 'contact_bad', text: 'That does not look like a phone number. Type 9 to 13 digits.\n0 Back', end: true },
  },
  am: {
    root: {
      id: 'root',
      text: 'የቀን መቁጠሪያና የጤና መረጃ\n1 በዓላት\n2 የጤና መረጃ\n3 ውጣ',
      options: [
        { key: '1', label: 'በዓላት', next: 'holidays' },
        { key: '2', label: 'የጤና መረጃ', next: 'health' },
        { key: '3', label: 'ውጣ', next: 'exit' },
      ],
    },
    holidays: {
      id: 'holidays',
      text: 'የቀን መቁጠሪያ\n1 ዛሬ፦ {today}\n2 ሌሎች ቀናት\n0 ተመለስ',
      options: [
        { key: '1', label: 'ዛሬ', next: 'today' },
        { key: '2', label: 'ሌሎች ቀናት', next: 'more_dates' },
        { key: '0', label: 'ተመለስ', next: 'root' },
      ],
    },
    today: { id: 'today', text: 'ዛሬ፦ {today}። ለበዓላት የአካባቢዎን ቀን መቁጠሪያ ይመልከቱ።', end: true },
    more_dates: { id: 'more_dates', text: 'ለበዓላት ቀናት የአካባቢዎን ቀን መቁጠሪያ ይመልከቱ።', end: true },
    health: {
      id: 'health',
      text: 'የጤና መረጃ\n1 ከሰው ጋር ተነጋገር\n2 በአቅራቢያ እርዳታ\n3 ጥሪ ጠይቅ\n4 ጠቃሚ ምክሮች\n5 የማምነው ሰው\n0 ተመለስ',
      options: [
        { key: '1', label: 'ከሰው ጋር ተነጋገር', next: 'talk' },
        { key: '2', label: 'በአቅራቢያ እርዳታ', next: 'region' },
        { key: '3', label: 'ጥሪ ጠይቅ', next: 'call_time' },
        { key: '4', label: 'ጠቃሚ ምክሮች', next: 'tips' },
        { key: '5', label: 'የማምነው ሰው', next: 'contact' },
        { key: '0', label: 'ተመለስ', next: 'root' },
      ],
    },
    talk: { id: 'talk', text: 'ነፃ የሕግ እርዳታ፦ 7711\nየሴቶች ጤና መስመር (ነፃ)፦ 8044። ለመደወል ክፍለ ጊዜውን ያቁሙ።', end: true },
    region: {
      id: 'region',
      text: 'ክልል ይምረጡ\n1 አዲስ አበባ\n2 ኦሮሚያ\n3 አማራ\n4 ትግራይ',
      options: [
        { key: '1', label: 'አዲስ አበባ', next: 'places_sent' },
        { key: '2', label: 'ኦሮሚያ', next: 'places_sent' },
        { key: '3', label: 'አማራ', next: 'places_sent' },
        { key: '4', label: 'ትግራይ', next: 'places_sent' },
      ],
    },
    places_sent: { id: 'places_sent', text: 'ማሳያ፦ የቦታዎች መረጃ በSMS ይላካል። በዚህ ማሳያ SMS አይላክም።', end: true },
    call_time: {
      id: 'call_time',
      text: 'ደህና የሚሆን ሰዓት ይምረጡ\n1 ጠዋት\n2 ከሰዓት በኋላ\n3 ምሽት',
      options: [
        { key: '1', label: 'ጠዋት', next: 'callback' },
        { key: '2', label: 'ከሰዓት በኋላ', next: 'callback' },
        { key: '3', label: 'ምሽት', next: 'callback' },
      ],
    },
    callback: { id: 'callback', text: 'የማሳያ ጥያቄ ተመዝግቧል። ማጣቀሻ፦ {code}። በዚህ ማሳያ ጥሪ አይደረግም።', end: true },
    tips: { id: 'tips', text: 'ጠቃሚ ምክሮች፦\n1 የምታምኑትን ሰው ያስቡ።\n2 ምቹ ጊዜና ቦታ ይምረጡ።\n3 ጠቃሚ ቁጥር በቃል ይያዙ።', end: true },
    exit: { id: 'exit', text: 'እናመሰግናለን። ክፍለ ጊዜው ተጠናቋል።', end: true },
    contact: { id: 'contact', text: 'እስካሁን የታመነ ሰው የለም።\nስልክ ቁጥራቸውን ጽፈው ላክን ይጫኑ።\n0 ተመለስ', end: true },
    contact_has: { id: 'contact_has', text: 'የታመነ ሰው፦ {contact}\n1 "እባክህ እየኝ" ላክ\n2 ቀይር\n3 አስወግድ\n0 ተመለስ', end: true },
    contact_saved: { id: 'contact_saved', text: 'ተቀምጧል፦ {contact}። እንዲያዩዎት ለመጠየቅ *123# ከዚያ 2፣ 5፣ 1 ይደውሉ።', end: true },
    contact_sent: { id: 'contact_sent', text: 'ማሳያ፦ {contact} "እባክህ እየኝ" የሚል መልእክት ይደርሰዋል። በዚህ ማሳያ መልእክት አይላክም።', end: true },
    contact_removed: { id: 'contact_removed', text: 'የታመነው ሰው ተወግዷል።', end: true },
    contact_bad: { id: 'contact_bad', text: 'ይህ ስልክ ቁጥር አይመስልም። ከ9 እስከ 13 አሃዞች ይጻፉ።\n0 ተመለስ', end: true },
  },
  om: {
    root: {
      id: 'root',
      text: 'Kaalaandarii fi odeeffannoo fayyaa\n1 Ayyaana\n2 Odeeffannoo fayyaa\n3 Ba’i',
      options: [
        { key: '1', label: 'Ayyaana', next: 'holidays' },
        { key: '2', label: 'Odeeffannoo fayyaa', next: 'health' },
        { key: '3', label: 'Ba’i', next: 'exit' },
      ],
    },
    holidays: {
      id: 'holidays',
      text: 'Kaalaandarii\n1 Har’a: {today}\n2 Guyyoota biroo\n0 Deebi’i',
      options: [
        { key: '1', label: 'Har’a', next: 'today' },
        { key: '2', label: 'Guyyoota biroo', next: 'more_dates' },
        { key: '0', label: 'Deebi’i', next: 'root' },
      ],
    },
    today: { id: 'today', text: 'Har’a: {today}. Guyyaa ayyaanaa naannoo keessanii kaalaandarii irraa ilaalaa.', end: true },
    more_dates: { id: 'more_dates', text: 'Guyyaa ayyaanaatiif kaalaandarii naannoo keessanii ilaalaa.', end: true },
    health: {
      id: 'health',
      text: 'Odeeffannoo fayyaa\n1 Nama waliin dubbadhu\n2 Gargaarsa dhihoo\n3 Bilbila gaafadhu\n4 Gorsa gaarii\n5 Nama ani amanu\n0 Deebi’i',
      options: [
        { key: '1', label: 'Nama waliin dubbadhu', next: 'talk' },
        { key: '2', label: 'Gargaarsa dhihoo', next: 'region' },
        { key: '3', label: 'Bilbila gaafadhu', next: 'call_time' },
        { key: '4', label: 'Gorsa gaarii', next: 'tips' },
        { key: '5', label: 'Nama ani amanu', next: 'contact' },
        { key: '0', label: 'Deebi’i', next: 'root' },
      ],
    },
    talk: { id: 'talk', text: 'Gargaarsa seeraa bilisaa: 7711\nSarara fayyaa dubartootaa (bilisaa): 8044. Bilbiluuf kutaa kana cufi.', end: true },
    region: {
      id: 'region',
      text: 'Naannoo filadhu\n1 Finfinnee\n2 Oromiyaa\n3 Amaaraa\n4 Tigraay',
      options: [
        { key: '1', label: 'Finfinnee', next: 'places_sent' },
        { key: '2', label: 'Oromiyaa', next: 'places_sent' },
        { key: '3', label: 'Amaaraa', next: 'places_sent' },
        { key: '4', label: 'Tigraay', next: 'places_sent' },
      ],
    },
    places_sent: { id: 'places_sent', text: 'Agarsiisa: odeeffannoon bakka SMS dhaan ni ergama. Agarsiisa kana keessatti SMS hin ergamu.', end: true },
    call_time: {
      id: 'call_time',
      text: 'Yeroo mijataa filadhu\n1 Ganama\n2 Waaree booda\n3 Galgala',
      options: [
        { key: '1', label: 'Ganama', next: 'callback' },
        { key: '2', label: 'Waaree booda', next: 'callback' },
        { key: '3', label: 'Galgala', next: 'callback' },
      ],
    },
    callback: { id: 'callback', text: 'Gaaffiin agarsiisaa galmaa’eera. Lakkoofsa wabii: {code}. Agarsiisa kana keessatti bilbilli hin dhufu.', end: true },
    tips: { id: 'tips', text: 'Gorsa gaarii:\n1 Nama amanamtuu tokko yaadadhu.\n2 Yeroo fi bakka sitti mijatu filadhu.\n3 Lakkoofsa gargaarsaa yaadadhu.', end: true },
    exit: { id: 'exit', text: 'Galatoomi. Kutaan xumurameera.', end: true },
    contact: { id: 'contact', text: 'Ammallee namni amanamaan hin jiru.\nLakkoofsa bilbilaa isaanii barreessiitii Ergi tuqi.\n0 Deebi’i', end: true },
    contact_has: { id: 'contact_has', text: 'Nama amanamaa: {contact}\n1 "Maaloo na ilaali" ergi\n2 Jijjiiri\n3 Haqi\n0 Deebi’i', end: true },
    contact_saved: { id: 'contact_saved', text: 'Olkaa’ameera: {contact}. Akka si ilaalan gaafachuuf *123# booda 2, 5, 1 bilbili.', end: true },
    contact_sent: { id: 'contact_sent', text: 'Agarsiisa: {contact} SMS "maaloo na ilaali" argata. Agarsiisa kana keessatti SMS hin ergamu.', end: true },
    contact_removed: { id: 'contact_removed', text: 'Namni amanamaan haqameera.', end: true },
    contact_bad: { id: 'contact_bad', text: 'Kun lakkoofsa bilbilaa hin fakkaatu. Lakkoofsa 9 hanga 13 barreessi.\n0 Deebi’i', end: true },
  },
  ti: {
    root: {
      id: 'root',
      text: 'መቁጸሪ መዓልቲን ሓበሬታ ጥዕናን\n1 በዓላት\n2 ሓበሬታ ጥዕና\n3 ውጻእ',
      options: [
        { key: '1', label: 'በዓላት', next: 'holidays' },
        { key: '2', label: 'ሓበሬታ ጥዕና', next: 'health' },
        { key: '3', label: 'ውጻእ', next: 'exit' },
      ],
    },
    holidays: {
      id: 'holidays',
      text: 'መቁጸሪ መዓልቲ\n1 ሎሚ፦ {today}\n2 ካልኦት ዕለታት\n0 ተመለስ',
      options: [
        { key: '1', label: 'ሎሚ', next: 'today' },
        { key: '2', label: 'ካልኦት ዕለታት', next: 'more_dates' },
        { key: '0', label: 'ተመለስ', next: 'root' },
      ],
    },
    today: { id: 'today', text: 'ሎሚ፦ {today}። ንበዓላት ናይ ከባቢኹም መቁጸሪ መዓልቲ ርኣዩ።', end: true },
    more_dates: { id: 'more_dates', text: 'ንዕለታት በዓላት ናይ ከባቢኹም መቁጸሪ መዓልቲ ርኣዩ።', end: true },
    health: {
      id: 'health',
      text: 'ሓበሬታ ጥዕና\n1 ምስ ሰብ ተዛረቡ\n2 ኣብ ቀረባ ሓገዝ\n3 ጻውዒት ሕተቱ\n4 ጠቓሚ ምኽሪ\n5 ዝኣምኖ ሰብ\n0 ተመለስ',
      options: [
        { key: '1', label: 'ምስ ሰብ ተዛረቡ', next: 'talk' },
        { key: '2', label: 'ኣብ ቀረባ ሓገዝ', next: 'region' },
        { key: '3', label: 'ጻውዒት ሕተቱ', next: 'call_time' },
        { key: '4', label: 'ጠቓሚ ምኽሪ', next: 'tips' },
        { key: '5', label: 'ዝኣምኖ ሰብ', next: 'contact' },
        { key: '0', label: 'ተመለስ', next: 'root' },
      ],
    },
    talk: { id: 'talk', text: 'ናጻ ሕጋዊ ሓገዝ፦ 7711\nመስመር ጥዕና ደቂ ኣንስትዮ (ናጻ)፦ 8044። ንምድዋል ክፍለ ጊዜ ዕጸዉ።', end: true },
    region: {
      id: 'region',
      text: 'ክልል ምረጹ\n1 ኣዲስ ኣበባ\n2 ኦሮሚያ\n3 ኣምሓራ\n4 ትግራይ',
      options: [
        { key: '1', label: 'ኣዲስ ኣበባ', next: 'places_sent' },
        { key: '2', label: 'ኦሮሚያ', next: 'places_sent' },
        { key: '3', label: 'ኣምሓራ', next: 'places_sent' },
        { key: '4', label: 'ትግራይ', next: 'places_sent' },
      ],
    },
    places_sent: { id: 'places_sent', text: 'መርኣያ፦ ሓበሬታ ቦታታት ብSMS ክለኣኽ እዩ። ኣብዚ መርኣያ SMS ኣይለኣኽን።', end: true },
    call_time: {
      id: 'call_time',
      text: 'ውሑስ ዝኾነ ግዜ ምረጹ\n1 ንግሆ\n2 ድሕሪ ቀትሪ\n3 ምሸት',
      options: [
        { key: '1', label: 'ንግሆ', next: 'callback' },
        { key: '2', label: 'ድሕሪ ቀትሪ', next: 'callback' },
        { key: '3', label: 'ምሸት', next: 'callback' },
      ],
    },
    callback: { id: 'callback', text: 'ናይ መርኣያ ሕቶ ተመዝጊቡ። መወከሲ፦ {code}። ኣብዚ መርኣያ ጻውዒት ኣይግበርን።', end: true },
    tips: { id: 'tips', text: 'ጠቓሚ ምኽሪ፦\n1 እትኣምንዎ ሰብ ዘክሩ።\n2 ዝምችኣኩም ግዜን ቦታን ምረጹ።\n3 ጠቓሚ ቁጽሪ ዘክሩ።', end: true },
    exit: { id: 'exit', text: 'የቐንየለይ። ክፍለ ጊዜ ተወዲኡ።', end: true },
    contact: { id: 'contact', text: 'ገና ዝተኣምነ ሰብ የለን።\nቁጽሪ ስልኮም ጽሒፍኩም ስደድ ጠውቑ።\n0 ተመለስ', end: true },
    contact_has: { id: 'contact_has', text: 'ዝተኣምነ ሰብ፦ {contact}\n1 "በጃኻ ርኣየኒ" ስደድ\n2 ቀይር\n3 ኣወግድ\n0 ተመለስ', end: true },
    contact_saved: { id: 'contact_saved', text: 'ተዓቂቡ፦ {contact}። ክርእዩኹም ንምሕታት *123# ድሕሪኡ 2፣ 5፣ 1 ደውሉ።', end: true },
    contact_sent: { id: 'contact_sent', text: 'መርኣያ፦ {contact} "በጃኻ ርኣየኒ" ዝብል SMS ምበጽሖ። ኣብዚ መርኣያ SMS ኣይለኣኽን።', end: true },
    contact_removed: { id: 'contact_removed', text: 'ዝተኣምነ ሰብ ተኣልዩ።', end: true },
    contact_bad: { id: 'contact_bad', text: 'እዚ ቁጽሪ ስልኪ ኣይመስልን። ካብ 9 ክሳብ 13 ኣሃዛት ጽሓፉ።\n0 ተመለስ', end: true },
  },
  so: {
    root: {
      id: 'root',
      text: 'Jadwal iyo xog caafimaad\n1 Fasaxyada\n2 Xog caafimaad\n3 Bax',
      options: [
        { key: '1', label: 'Fasaxyada', next: 'holidays' },
        { key: '2', label: 'Xog caafimaad', next: 'health' },
        { key: '3', label: 'Bax', next: 'exit' },
      ],
    },
    holidays: {
      id: 'holidays',
      text: 'Jadwal\n1 Maanta: {today}\n2 Taariikho kale\n0 Dib u noqo',
      options: [
        { key: '1', label: 'Maanta', next: 'today' },
        { key: '2', label: 'Taariikho kale', next: 'more_dates' },
        { key: '0', label: 'Dib u noqo', next: 'root' },
      ],
    },
    today: { id: 'today', text: 'Maanta: {today}. Ka eeg jadwalka deegaankaaga maalmaha fasaxa.', end: true },
    more_dates: { id: 'more_dates', text: 'Maalmaha fasaxa, ka eeg jadwalka deegaankaaga.', end: true },
    health: {
      id: 'health',
      text: 'Xog caafimaad\n1 Qof la hadal\n2 Caawimo kuu dhow\n3 Codso wicitaan\n4 Talooyin waxtar leh\n5 Qofka aan aamino\n0 Dib u noqo',
      options: [
        { key: '1', label: 'Qof la hadal', next: 'talk' },
        { key: '2', label: 'Caawimo kuu dhow', next: 'region' },
        { key: '3', label: 'Codso wicitaan', next: 'call_time' },
        { key: '4', label: 'Talooyin waxtar leh', next: 'tips' },
        { key: '5', label: 'Qofka aan aamino', next: 'contact' },
        { key: '0', label: 'Dib u noqo', next: 'root' },
      ],
    },
    talk: { id: 'talk', text: 'Caawimo sharci oo bilaash ah: 7711\nKhadka caafimaadka haweenka (bilaash): 8044. Xir fadhiga si aad u wacdo.', end: true },
    region: {
      id: 'region',
      text: 'Dooro gobolka\n1 Addis Ababa\n2 Oromiya\n3 Amxaaro\n4 Tigray',
      options: [
        { key: '1', label: 'Addis Ababa', next: 'places_sent' },
        { key: '2', label: 'Oromiya', next: 'places_sent' },
        { key: '3', label: 'Amxaaro', next: 'places_sent' },
        { key: '4', label: 'Tigray', next: 'places_sent' },
      ],
    },
    places_sent: { id: 'places_sent', text: 'Tijaabo: SMS meelaha ku saabsan ayaa la diri doonaa. Tijaabadan SMS lama dirayo.', end: true },
    call_time: {
      id: 'call_time',
      text: 'Dooro waqti kugu habboon\n1 Subax\n2 Galab\n3 Fiid',
      options: [
        { key: '1', label: 'Subax', next: 'callback' },
        { key: '2', label: 'Galab', next: 'callback' },
        { key: '3', label: 'Fiid', next: 'callback' },
      ],
    },
    callback: { id: 'callback', text: 'Codsiga tijaabada waa la diiwaangeliyey. Tixraac: {code}. Tijaabadan wicitaan lama samaynayo.', end: true },
    tips: { id: 'tips', text: 'Talooyin waxtar leh:\n1 Xusuuso qof aad ku kalsoon tahay.\n2 Dooro waqti iyo meel kugu habboon.\n3 Xafid lambar waxtar leh.', end: true },
    exit: { id: 'exit', text: 'Mahadsanid. Fadhigu wuu dhammaaday.', end: true },
    contact: { id: 'contact', text: 'Weli qof la aamino ma jiro.\nQor lambarkooda oo riix Dir.\n0 Dib u noqo', end: true },
    contact_has: { id: 'contact_has', text: 'Qofka la aamino: {contact}\n1 Dir "fadlan i soo eeg"\n2 Beddel\n3 Ka saar\n0 Dib u noqo', end: true },
    contact_saved: { id: 'contact_saved', text: 'Waa la kaydiyey: {contact}. Wac *123# kadib 2, 5, 1 si aad u weydiiso inay ku soo eegaan.', end: true },
    contact_sent: { id: 'contact_sent', text: 'Tijaabo: {contact} wuxuu heli lahaa SMS "fadlan i soo eeg". Tijaabadan SMS lama dirayo.', end: true },
    contact_removed: { id: 'contact_removed', text: 'Qofkii la aaminay waa la saaray.', end: true },
    contact_bad: { id: 'contact_bad', text: 'Tani uma eka lambar taleefan. Qor 9 ilaa 13 god.\n0 Dib u noqo', end: true },
  },
};
