import { PageTools } from '../ui/PageTools';
import { STAFF_TOOL_WORDS } from '../ui/staff-tool-words';

// "How everything connects" (owner 5 Dec): one page that walks a visitor through every part of the system. Each card
// says who the part is for, what to try, and how it keeps running, so the plan reads as part of finding the way.
// Public page for visitors and partners; nothing about a real person, and never linked from her calendar.
interface Door { href: string; name: string; who: string; what: string; runs: string; login?: string }

const DOORS: Door[] = [
  {
    href: '/', name: 'Her app (calendar cover)', who: 'The woman',
    what: 'Looks like an Ethiopian calendar. Her PIN opens a private space: help lines, a safety plan, private messages to services, notes and evidence kept encrypted, money skills and short lessons.',
    runs: 'Free for every woman, always. No ads, no logos and no payments inside it, so nothing on her phone gives it away.',
    login: 'Steps to open her space are in the README: tap My notes 3 times, then set PIN A and PIN B.',
  },
  {
    href: '/partner.html', name: 'Partner inbox', who: 'Legal aid services and One Stop Centres',
    what: 'Receives the private messages she sends. Staff move each case along, and the One Stop Centre board shares one case across health, counselling, legal and safety desks.',
    runs: 'Offered to services as a yearly licence, usually paid through donor or government programmes, never by her.',
  },
  {
    href: '/hew.html', name: 'Health extension worker', who: 'Community health workers',
    what: 'Records a private visit with no names, only a code and a follow up date, in five languages.',
    runs: 'Offered to regional health bureaus for their health extension workers, as a pilot first.',
  },
  {
    href: '/register.html', name: 'Partner registration', who: 'Clinics, legal aid, shelters, safe points',
    what: 'Places apply, an admin checks them, and only approved places reach her directory.',
    runs: 'Free for places to join. Checking keeps her directory trustworthy.',
  },
  {
    href: '/ussd.html', name: 'USSD menu', who: 'Women with a basic phone',
    what: 'A dial code menu that works with no internet and leaves no app on the phone.',
    runs: 'Needs a short code from a telecom; a sponsor covers the cost of each session.',
  },
];

const NEXT = [
  {
    name: 'Anonymous reporting for schools and workplaces (built, demo)',
    text: 'Each university or employer gets its own code and private inbox. A student or worker reports without a name or phone number and keeps a code to check for replies; staff answer in the partner inbox. Try it: in her space open School or work report and use SCHOOL-DEMO-01 or WORK-DEMO-01. The organisation pays a yearly licence with training.',
  },
  {
    name: 'Her own money, with a bank',
    text: 'From her private space she can ask a bank women’s desk to call her, on a number and at a time she chooses. Savings first, in her name only, with no SMS alerts or statements sent home; small loans after the money lessons. The bank never learns about her reports. A natural partner is a bank that already serves women, such as Enat Bank (Credit Guarantee for Women, digital lending for women).',
  },
  {
    name: 'Courses: the basics stay free',
    text: 'Safety, rights and money basics are free forever. Extra courses on this area and on women’s money and business come from checked creators: they pay a 1,000 birr upload fee (waived for vetted women led groups and nonprofits) and keep 70% of net course income; the platform keeps 30%. Every course passes a safety review. She never pays inside her app: she opens a course with a seat code from an NGO, bank or employer, or bought on a neutral public site. Creators start on the registration page, tab Teach a course.',
  },
  {
    name: 'What other women did',
    text: 'Short true to life stories she can read: how a savings group helped, how legal aid worked. She can send her own story; it is reviewed and shown without names or places, with no replies or messages. (In the demo every story is fictional.)',
  },
];

const SELL: { name: string; who: string; price: string }[] = [
  { name: 'Institution licence: partner inbox, referral tools, service status', who: 'Universities, employers, NGOs, health bureaus', price: 'ETB 100,000 to 300,000 a year' },
  { name: 'Anonymous reporting for a school or workplace', who: 'Universities, colleges, factories, industrial parks', price: 'ETB 30,000 to 100,000 a year, added to a licence' },
  { name: 'Setup and staff training', who: 'Every new institution', price: 'ETB 50,000 to 150,000 once' },
  { name: 'Course marketplace', who: 'Trainers, colleges, banks, NGOs', price: '1,000 birr upload fee (waived for women led groups), 70% to the creator, 30% to us' },
  { name: 'Sponsored seats and USSD sessions', who: 'Enat Bank and other lenders (CSR), donors', price: 'Per seat or per session; no data about her is ever shared' },
];

const FACTS: { text: string; source: string; href: string }[] = [
  { text: '34% of ever married women aged 15 to 49 faced violence from a husband or partner.', source: 'EDHS 2016, UN Women analysis', href: 'https://africa.unwomen.org/en/digital-library/publications/2020/08/analysis-of-findings-on-violence-against-women-from-the-2016' },
  { text: '74 One Stop Centres were operating; 44 gave the full set of services.', source: 'UN Ethiopia results report 2024', href: 'https://ethiopia.un.org/sites/default/files/2024-05/United%20Nations%20Ethiopia%20Annual%20Results%20Report_Final.pdf' },
  { text: 'Over 40,000 health extension workers.', source: 'Ministry of Health', href: 'https://moh.gov.et/tig/node/93' },
  { text: '72 million active mobile users, but about 22% of people use the internet: basic phones and USSD matter.', source: 'Ethio Telecom 2025/26; DataReportal 2026', href: 'https://datareportal.com/reports/digital-2026-ethiopia' },
  { text: 'About 86,000 industrial park workers, around 80% of them women.', source: 'CMI 2024', href: 'https://www.cmi.no/publications/9476-improving-working-conditions-for-women-in-african-industrial-parks' },
];

export function GuidePage() {
  return (
    <main className="guide">
      <div className="staff-top"><h1>How everything connects</h1><PageTools words={STAFF_TOOL_WORDS.en} /></div>
      <p className="guide-lead">Ye Enat Ekif is one system with five doors. Pick the one you want to see; each card says who it is for, what to try, and how it keeps running.</p>

      <h2>The five pages</h2>
      <ul className="guide-doors">
        {DOORS.map((d) => (
          <li key={d.href} className="guide-card">
            <h3><a href={d.href}>{d.name}</a></h3>
            <p className="guide-who">For: {d.who}</p>
            <p>{d.what}</p>
            <p className="guide-runs"><strong>How it keeps running:</strong> {d.runs}</p>
            {d.login && <p className="guide-note">{d.login}</p>}
            <a className="guide-go" href={d.href}>Open {d.name.split(' (')[0]}</a>
          </li>
        ))}
      </ul>

      <h2>Where it goes next</h2>
      <ul className="guide-next">
        {NEXT.map((n) => <li key={n.name} className="guide-card"><h3>{n.name}</h3><p>{n.text}</p></li>)}
      </ul>

      <h2>What we sell</h2>
      <p>Her app stays free and unbranded forever. Money comes from institutions and partners. Planning prices from our research (Codex and Copilot, 6 Dec), to be tested in pilots.</p>
      <ul className="guide-doors">
        {SELL.map((x) => <li key={x.name} className="guide-card"><h3>{x.name}</h3><p>{x.who}</p><p><strong>{x.price}</strong></p></li>)}
      </ul>
      <p>With Enat Bank and lenders (Michu, Siinqee, VisionFund): she chooses to ask a women desk officer to call her; savings first, an account in her name only, no SMS alerts sent home. Nothing about her reports ever goes to a bank, employer or school.</p>

      <h2>Who keeps it free for her</h2>
      <ol className="guide-pay">
        <li><strong>Grants and programme contracts</strong> for the One Stop Centre inbox and a health worker pilot.</li>
        <li><strong>Yearly licences</strong> for employers and universities (anonymous reporting and training).</li>
        <li><strong>Sponsors</strong> such as banks, paying for course seats, USSD sessions and university licences.</li>
      </ol>
      <p className="guide-note">Early estimates of the paid market differ a lot with price, so a first pilot will set real prices. Women never pay.</p>

      <details className="guide-facts">
        <summary>The numbers behind it</summary>
        <ul>
          {FACTS.map((f) => <li key={f.text}>{f.text} <a href={f.href} rel="noreferrer">{f.source}</a></li>)}
        </ul>
      </details>
      <p className="guide-note">Demo with fictional data only. Every account, place and story here is made up.</p>
    </main>
  );
}
