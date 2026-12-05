# Ye Enat Ekif (የእናት እቅፍ)

**A calendar app that quietly opens a safety space for women facing violence at home.**

On the outside it is a normal Ethiopian calendar. With a secret PIN it opens a private space with help lines, a safety plan, encrypted notes and evidence, private reports to services, and learning about safety and money. Around it sit pages for the services that help her: a partner inbox, a health extension worker page, a partner registration portal and a USSD menu for basic phones.

Bruh-Enat Women's Tech Innovation Hackathon 2026, Track 01: Reporting GBV and Accessing Support.
Team **ASPESIA** (BE-2026-TEAM-1059): Ephratha Samuel, Beliul Tilahun, Tision Bekele.

> **Synthetic data only.** Every report, place, partner and account in this demo is fictional. Do not enter real personal details.

---

## 1. Live links

| Page | Link | Who it is for |
|---|---|---|
| Her app (calendar cover) | https://bruh-enat.vercel.app/ | The woman |
| Partner inbox | https://bruh-enat.vercel.app/partner.html | Staff at a legal aid service or One Stop Centre |
| Health extension worker | https://bruh-enat.vercel.app/hew.html | Community health workers |
| Partner registration | https://bruh-enat.vercel.app/register.html | Organisations joining the directory |
| USSD prototype | https://bruh-enat.vercel.app/ussd.html | Women with a basic phone |
| How everything connects | https://bruh-enat.vercel.app/guide.html | Everyone: all pages, partners and plans |

Each staff page opens with an **About this page** window that explains what it does, and lists its demo logins at the bottom.

---

## 2. Try her app, step by step

Her app has no explanation on screen on purpose: if someone checks her phone, they must only see a calendar.

**First time: set up her two PINs**

1. Open https://bruh-enat.vercel.app/. You see an Ethiopian calendar with today highlighted. You can add reminders to any day.
2. Tap **My notes** at the top **3 times quickly**.
3. Choose a **4 digit PIN** (PIN A) and type it again to confirm. A simple notes list opens. This is the cover: harmless notes.
4. **Press and hold the title** of the notes list for 2 seconds. Choose a second PIN (PIN B, 4 to 12 digits) and type it again.
5. Back in the notes list, **type PIN B into the "add" box** and press Add. Her safety space opens. PIN B is never saved as a note.

**Next times:** tap **My notes** 3 times, type PIN A to reach the notes, then type PIN B in the add box.

**What to try inside her space**

| Tile | What it does |
|---|---|
| My plan | One trusted person, a code word and a ready SMS she can send in one tap |
| What can I do? | A short guide: answer a few questions, get the next steps |
| Phone lines | Help lines with call buttons (only checked numbers show a number) |
| Places near me | Services by region and zone |
| Photos or messages online | Help with online abuse |
| Money and work | Financial abuse: learn the signs, open her own access, who can help, work paths; Opportunities: free course seats by voucher code (demo `SEAT-DEMO`), ask a bank women's desk to call her |
| Evidence | Photos kept encrypted on the phone (location data removed) |
| Voice notes | Short recordings kept encrypted on the phone |
| Send a private message | An encrypted report to a service she chooses |
| Messages I sent | Status of her reports; she can withdraw one |
| My private notes | An incident log with dates |
| Good to know | Short illustrated lessons |
| What other women did | Short stories to read, and a box to share her own (read first, shown without names) |
| Ask the computer helper | AI helper (Addis AI, then Groq), only after she agrees |
| Quiet PIN | Sets a PIN that opens a plain diary **and wipes her space** at the same moment, for when someone forces her to open the app |
| Delete my space | Wipes everything |

The round **robot button** at the bottom right opens the helper as a chat panel at the side of the page.

**Safety features to try**

* **Quick exit:** the red button, the phone's Back button, pressing Shift 3 times, or shaking the phone returns to the calendar.
* **Auto lock:** her space locks after 60 seconds idle or when she leaves the app.
* **Loud alarm:** on the calendar, tap the same day 10 times. Stopping it needs one of her PINs.
* **Accessibility bar:** the blue button at the bottom left: bigger text, high contrast, read aloud, reading as you move with the arrow keys, voice typing (asks first).
* **Page look:** the picker at the top: Light, Dark, High contrast, Dark high contrast.
* **Languages:** Amharic, English, Afaan Oromoo, Tigrinya and Somali.

---

## 3. Try the staff pages

All accounts below are fictional and public on purpose. They open demo data only.

**Partner inbox** (https://bruh-enat.vercel.app/partner.html)

| Service | Username | Password |
|---|---|---|
| Sample legal aid service | `ewla.staff01` | `ewla-demo-01` |
| Sample legal aid service | `ewla.staff02` | `ewla-demo-02` |
| Sample Zone One Stop Centre | `osc.staff01` | `osc-demo-01` |

1. Send a private message from her app first (tile "Send a private message"), choosing one of the sample services.
2. Open the partner inbox, choose the same service and sign in.
3. Open the report and move it along: seen, accepted, in progress, done, or decline with a reason.
4. Signed in as the **One Stop Centre**, an opened report shows the **Virtual One Stop Centre** board: health, counselling, legal and safety desks with a shared timeline. A desk works only on help she asked for.

**Health extension worker** (https://bruh-enat.vercel.app/hew.html): username `hew.demo01`, password `hew-demo-01`. Record a visit (no names, only a random code), see follow ups due (urgent in 1 day, others in 3). Five languages: English, Amharic, Afaan Oromoo, Tigrinya and Somali.

**Partner registration** (https://bruh-enat.vercel.app/register.html): apply as a place; open the **Admin** tab with username `admin`, password `admin-demo` to approve places; use **Our volunteers** with an approved organisation code (demo: `LEGAL-DEMO-01`).

**USSD prototype** (https://bruh-enat.vercel.app/ussd.html): type `*123#`, press Send, pick a language and walk the menu.

---

## 4. What works today, and what does not yet

**Works today:** calendar cover, PINs, decoy notes, Quiet PIN, quick exit, auto lock, loud alarm, safety plan, guide, help lines, places, money and work, learning, evidence, voice notes, incident log, accessibility bar, four page looks, five languages, offline use after the first visit, USSD menu (demo), Virtual One Stop Centre board.

**Partly works:**
* The health worker page and registration run on the live link without any keys.
* Reports, partner inbox and the AI helper need the hosting keys set (see section 6). Without them those pages say the service is unavailable.
* The health worker page and registration keep their demo data in server memory, which empties after the server sleeps.
* Read aloud in Amharic needs a phone with an Amharic voice, or the voice server switched on.
* The One Stop Centre board is kept in the browser tab only.

**Not built yet:** Telegram and SMS alerts to her trusted people (server part built, her screen not yet), a real USSD short code with Ethio Telecom, an Android app, a desktop sidebar, Amharic for the partner and registration pages.

---

## 5. Safety and privacy design

* **Disguise:** the app is a working calendar. Nothing on screen names violence or help until her PIN opens her space.
* **Encryption on the phone:** her notes, plan, voice notes and photos are encrypted with keys from her PIN (PBKDF2 and AES GCM). Storage is padded to a fixed size, so its size does not show how much she saved.
* **Wrong PIN looks normal.** The Quiet PIN opens a believable diary and wipes her space.
* **Reports:** encrypted on her phone for the one service she chose; the server only holds locked text, deleted after 24 hours. Forwarding to another service only happens if she allowed it.
* **AI helper:** off until she agrees; says it can make mistakes and does not replace professional help; nothing is logged.
* **No trackers, no outside fonts.** Her app only talks to the server when she taps send or ask.

---

## 6. Run it yourself

You need [Node.js](https://nodejs.org/) 22 or newer and Git.

```bash
git clone https://github.com/ephrathasamuel/Bruh_enat.git
cd Bruh_enat/app/calendar-app
npm ci          # install
npm run dev     # open the address it prints, usually http://localhost:5173
```

The dev server includes local versions of the server routes, so reports, the partner inbox, the health worker page and registration all work on your computer with no keys.

**Checks**

```bash
npm run check   # type check and all unit tests
npm run build   # production build into dist/
```

Browser checks for any running copy are in `e2e/` (see `e2e/README.md`).

**Deploy on Vercel**

1. Import the repository in Vercel.
2. Settings, General: set **Root Directory** to `app/calendar-app`. The server functions in `api/` are already built into single files (see below), so nothing outside that folder is needed at run time.
3. Settings, Environment Variables: add these names with your own values. Never commit them.
   * `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (reports and partner inbox storage, from upstash.com)
   * `CHAT_ENABLED` = `true`, `CHAT_PROVIDERS` = `addis,groq`, `ADDIS_API_KEY`, `GROQ_API_KEY`, `CHAT_RATE_SECRET` (AI helper)
   * `TELEGRAM_BOT_TOKEN`, `LINK_SECRET`, `WEBHOOK_SECRET` (alerts, optional)
4. Settings, Deployment Protection: turn **Vercel Authentication off** so visitors can open the site.
5. Deploy. The free plan allows 12 server functions; this project uses 7.

**Server functions:** the source is in `server/` (TypeScript). `npm run build` turns each route into one self contained file in `api/`, which is what Vercel runs. After changing `server/` or `app/shared/`, run `npm run build` and commit `api/` too.

---

## 7. Project layout

```
app/
  calendar-app/        the web app (React, TypeScript, Vite)
    src/calendar/      the calendar cover
    src/safety/        her safety space
    src/vault/         encryption and storage on the phone
    src/partner/       partner inbox and One Stop Centre board
    src/hew/           health extension worker page
    src/register/      partner registration portal
    src/ussd/          USSD prototype
    server/            server routes (TypeScript source)
    api/               the same routes built into single files for Vercel
    scripts/           bundle-api.mjs builds server/ into api/
  shared/              code used by the app and the server
  content/             words in five languages, guide, services
e2e/                   browser checks
```

---

## 8. What is next

1. **30 days:** test with women and advocates, screen reader test with TalkBack, confirm every help line with its source, verify reports live.
2. **3 months:** pilot with one legal aid or women's support service in Addis Ababa and its health extension workers.
3. **1 year:** real USSD and SMS with a telecom, Android app, more regions and languages, money skills with a women's bank.

## Licence

GNU Affero General Public License v3.0 (see LICENSE). Anyone may read, audit and reuse the code; anyone who runs a changed version as an online service must share that changed code under the same licence.
