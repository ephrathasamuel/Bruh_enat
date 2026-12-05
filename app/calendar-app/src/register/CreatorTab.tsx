// Teach a course (owner 6 Dec): creators put extra courses on the Learn page. Model from the research round
// (Codex and Copilot, 6 Dec): basics stay free; a small upload fee of 1,000 birr (waived for vetted women led and
// nonprofit creators); 70% of net course income to the creator, 30% to the platform, after payment fees and refunds;
// every course passes a safety review first. Demo: nothing is sent or stored, no payment is taken.
import { useState, type FormEvent } from 'react';
import { CREATOR_WORDS } from './extra-i18n';

type L = 'en' | 'am' | 'om' | 'ti' | 'so';
const EN = {
  heading: 'Teach a course on the Learn page',
  intro: 'Safety, rights and money basics are always free. You can add an extra course about this area or about women’s financial empowerment, and earn from it.',
  modelTitle: 'How it works',
  m1: 'Upload fee: 1,000 birr per course. Free for vetted women led groups and nonprofits.',
  m2: 'You keep 70% of the course income. The platform keeps 30%, after payment fees and refunds.',
  m3: 'Women can get free seats through NGO, bank and employer vouchers, so nobody is left out.',
  m4: 'Payments happen on a public site with a neutral name, never inside her app.',
  reviewTitle: 'Safety review before it goes live',
  r1: 'A safety expert, a legal reviewer and a money expert check it.',
  r2: 'No loans, no pyramid selling, no pressure, no phone numbers or outside links.',
  r3: 'Checked again every year. Anyone can report a course.',
  formTitle: 'Send your course for review (demo)',
  title: 'Course title', topic: 'Topic', language: 'Language', price: 'Price for one seat (birr)', about: 'What will she learn?',
  who: 'You are', individual: 'An individual trainer', group: 'A women led group or nonprofit', business: 'A college, bank or company',
  topics: { safety: 'Safety and rights', money: 'Saving and money', business: 'Starting a business', skills: 'Work skills' },
  send: 'Send for review', fee: 'Upload fee', waived: 'waived after checks', yours: 'You keep per seat sold',
  done: 'Demo: your course would now go to the safety review. Nothing was sent and nothing was paid.',
  need: 'Fill in the title, the topic and what she will learn.',
};
const AM: Partial<typeof EN> = {
  heading: 'በትምህርት ገጹ ላይ ኮርስ ያስተምሩ',
  intro: 'የደህንነት፣ የመብትና የገንዘብ መሠረታዊ ትምህርቶች ሁልጊዜ ነፃ ናቸው። ስለዚህ ጉዳይ ወይም ስለ ሴቶች የኢኮኖሚ አቅም ተጨማሪ ኮርስ አክለው ገቢ ማግኘት ይችላሉ።',
  modelTitle: 'እንዴት እንደሚሠራ',
  m1: 'የመጫኛ ክፍያ፦ ለአንድ ኮርስ 1,000 ብር። ለተረጋገጡ በሴቶች የሚመሩ ቡድኖችና ለትርፍ ያልተቋቋሙ ድርጅቶች ነፃ።',
  m2: 'ከኮርሱ ገቢ 70% የእርስዎ ነው። መድረኩ 30% ይወስዳል፣ የክፍያ ወጪና ተመላሽ ከተቀነሰ በኋላ።',
  m3: 'ሴቶች በድርጅት፣ በባንክና በአሠሪ ቫውቸር ነፃ መቀመጫ ያገኛሉ፤ ማንም አይቀርም።',
  m4: 'ክፍያ የሚፈጸመው ገለልተኛ ስም ባለው የሕዝብ ገጽ ላይ ነው፤ በእሷ መተግበሪያ ውስጥ በጭራሽ።',
  reviewTitle: 'ከመለቀቁ በፊት የደህንነት ግምገማ',
  r1: 'የደህንነት ባለሙያ፣ የሕግ ገምጋሚና የገንዘብ ባለሙያ ይፈትሹታል።',
  r2: 'ብድር፣ የፒራሚድ ሽያጭ፣ ጫና፣ ስልክ ቁጥር ወይም የውጭ አገናኝ አይፈቀድም።',
  r3: 'በየዓመቱ እንደገና ይፈተሻል። ማንም ሰው ኮርስን ሪፖርት ማድረግ ይችላል።',
  formTitle: 'ኮርስዎን ለግምገማ ይላኩ (ማሳያ)',
  title: 'የኮርስ ርዕስ', topic: 'ርዕሰ ጉዳይ', language: 'ቋንቋ', price: 'የአንድ መቀመጫ ዋጋ (ብር)', about: 'ምን ትማራለች?',
  who: 'እርስዎ', individual: 'ግለሰብ አሰልጣኝ', group: 'በሴቶች የሚመራ ቡድን ወይም ለትርፍ ያልተቋቋመ ድርጅት', business: 'ኮሌጅ፣ ባንክ ወይም ድርጅት',
  send: 'ለግምገማ ላክ', fee: 'የመጫኛ ክፍያ', waived: 'ከፍተሻ በኋላ ነፃ', yours: 'በተሸጠ መቀመጫ የእርስዎ ድርሻ',
  done: 'ማሳያ፦ ኮርስዎ አሁን ወደ ደህንነት ግምገማ ይሄድ ነበር። ምንም አልተላከም፣ ምንም አልተከፈለም።',
  need: 'ርዕሱን፣ ርዕሰ ጉዳዩንና የምትማረውን ይሙሉ።',
};
const FIELD = { autoComplete: 'off', autoCorrect: 'off', spellCheck: false } as const;

export function CreatorTab({ lang }: { lang: L }) {
  // Each language over English; topics merged one level down so a missing topic falls back to English (6 Dec).
  const extra = (lang === 'en' ? {} : CREATOR_WORDS[lang]) as Partial<typeof EN>;
  const w = { ...EN, ...(lang === 'am' ? AM : {}), ...extra, topics: { ...EN.topics, ...(extra.topics ?? {}) } };
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [about, setAbout] = useState('');
  const [price, setPrice] = useState('150');
  const [who, setWho] = useState<'individual' | 'group' | 'business'>('individual');
  const [msg, setMsg] = useState('');
  const seat = Math.max(0, Number(price) || 0);
  const send = (e: FormEvent) => { e.preventDefault(); setMsg(title.trim() && topic && about.trim() ? w.done : w.need); };
  return (
    <section className="card" style={{ display: 'grid', gap: 8 }}>
      <h2 style={{ margin: 0 }}>{w.heading}</h2>
      <p>{w.intro}</p>
      <h3>{w.modelTitle}</h3>
      <ul>{[w.m1, w.m2, w.m3, w.m4].map((x) => <li key={x}>{x}</li>)}</ul>
      <h3>{w.reviewTitle}</h3>
      <ul>{[w.r1, w.r2, w.r3].map((x) => <li key={x}>{x}</li>)}</ul>
      <h3>{w.formTitle}</h3>
      <form onSubmit={send} style={{ display: 'grid', gap: 6 }}>
        <label className="field-label" htmlFor="cr-title">{w.title}</label>
        <input id="cr-title" className="text-input wide" {...FIELD} value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} />
        <label className="field-label" htmlFor="cr-topic">{w.topic}</label>
        <select id="cr-topic" className="text-input wide" value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option value="">…</option>
          {Object.entries(w.topics).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <label className="field-label" htmlFor="cr-about">{w.about}</label>
        <textarea id="cr-about" className="text-input wide" {...FIELD} rows={3} maxLength={500} value={about} onChange={(e) => setAbout(e.target.value)} />
        <label className="field-label" htmlFor="cr-price">{w.price}</label>
        <input id="cr-price" className="text-input" inputMode="numeric" {...FIELD} value={price} maxLength={5} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ''))} />
        <fieldset><legend>{w.who}</legend>
          {(['individual', 'group', 'business'] as const).map((k) => (
            <label key={k} className="check"><input type="radio" name="cr-who" checked={who === k} onChange={() => setWho(k)} />{w[k]}</label>
          ))}
        </fieldset>
        <p className="muted-text">{w.fee}: {who === 'group' ? `0 birr (${w.waived})` : '1,000 birr'} · {w.yours}: {Math.round(seat * 0.7)} birr</p>
        <button type="submit" className="btn btn-primary" style={{ minHeight: 44 }}>{w.send}</button>
      </form>
      <p role="status">{msg}</p>
    </section>
  );
}
