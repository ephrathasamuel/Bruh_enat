import { ABOUT_WORDS } from './about-i18n';
import { savedAssistLang } from '../shell/assist';
// "About this page" window for the staff pages (owner 5 Dec): what the page is, why it is part of the system, and what
// a visitor can try. Opens on each visit, then from the "About this page" button. Never used on her calendar app:
// an explanation there would give the disguise away.
export interface AboutText { title: string; what: string; why: string; tryList: string[]; model: string; note: string }

const TEXT: Record<'partner' | 'hew' | 'register' | 'ussd', AboutText> = {
  partner: {
    title: 'About this page: Partner inbox',
    what: 'The inbox for staff at a service a woman chose: a legal aid service or a One Stop Centre.',
    why: 'In the calendar app she writes a private message. It is encrypted on her phone, so only the service she picked can open it, using a key unlocked by the staff password in this browser. The server only ever holds locked text.',
    tryList: [
      'Choose a service, then sign in with a demo login from the bottom of this page.',
      'Open a report and move it along: seen, accepted, in progress, done, or decline with a reason.',
      'Forward a short summary to another service, only when she allowed forwarding.',
      'Sign in as the One Stop Centre to see the shared case board: health, counselling, legal and safety desks, each working only on help she asked for.',
    ],
    model: 'Like a ride app. She sends one request, a service accepts it, and she sees each step (seen, accepted, in progress, done) in “Messages I sent”, the way a rider sees a driver accept and arrive. The One Stop Centre board follows Ethiopia’s One Stop Centre model: health, counselling, legal and police help in one place, around one case.',
    note: 'Demo only: fictional reports and sample services, not real organisations.',
  },
  hew: {
    title: 'About this page: Health extension worker',
    what: 'A page for community health extension workers, who often are the first person a woman tells.',
    why: 'The worker records a visit without names: only a random code and a follow up date. Nothing on the worker’s phone can point to her, and she keeps the code if she wants to come back.',
    tryList: [
      'Sign in with the demo login at the bottom of this page.',
      'Record a visit held in a private room. Urgent visits get a follow up in 1 day, others in 3 days.',
      'See the follow ups that are due, ordered by date. Records end after 7 days.',
    ],
    model: 'WHO first line support (LIVES: Listen, Inquire about needs, Validate, Enhance safety, Support) and Ethiopia’s Health Extension Programme, where trusted community workers visit homes. Like a ride app, every visit has a clear next step and a due time.',
    note: 'Demo only: fictional visits. Works in English, Amharic, Afaan Oromoo, Tigrinya and Somali.',
  },
  register: {
    title: 'About this page: Partner registration',
    what: 'Where organisations join the directory: clinics, legal aid, One Stop Centres, shelters and safe points.',
    why: 'Women should only see places that are checked. A place shows in her app only after an admin approves it and checks the phone number, and only if it agrees to confidentiality, consent before contact, and staff training.',
    tryList: [
      'Apply as a place: fill the form with fictional details.',
      'Open the Admin tab with the demo login at the bottom of this page and approve or reject applications.',
      'Our volunteers: an approved organisation adds vetted volunteers with its organisation code. Individuals never register directly.',
    ],
    model: 'Like a ride app signing up drivers: a place applies, an admin checks it, and only approved places reach riders, here women. Volunteers join only through an approved organisation, the way a fleet vouches for its drivers.',
    note: 'Demo only: sample places, not real services.',
  },
  ussd: {
    title: 'About this page: USSD prototype',
    what: 'A phone menu for women with a basic phone and no internet, shown here as a phone on screen.',
    why: 'Many phones in Ethiopia have no data. USSD works on any phone by dialing a short code, and leaves no app on the phone.',
    tryList: [
      'Type *123# and press Send to open the menu.',
      'Pick a language: Amharic, Afaan Oromoo, Tigrinya, Somali or English.',
      'Walk the menu to see help lines and get a referral code.',
    ],
    model: 'Like the mobile money menus people already use every day: dial a short code, pick numbers, nothing to install and nothing left on the phone.',
    note: 'Prototype: a real short code needs an Ethio Telecom licence. Nothing is sent and no calls are made.',
  },
};

type AboutLang = 'en' | 'am' | 'om' | 'ti' | 'so';
type Labels = { what: string; why: string; model: string; tryHead: string; start: string; map: string; open: string };
const EN_LABELS: Labels = { what: 'What it is:', why: 'Why it is here:', model: 'Model we followed:', tryHead: 'What you can try:', start: 'Start', map: 'How everything connects (all pages)', open: 'About this page' };
let fill: ((l: AboutLang) => void) | null = null;
/** Pages call this when their language changes (owner 6 Dec: every page in 5 languages). */
export function setAboutLang(l: string): void { fill?.(l as AboutLang); }

export function mountAbout(page: keyof typeof TEXT): void {
  const dialog = document.createElement('dialog');
  dialog.className = 'about-dialog';
  dialog.setAttribute('aria-labelledby', 'about-title');
  const open = document.createElement('button');
  open.type = 'button'; open.className = 'about-open';
  open.addEventListener('click', () => dialog.showModal());
  fill = (l) => {
    const tr = l === 'en' ? undefined : ABOUT_WORDS[l];
    const text: AboutText = { ...TEXT[page], ...(tr?.pages?.[page] ?? {}) };
    const lab: Labels = { ...EN_LABELS, ...(tr?.labels ?? {}) };
    dialog.lang = l; open.lang = l;
    const h = document.createElement('h2'); h.id = 'about-title'; h.textContent = text.title;
    const para = (label: string, body: string) => {
      const p = document.createElement('p'); const b = document.createElement('strong'); b.textContent = label + ' ';
      p.append(b, body); return p;
    };
    const tryHead = document.createElement('p'); const tb = document.createElement('strong'); tb.textContent = lab.tryHead; tryHead.append(tb);
    const list = document.createElement('ul'); text.tryList.forEach((item) => { const li = document.createElement('li'); li.textContent = item; list.append(li); });
    const note = document.createElement('p'); note.className = 'about-note'; note.textContent = text.note;
    const close = document.createElement('button'); close.type = 'button'; close.className = 'about-close'; close.textContent = lab.start;
    close.addEventListener('click', () => dialog.close());
    const map = document.createElement('p'); const link = document.createElement('a');
    link.href = '/guide.html'; link.textContent = lab.map; map.append(link);
    dialog.replaceChildren(h, para(lab.what, text.what), para(lab.why, text.why), para(lab.model, text.model), tryHead, list, note, map, close);
    open.textContent = lab.open;
  };
  let first: AboutLang = 'en';
  try { const s = savedAssistLang(); if (s) first = s; } catch { /* English */ }
  fill(first);
  document.body.append(dialog);
  document.body.prepend(open);
  dialog.showModal(); // every visit; nothing is stored (AGENTS.md rule 3)
}
