// About window words in Amharic, Afaan Oromoo, Tigrinya and Somali (Codex draft 6 Dec, native check needed).
import type { AboutText } from './about';
type Page = 'partner' | 'hew' | 'register' | 'ussd';
type Tr = { labels?: Partial<Record<'what' | 'why' | 'model' | 'tryHead' | 'start' | 'map' | 'open', string>>; pages?: Partial<Record<Page, Partial<AboutText>>> };
export const ABOUT_WORDS: Partial<Record<'am' | 'om' | 'ti' | 'so', Tr>> = {
  am: {
    labels: {
      what: 'ምንድን ነው:',
      why: 'ለምን እዚህ አለ:',
      model: 'የተከተልነው ሞዴል:',
      tryHead: 'ሊሞክሩት የሚችሉት:',
      start: 'ጀምር',
      map: 'ሁሉም ገጾች እንዴት ይገናኛሉ',
      open: 'ስለዚህ ገጽ'
    },
    pages: {
      partner: {
        title: 'ስለዚህ ገጽ: የአጋር መልዕክት ሳጥን',
        what: 'አንዲት ሴት የመረጠችው አገልግሎት ሰራተኞች የሚጠቀሙበት መልዕክት ሳጥን። የሕግ ድጋፍ አገልግሎት ወይም One Stop Centre ሊሆን ይችላል።',
        why: 'በቀን መቁጠሪያው መተግበሪያ ውስጥ የግል መልዕክት ትጽፋለች። መልዕክቱ በስልኳ ላይ ይመሰጠራል። ስለዚህ በዚህ አሳሽ ውስጥ በሰራተኛው የይለፍ ቃል የሚከፈት ቁልፍ በመጠቀም የመረጠችው አገልግሎት ብቻ ሊከፍተው ይችላል። አገልጋዩ የተቆለፈ ጽሑፍ ብቻ ይይዛል።',
        tryList: [
          'አገልግሎት ይምረጡ፣ ከዚያም በዚህ ገጽ ግርጌ ያለውን የሙከራ መግቢያ ይጠቀሙ።',
          'ሪፖርት ይክፈቱና ሁኔታውን ያስተላልፉ። ታይቷል፣ ተቀባይነት አግኝቷል፣ በሂደት ላይ ነው፣ ተጠናቋል፣ ወይም ምክንያት በመግለጽ ውድቅ ያድርጉ።',
          'እሷ ማስተላለፉን ከፈቀደች ብቻ አጭር ማጠቃለያ ለሌላ አገልግሎት ያስተላልፉ።',
          'የጋራ የጉዳይ ሰሌዳውን ለማየት እንደ One Stop Centre ይግቡ። የጤና፣ የምክር፣ የሕግ እና የደህንነት ክፍሎች እያንዳንዳቸው እርዳታ ለተጠየቀባቸው ጉዳዮች ብቻ ይሰራሉ።'
        ],
        model: 'እንደ ጉዞ መተግበሪያ ነው። እሷ አንድ ጥያቄ ትልካለች፣ አገልግሎት ይቀበለዋል፣ እሷም እያንዳንዱን ደረጃ በ“የላክኳቸው መልዕክቶች” ውስጥ ታያለች። ደረጃዎቹ ታይቷል፣ ተቀባይነት አግኝቷል፣ በሂደት ላይ ነው፣ ተጠናቋል የሚሉት ናቸው። ይህም ተሳፋሪ ሾፌር ጉዞውን ሲቀበልና ሲደርስ እንደሚያይ ነው። የOne Stop Centre ሰሌዳ የኢትዮጵያን የOne Stop Centre ሞዴል ይከተላል። በአንድ ቦታ የጤና፣ የምክር፣ የሕግ እና የፖሊስ ድጋፍ በአንድ ጉዳይ ዙሪያ ይሰጣል።',
        note: 'ለሙከራ ብቻ። ሪፖርቶቹና አገልግሎቶቹ ምናባዊ ናቸው፣ እውነተኛ ድርጅቶች አይደሉም።'
      },
      hew: {
        title: 'ስለዚህ ገጽ: የጤና ማስፋፊያ ሰራተኛ',
        what: 'ለማህበረሰብ የጤና ማስፋፊያ ሰራተኞች የተዘጋጀ ገጽ ነው። አንዲት ሴት ብዙ ጊዜ መጀመሪያ የምትነግራቸው እነሱን ነው።',
        why: 'ሰራተኛዋ ስም ሳትጠቀም ጉብኝትን ትመዘግባለች። የዘፈቀደ ኮድና የክትትል ቀን ብቻ ትጽፋለች። በሰራተኛዋ ስልክ ላይ ሴቲቱን የሚለይ ምንም ነገር የለም። እንደገና መጥታ መጠየቅ ከፈለገች ኮዱን ይዛ ትቆያለች።',
        tryList: [
          'በዚህ ገጽ ግርጌ ባለው የሙከራ መግቢያ ይግቡ።',
          'በግል ክፍል የተደረገ ጉብኝት ይመዝግቡ። አስቸኳይ ጉብኝቶች ከ1 ቀን በኋላ ክትትል ያገኛሉ፣ ሌሎቹ ከ3 ቀን በኋላ።',
          'ቀናቸው የደረሰ ክትትሎችን በቀን ቅደም ተከተል ይመልከቱ። መዝገቦቹ ከ7 ቀናት በኋላ ይወገዳሉ።'
        ],
        model: 'የWHO የመጀመሪያ ድጋፍ መመሪያን (LIVES: ማዳመጥ፣ ፍላጎቶችን መጠየቅ፣ ማመን፣ ደህንነትን ማሻሻል፣ ድጋፍ መስጠት) እና የኢትዮጵያን የጤና ማስፋፊያ ፕሮግራም ይከተላል። በዚህ ፕሮግራም የታመኑ የማህበረሰብ ሰራተኞች ወደ ቤቶች ይጎበኛሉ። እንደ ጉዞ መተግበሪያ፣ እያንዳንዱ ጉብኝት ግልጽ የሚቀጥለው እርምጃና የሚፈጸምበት ጊዜ አለው።',
        note: 'ለሙከራ ብቻ። ጉብኝቶቹ ምናባዊ ናቸው። በEnglish፣ Amharic፣ Afaan Oromoo፣ Tigrinya እና Somali ይሰራል።'
      },
      register: {
        title: 'ስለዚህ ገጽ: የአጋር ምዝገባ',
        what: 'ድርጅቶች ወደ ዝርዝሩ የሚገቡበት ቦታ ነው። ክሊኒኮች፣ የሕግ ድጋፍ አገልግሎቶች፣ One Stop Centres፣ መጠለያዎች እና ደህንነታቸው የተጠበቁ ቦታዎች እዚህ ይመዘገባሉ።',
        why: 'ሴቶች የሚያዩት የተረጋገጡ ቦታዎችን ብቻ መሆን አለበት። አስተዳዳሪ ካጸደቀውና ስልክ ቁጥሩን ካረጋገጠ በኋላ ብቻ ቦታው በመተግበሪያዋ ውስጥ ይታያል። ሚስጥራዊነትን፣ ከማነጋገር በፊት ፈቃድ መጠየቅን እና የሰራተኞች ስልጠናን ከተቀበለ ብቻ ይታያል።',
        tryList: [
          'እንደ አንድ ቦታ ለማመልከት ቅጹን በምናባዊ መረጃ ይሙሉ።',
          'ከዚህ ገጽ ግርጌ ባለው የሙከራ መግቢያ ወደ Admin ትር ይግቡና ማመልከቻዎችን ያጽድቁ ወይም ውድቅ ያድርጉ።',
          'የእኛ በጎ ፈቃደኞች: የጸደቀ ድርጅት የተረጋገጡ በጎ ፈቃደኞችን በድርጅቱ ኮድ ይጨምራል። ግለሰቦች በቀጥታ አይመዘገቡም።'
        ],
        model: 'ሹፌሮች በጉዞ መተግበሪያ ላይ እንደሚመዘገቡ ነው። አንድ ቦታ ያመለክታል፣ አስተዳዳሪ ይመረምረዋል፣ የጸደቁ ቦታዎች ብቻ ለተሳፋሪዎች ይታያሉ፣ እዚህም ለሴቶች። በጎ ፈቃደኞች የሚቀላቀሉት በጸደቀ ድርጅት በኩል ብቻ ነው። ይህም አንድ የሹፌሮች ቡድን ለሹፌሮቹ ምስክር እንደሚሆን ነው።',
        note: 'ለሙከራ ብቻ። ቦታዎቹ ናሙና ናቸው፣ እውነተኛ አገልግሎቶች አይደሉም።'
      },
      ussd: {
        title: 'ስለዚህ ገጽ: USSD ሙከራ',
        what: 'መሠረታዊ ስልክ ያላቸውና ኢንተርኔት የሌላቸው ሴቶች የሚጠቀሙበት የስልክ ምናሌ ነው። እዚህ በማያ ላይ እንደ ስልክ ይታያል።',
        why: 'በኢትዮጵያ ብዙ ስልኮች የበይነመረብ ዳታ የላቸውም። USSD አጭር ኮድ በመደወል በማንኛውም ስልክ ይሰራል፣ በስልኩም ላይ መተግበሪያ አይተውም።',
        tryList: [
          ' *123# ይተይቡና Send ይጫኑ። ምናሌው ይከፈታል።',
          'ቋንቋ ይምረጡ። Amharic፣ Afaan Oromoo፣ Tigrinya፣ Somali ወይም English።',
          'በምናሌው ውስጥ ይቀጥሉ፣ የእርዳታ መስመሮችን ለማየትና የሪፈራል ኮድ ለማግኘት።'
        ],
        model: 'ሰዎች በየቀኑ እንደሚጠቀሙባቸው የሞባይል ገንዘብ ምናሌዎች ነው። አጭር ኮድ ይደውሉ፣ ቁጥሮችን ይምረጡ፣ ምንም ነገር መጫን አያስፈልግም፣ በስልኩም ላይ ምንም አይቀርም።',
        note: 'ሙከራ ነው። እውነተኛ አጭር ኮድ ለመጠቀም የEthio Telecom ፈቃድ ያስፈልጋል። ምንም አይላክም፣ ጥሪም አይደረግም።'
      }
    }
  },
  om: {
    labels: {
      what: 'Maal dha:',
      why: 'Maaliif as jira:',
      model: 'Moodeela hordofne:',
      tryHead: 'Maal yaalu dandeessu:',
      start: 'Jalqabi',
      map: 'Fuulonni hundi akkamitti wal qunnamu',
      open: 'Waa’ee fuula kanaa'
    },
    pages: {
      partner: {
        title: 'Waa’ee fuula kanaa: Sanduuqa ergaa tajaajila michuu',
        what: 'Sanduuqa ergaa hojjettoota tajaajila dubartiin filatteef. Tajaajila gargaarsa seeraa yookaan One Stop Centre ta’uu danda’a.',
        why: 'Appii kalaandarii keessatti ergaa dhuunfaa barreessiti. Ergaan sun bilbila ishee irratti icciitiin cufama, kanaaf tajaajilli isheen filatte qofa furtuu jecha icciitii hojjetaa browser kana keessatti hiikamuun banuu danda’a. Sarvariin barruu cufame qofa qabaata.',
        tryList: [
          'Tajaajila filadhu, achiis galmee yaalii fuula kanaa jala jiru fayyadamuun seeni.',
          'Gabaasa baniitii haala isaa jijjiiri: ilaalame, fudhatame, hojjetamaa jira, xumurame, yookaan sababaa ibsuun didi.',
          'Isheen dabarsuu yoo hayyamte qofa gabaabaatti tajaajila biraatti dabarsi.',
          'Gabatee dhimma waliinii ilaaluuf akka One Stop Centre seeni. Kutaan fayyaa, gorsaa, seeraa fi nageenyaa tokkoon tokkoon isaanii gargaarsa isheen gaafatte qofa irratti hojjetu.'
        ],
        model: 'Appii imala fakkaata. Isheen gaaffii tokko ergiti, tajaajilli tokko fudhata, isheenis tarkaanfii hunda “Ergaa ani erge” keessatti argiti: ilaalame, fudhatame, hojjetamaa jira, xumurame. Akka imaltuun konkolaachisaan fudhachuu fi ga’uu isaa arguuti. Gabateen One Stop Centre moodeela One Stop Centre Itoophiyaa hordofa: gargaarsi fayyaa, gorsaa, seeraa fi poolisii bakka tokko keessatti, dhimma tokko irratti kennama.',
        note: 'Yaalii qofa: gabaasota sobaa fi tajaajilota fakkeenyaa, dhaabbilee dhugaa miti.'
      },
      hew: {
        title: 'Waa’ee fuula kanaa: Hojjetaa babal’ina fayyaa',
        what: 'Fuula hojjettoota babal’ina fayyaa hawaasaatiif. Yeroo baay’ee dubartiin nama jalqabaa itti himtu isaan ta’u.',
        why: 'Hojjettuun maqaa malee daawwannaa galmeessiti: koodii carraan kenname tokko fi guyyaa hordoffii qofa. Bilbilli hojjetattuu wanti ishee adda baasu hin qabu. Yoo deebi’uu barbaadde koodii ishee harkatti qabatti.',
        tryList: [
          'Galmee yaalii fuula kanaa jala jiru fayyadamuun seeni.',
          'Daawwannaa kutaa dhuunfaa keessatti godhame galmeessi. Daawwannaan ariifachiisaa guyyaa 1 keessatti hordoffii qabaata, kan biraan guyyaa 3 keessatti.',
          'Hordoffii yeroo isaa ga’e guyyaa irratti tartiibessamee ilaali. Galmeen guyyaa 7 booda ni haqama.'
        ],
        model: 'Deeggarsa jalqabaa WHO (LIVES: Dhaggeeffadhu, Fedhii gaafadhu, Mirkaneessi, Nageenya fooyyessi, Deeggarsa kenni) fi Sagantaa Babal’ina Fayyaa Itoophiyaa hordofa. Sagantaa kana keessatti hojjettoonni hawaasaa amanamoon manneen ni daawwatu. Akka appii imalaa, daawwannaan hundi tarkaanfii itti aanu fi yeroo itti raawwatamu ifa qaba.',
        note: 'Yaalii qofa: daawwannaan hundi fakkeessaa dha. English, Amharic, Afaan Oromoo, Tigrinya fi Somali keessatti hojjeta.'
      },
      register: {
        title: 'Waa’ee fuula kanaa: Galmee tajaajila michuu',
        what: 'Iddoo dhaabbileen galmee tajaajilaa keessatti itti makaman: kilinika, gargaarsa seeraa, One Stop Centres, bakka dahumsaa fi iddoowwan nageenyaa.',
        why: 'Dubartoonni iddoowwan mirkanaa’an qofa arguu qabu. Bulchaan erga hayyamee fi lakkoofsa bilbilaa erga mirkaneessee booda qofa iddoon appii ishee keessatti mul’ata. Iccitii eeguu, qunnamuu dura hayyama gaafachuu fi leenjii hojjettootaa fudhachuu qaba.',
        tryList: [
          'Akka iddootti iyyadhu: unka odeeffannoo sobaan guuti.',
          'Galmee yaalii fuula kanaa jala jiru fayyadamuun caancala Admin baniitii iyyannoowwan hayyami yookaan didi.',
          'Namoonni fedhiidhaan gargaaran keenya: dhaabbanni hayyamame koodii dhaabbata isaatiin namoota fedhiidhaan gargaaran mirkanaa’an dabala. Namoonni dhuunfaa kallattiin hin galmaa’an.'
        ],
        model: 'Akka appii imalaa irratti konkolaachistoonni galmaa’an fakkaata. Iddoon iyyata, bulchaan ni sakatta’a, iddoowwan hayyamaman qofa imaltoota bira ga’u, as keessatti imaltoonni dubartoota. Namoonni fedhiidhaan gargaaran karaa dhaabbata hayyamameen qofa makamu, akkuma dhaabbanni konkolaachisummaa konkolaachistoota isaa mirkaneessutti.',
        note: 'Yaalii qofa: iddoowwan fakkeenyaa dha, tajaajilota dhugaa miti.'
      },
      ussd: {
        title: 'Waa’ee fuula kanaa: Yaalii USSD',
        what: 'Dubartoota bilbila salphaa qabanii interneetii hin qabneef menu bilbilaa dha. As irratti akka bilbila iskiriinii irra jiru fakkaatee mul’ata.',
        why: 'Bilbilli hedduun Itoophiyaa daataa hin qabu. USSD koodii gabaabaa bilbiluun bilbila kamiyyuu irratti hojjetti, appiis bilbila irratti hin dhiistu.',
        tryList: [
          '*123# barreessiitii Send tuqi, menichi banama.',
          'Afaan filadhu: Amharic, Afaan Oromoo, Tigrinya, Somali yookaan English.',
          'Menu keessa deemii sararoota gargaarsaa ilaali, koodii dabarsaa argadhu.'
        ],
        model: 'Akka menu maallaqa bilbilaa namoonni guyyaa guyyaan fayyadaman fakkaata: koodii gabaabaa bilbili, lakkoofsota filadhu, waan fe’amu hin jiru, bilbila irrattis homtuu hin hafu.',
        note: 'Yaalii dha: koodii gabaabaa dhugaa argachuuf hayyama Ethio Telecom barbaachisa. Homtuu hin ergamu, bilbilas hin godhamu.'
      }
    }
  },
  ti: {
    labels: {
      what: 'እንታይ እዩ:',
      why: 'ስለምንታይ ኣብዚ ኣሎ:',
      model: 'እቲ ዝተኸተልናዮ ሞዴል:',
      tryHead: 'ክትፍትንዎ እትኽእሉ:',
      start: 'ጀምር',
      map: 'ኩሎም ገጻት ብኸመይ ይተሓሓዙ',
      open: 'ብዛዕባ እዚ ገጽ'
    },
    pages: {
      partner: {
        title: 'ብዛዕባ እዚ ገጽ: ናይ መሻርኽቲ መልእኽቲ ሳጹን',
        what: 'ኣንዲት ሰበይቲ ዝመረጸቶ ኣገልግሎት ሰራሕተኛታት ዝጥቀሙሉ መልእኽቲ ሳጹን እዩ። ናይ ሕጊ ሓገዝ ኣገልግሎት ወይ One Stop Centre ክኸውን ይኽእል።',
        why: 'ኣብ ናይ ካሌንደር መተግበሪ ናይ ብሕቲ መልእኽቲ ትጽሕፍ። እቲ መልእኽቲ ኣብ ስልካ ብምስጢር ይተሓዝ፣ ስለዚ እቲ ዝመረጸቶ ኣገልግሎት ጥራይ ብናይ ሰራሕተኛ መሕለፊ ቃል ኣብዚ መርበብ ሓበሬታ ዝኽፈት መፍትሕ ክኸፍቶ ይኽእል። ሰርቨር ዝተዓጽወ ጽሑፍ ጥራይ ይሕዝ።',
        tryList: [
          'ኣገልግሎት ምረጽ፣ ድሕሪኡ ኣብ ታሕቲ እዚ ገጽ ዘሎ ናይ ሙከራ መእተዊ ተጠቒምካ እቶ።',
          'ሪፖርት ክፈትን ኩነታቱ ኣሰጋግር። ተራእዩ፣ ተቐቢሉ፣ ኣብ ስራሕ ኣሎ፣ ተዛዚሙ፣ ወይ ምኽንያት ብምግላጽ ኣብዮ።',
          'ንሳ ምስግጋር እንተፈቒዳ ጥራይ ሓጺር ጽማቕ ናብ ካልእ ኣገልግሎት ስደድ።',
          'ናይ ሓባር ሰሌዳ ጉዳይ ንምርኣይ ከም One Stop Centre እቶ። ናይ ጥዕና፣ ምኽሪ፣ ሕጊን ድሕነትን ክፍልታት ነፍሲ ወከፎም ኣብ እቲ ንሳ ዝሓተተቶ ሓገዝ ጥራይ ይሰርሑ።'
        ],
        model: 'ከም ናይ ጉዕዞ መተግበሪ እዩ። ንሳ ሓደ ሕቶ ትልእኽ፣ ሓደ ኣገልግሎት ይቕበሎ፣ ንሳ ድማ ነፍሲ ወከፍ ደረጃ ኣብ “ዝለኣኽክዎ መልእኽትታት” ትርኢ። ደረጃታቱ ተራእዩ፣ ተቐቢሉ፣ ኣብ ስራሕ ኣሎ፣ ተዛዚሙ ዝብሉ እዮም። ተሳፋሪ ሹፌር ሕቶኡ ከም ዝተቐበሎን ከም ዝበጽሐን ከም ዝርኢ እዩ። ናይ One Stop Centre ሰሌዳ ሞዴል One Stop Centre ኢትዮጵያ ይኽተል። ናይ ጥዕና፣ ምኽሪ፣ ሕጊን ፖሊስን ሓገዝ ኣብ ሓደ ቦታን ኣብ ሓደ ጉዳይን ይህብ።',
        note: 'ንሙከራ ጥራይ። ሪፖርታትን ኣገልግሎታትን ምናባዊ እዮም፣ ናይ ሓቂ ውድባት ኣይኮኑን።'
      },
      hew: {
        title: 'ብዛዕባ እዚ ገጽ: ሰራሕተኛ ምስፍሕፋሕ ጥዕና',
        what: 'ንሰራሕተኛታት ምስፍሕፋሕ ጥዕና ማሕበረሰብ ዝተዳለወ ገጽ እዩ። ብዙሕ ግዜ ሰበይቲ መጀመርታ እትነግሮም ሰባት እዮም።',
        why: 'እታ ሰራሕተኛ ብዘይ ስም ምብጻሕ ትምዝግብ። ብዘይ ፍሉይ ኣገባብ ዝተመርጸ ኮድን ናይ ክትትል ዕለትን ጥራይ። ኣብ ስልኪ እታ ሰራሕተኛ ንእኣ ከለሊ ዝኽእል ነገር የለን። እንደገና ክትመጽእ እንተደለየት እቲ ኮድ ኣብ ኢዳ ትሕዝ።',
        tryList: [
          'ኣብ ታሕቲ እዚ ገጽ ዘሎ ናይ ሙከራ መእተዊ ተጠቒምካ እቶ።',
          'ኣብ ብሕታዊ ክፍሊ ዝተኻየደ ምብጻሕ መዝግብ። ህጹጽ ምብጻሕ ድሕሪ 1 መዓልቲ ክትትል ይግበረሉ፣ ካልኦት ድማ ድሕሪ 3 መዓልቲ።',
          'ዕለቶም ዝበጽሐ ክትትላት ብዕለት ተሰሪዖም ርአ። መዝገባት ድሕሪ 7 መዓልቲ ይውዳእ።'
        ],
        model: 'ናይ WHO ቀዳማይ ደገፍ (LIVES: ስማዕ፣ ብዛዕባ ድሌታት ሕተት፣ ኣረጋግጽ፣ ድሕነት ኣመሓይሽ፣ ደግፍ) ከምኡውን ናይ ኢትዮጵያ መደብ ምስፍሕፋሕ ጥዕና ይኽተል። ኣብዚ መደብ እሙናት ሰራሕተኛታት ማሕበረሰብ ናብ ኣባይቲ ይበጽሑ። ከም ናይ ጉዕዞ መተግበሪ፣ ነፍሲ ወከፍ ምብጻሕ ንጹር ዝቕጽል ስጉምትን ናይ ግዜ ገደብን ኣለዎ።',
        note: 'ንሙከራ ጥራይ። ምብጻሓት ምናባዊ እዮም። ብEnglish፣ Amharic፣ Afaan Oromoo፣ Tigrinyaን Somaliን ይሰርሕ።'
      },
      register: {
        title: 'ብዛዕባ እዚ ገጽ: ምዝገባ መሻርኽቲ',
        what: 'ውድባት ኣብ ዝርዝር ኣገልግሎት ዝጽንበሩሉ ቦታ እዩ። ክሊኒካት፣ ናይ ሕጊ ሓገዝ፣ One Stop Centres፣ መዕቆቢታትን ውሑሳት ቦታታትን።',
        why: 'ደቂ ኣንስትዮ ዝተረጋገጹ ቦታታት ጥራይ ክርእያ ኣለወን። ሓደ ቦታ ኣድሚን ምስ ኣጽደቖን ቁጽሪ ስልኪ ምስ ኣረጋገጾን ጥራይ ኣብ መተግበሪኣ ይርአ። ሚስጢራዊነት፣ ቅድሚ ርክብ ፍቓድ ምሕታትን ስልጠና ሰራሕተኛታትን እንተተቐቢሉ ጥራይ።',
        tryList: [
          'ከም ሓደ ቦታ ኣመልክት። ነቲ ቅጥዒ ብምናባዊ ዝርዝር ሓበሬታ ምላእ።',
          'ኣብ ታሕቲ እዚ ገጽ ዘሎ ናይ ሙከራ መእተዊ ተጠቒምካ ናብ Admin ትር እቶ፣ ኣመልካቲታት ኣጽድቕ ወይ ኣብዮም።',
          'በገዛእ ፍቓዶም ዝሕግዙ ሰባትና: ዝተፈቕደሉ ውድብ ብኮድ ውድቡ ዝተረጋገጹ በገዛእ ፍቓዶም ዝሕግዙ ይውስኽ። ውልቀ ሰባት ብቐጥታ ኣይምዝገቡን።'
        ],
        model: 'ከም ሹፌራት ኣብ ናይ ጉዕዞ መተግበሪ ዝምዝገቡ እዩ። ቦታ የመልክት፣ ኣድሚን ይምርምሮ፣ ዝተፈቕደሎም ቦታታት ጥራይ ናብ ተሳፈርቲ ይበጽሑ፣ ኣብዚ እቶም ደቂ ኣንስትዮ እየን። በገዛእ ፍቓዶም ዝሕግዙ ሰባት ብዝተፈቕደሉ ውድብ ጥራይ ይጽንበሩ፣ ከምቲ ናይ ሹፌራት ኩባንያ ንሹፌራቱ ዝምስክር።',
        note: 'ንሙከራ ጥራይ። ቦታታት ናሙና እዮም፣ ናይ ሓቂ ኣገልግሎታት ኣይኮኑን።'
      },
      ussd: {
        title: 'ብዛዕባ እዚ ገጽ: ናይ USSD መርኣያ',
        what: 'መሰረታዊ ስልኪን ኢንተርነት ዘይብለን ደቂ ኣንስትዮ ዝጥቀማሉ ናይ ስልኪ ምርጫ ማሕደር እዩ። ኣብዚ ኣብ ስክሪን ከም ስልኪ ተሰኒዱ ይርአ።',
        why: 'ብዙሓት ስልክታት ኣብ ኢትዮጵያ ዳታ የብሎምን። USSD ሓጺር ኮድ ብምድዋል ኣብ ዝኾነ ስልኪ ይሰርሕ፣ ኣብቲ ስልኪ ድማ መተግበሪ ኣይገድፍን።',
        tryList: [
          '*123# ጽሓፍን Send ጠውቕን እቲ ምርጫ ማሕደር ክኽፈት።',
          'ቋንቋ ምረጽ። Amharic፣ Afaan Oromoo፣ Tigrinya፣ Somali ወይ English።',
          'ኣብቲ ምርጫ ማሕደር ቀጽል፣ መስመራት ሓገዝ ርአን ኮድ ሪፈራል ርኸብን።'
        ],
        model: 'ከምቲ ሰባት ኩሉ ግዜ ዝጥቀሙሉ ናይ ሞባይል ገንዘብ ምርጫ ማሕደር እዩ። ሓጺር ኮድ ደውል፣ ቁጽርታት ምረጽ፣ ዝተኸላ ነገር የለን፣ ኣብ ስልኪ ዝተርፍ ነገር የለን።',
        note: 'መርኣያ እዩ። ናይ ሓቂ ሓጺር ኮድ ንምጥቃም ፍቓድ Ethio Telecom የድሊ። ምንም ኣይለኣኽን፣ ጻውዒት እውን ኣይግበርን።'
      }
    }
  },
  so: {
    labels: {
      what: 'Waa maxay:',
      why: 'Sababta uu halkan u yaal:',
      model: 'Qaabka aan raacnay:',
      tryHead: 'Waxaad tijaabin kartaa:',
      start: 'Bilow',
      map: 'Sida ay dhammaan bogaggu isugu xirmaan',
      open: 'Ku saabsan boggan'
    },
    pages: {
      partner: {
        title: 'Ku saabsan boggan: Sanduuqa farriimaha lammaanaha',
        what: 'Sanduuqa farriimaha ee shaqaalaha adeeg ay haweeneydu dooratay: adeeg gargaar sharci ama One Stop Centre.',
        why: 'Abka kalandarka ayay ku qortaa farriin gaar ah. Farriinta waxaa lagu sirgeliyaa taleefankeeda, sidaas darteed adeegga ay dooratay oo keliya ayaa furi kara, isagoo adeegsanaya furaha uu furayo erayga sirta ah ee shaqaalaha ee biraawsarkan. Adeeguhu wuxuu hayaa oo keliya qoraal xiran.',
        tryList: [
          'Dooro adeeg, dabadeed ku soo gal xogta demo ee ku taal gunta boggan.',
          'Fur warbixin oo u gudbi marxaladaha: la arkay, la aqbalay, socda, la dhammeeyay, ama diid sabab la socota.',
          'U gudbi soo koobid gaaban adeeg kale, keliya marka ay oggolaatay gudbinta.',
          'U gal One Stop Centre si aad u aragto looxa kiisaska la wadaago: caafimaad, la talin, sharci iyo amni, mid kastana wuxuu ka shaqeeyaa oo keliya caawimada ay codsatay.'
        ],
        model: 'Waxay la mid tahay abka gaadiidka. Hal codsi ayay dirtaa, adeeg ayaa aqbala, iyaduna waxay aragtaa marxalad kasta gudaha “Farriimihii aan diray”: la arkay, la aqbalay, socda, la dhammeeyay. Sida rakaabku u arko darawal aqbalaya oo imanaya. Looxa One Stop Centre wuxuu raacaa qaabka One Stop Centre ee Itoobiya: caafimaad, la talin, sharci iyo caawimada booliiska oo hal meel ah, kuna saabsan hal kiis.',
        note: 'Demo keliya: warbixino male awaal ah iyo adeegyo tusaale ah, ma aha ururro dhab ah.'
      },
      hew: {
        title: 'Ku saabsan boggan: Shaqaalaha fidinta caafimaadka',
        what: 'Bog loogu talagalay shaqaalaha fidinta caafimaadka bulshada, kuwaas oo badanaa ah qofka ugu horreeya ee haweeneydu u sheegto.',
        why: 'Shaqaaluhu waxay diiwaangelisaa booqasho magacyo la’aan: koodh nasiib ah iyo taariikh dabagal oo keliya. Wax ku jira taleefanka shaqaalaha ma tilmaami karo haweeneyda, waxayna haysataa koodhka haddii ay rabto inay soo noqoto.',
        tryList: [
          'Ku soo gal xogta demo ee gunta boggan.',
          'Diiwaangeli booqasho ka dhacday qol gaar ah. Booqashooyinka degdegga ahi waxay helaan dabagal 1 maalin gudaheed, kuwa kalena 3 maalmood gudaheed.',
          'Eeg dabagalka waqtigiisu yimid, kuna kala horreeya taariikhda. Diiwaannadu waxay dhammaadaan 7 maalmood ka dib.'
        ],
        model: 'Waxay raacdaa taageerada koowaad ee WHO (LIVES: Dhegayso, Weydii baahiyaha, Xaqiiji, Hagaaji badbaadada, Taageer) iyo Barnaamijka Fidinta Caafimaadka Itoobiya, halkaas oo shaqaalaha bulshada ee la aamini karo ay guryaha booqdaan. Sida abka gaadiidka, booqasho kastaa waxay leedahay tallaabada xigta iyo waqtiga la qabanayo.',
        note: 'Demo keliya: booqashooyin male awaal ah. Waxay ku shaqaysaa English, Amharic, Afaan Oromoo, Tigrinya iyo Somali.'
      },
      register: {
        title: 'Ku saabsan boggan: Diiwaangelinta lammaanaha',
        what: 'Meesha ay ururradu kaga biiraan liiska adeegyada: xarumo caafimaad, gargaar sharci, One Stop Centres, hoy iyo goobo ammaan ah.',
        why: 'Haweenku waa inay arkaan oo keliya goobo la hubiyey. Goobtu waxay ka muuqataa abkeeda marka maamule ansixiyo oo hubiyo lambarka taleefanka, isla markaana ay oggolaato ilaalinta sirta, oggolaanshaha ka hor xiriirka iyo tababarka shaqaalaha.',
        tryList: [
          'Codso inaad noqoto goob adeeg: foomka ku buuxi xog male awaal ah.',
          'Fur qaybta Admin adigoo adeegsanaya xogta demo ee gunta boggan, dabadeed ansixi ama diid codsiyada.',
          'Tabaruceyaashayada: urur la ansixiyey ayaa ku dara tabaruceyaal la hubiyey isagoo adeegsanaya koodhka ururka. Qof keli ahi si toos ah iskama diiwaangelin karo.'
        ],
        model: 'Waxay la mid tahay abka gaadiidka oo darawallo iska diiwaangeliyaan: goob ayaa codsata, maamule ayaa hubiya, goobaha la ansixiyey oo keliya ayaa gaara rakaabka, halkan haweenka. Tabaruceyaashu waxay ku biiraan urur la ansixiyey oo keliya, sida shirkad gaadiid ay darawalladeeda u dammaanad qaaddo.',
        note: 'Demo keliya: goobo tusaale ah, ma aha adeegyo dhab ah.'
      },
      ussd: {
        title: 'Ku saabsan boggan: Tijaabada USSD',
        what: 'Liis taleefan oo loogu talagalay haweenka haysta taleefan aasaasi ah oo aan internet lahayn, halkan loogu muujiyey taleefan shaashadda saaran.',
        why: 'Taleefanno badan oo Itoobiya ku yaal ma laha internet. USSD wuxuu ka shaqeeyaa taleefan kasta marka la garaaco koodh gaaban, mana reebo ab taleefanka ku jira.',
        tryList: [
          'Qor *123# oo riix Send si aad u furto liiska.',
          'Dooro luqad: Amharic, Afaan Oromoo, Tigrinya, Somali ama English.',
          'Raac liiska si aad u aragto khadadka caawimada oo aad u hesho koodh gudbin.'
        ],
        model: 'Waxay la mid tahay liisaska lacagta moobilka ee dadku maalin kasta isticmaalaan: garaac koodh gaaban, dooro tirooyin, waxba lama rakibayo, waxna taleefanka kuma harayo.',
        note: 'Tusaale tijaabo ah: koodh gaaban oo dhab ah wuxuu u baahan yahay ruqsadda Ethio Telecom. Waxba lama diro, wicitaanna lama sameeyo.'
      }
    }
  }
};
