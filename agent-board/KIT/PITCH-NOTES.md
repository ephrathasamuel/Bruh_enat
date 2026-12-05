# Pitch notes (refreshed 4 Dec night for 5 Dec)

Name in the pitch: **Ye Enat Ekif**. Name on the phone: **ቀን መቁጠሪያ / Calendar ET**. Track 01.
Submissions are private, so the disguise may be shown in the video and deck. Never name the cover in public posts.
Sources: STRATEGY.md (v3.4 business), research/HACKATHON-CRITERIA.md, research/gpt-judge-simulation.md, agent-board/LOG.md.

## One line
A calendar that works like any calendar, with a hidden safety space. She can get help now, find help near her offline, keep a plan, and send a confidential encrypted report to a service she chooses. We are a front door to the services, not a case database: we cannot read her report.

Other lines to use: "Ask where, never who." "Safety should be easy to reach, but hard to find." "Every ringing phone can carry 7711." "Nothing was hacked. Every leak was a design choice."

## The problem (25 points: impact)
* EDHS 2024 to 25: 31% of women faced partner violence; only 27% sought any help. Only 7% go to the police (UN Women, 16 Days 2026).
* She often shares a phone with the person who hurts her, or borrows one. About 6% of women own a smartphone (GSMA 2024 via Birr Metrics), so button phones and trusted people matter.
* One Stop Centres are mostly urban; rural women face distance and fear (GIZ).
* 5 Dec is Volunteers Day; 10 Dec is Human Rights Day (inside the 16 Days).

## Make the four rubric lines visible (say the rubric words)

**Safety, privacy, do no harm (30).** Say the trainer's five words: zero trace, end to end encryption, emergency camouflage, consent, protection against retaliation.
* Camouflage: a real Ethiopian calendar. PIN A shows a dull shopping list. PIN B never opens from the front pad; it opens only through a door inside the list.
* Vault: both layers encrypted in same size slots, so storage looks the same with or without a safety space. Wrong PINs take the same time.
* Quiet PIN: opens an ordinary diary and wipes the safety space.
* Zero trace: quick exit by button, Back, Shift three times, shake; locks on blur and after 60 s; Delete my space.
* Consent before every step; under 18 rule (Send stays off until a trusted adult or service is helping her).
* Honest words: "your messages app opens, you press send", never "sent" unless the server said so.

**Impact (25).** Routes to all four need areas (health, psychosocial, legal, safety); 991 and 7711 always first; 145+ sourced services by region; partner page shows referral, accept, decline. Fits MoWSA referral steps; services open the case in their own system (GBVIMS+ at 96 sites), we are the survivor chosen front door.

**Feasibility and inclusion (25).**
* Five languages: Amharic, Afaan Oromoo, Tigrinya, Af Soomaali, English (drafts, native check pending).
* Works offline after the first visit (service worker); the "Where do you want to go?" helper works with no internet.
* **Button phone USSD page**: same help in 2 to 3 key presses, 5 languages, 160 character screens, 30 s sessions. Needs a licensed short code from Ethio Telecom.
* Picture PINs for women who do not read numbers well; big buttons; dark mode.
* Near zero hosting; web app on any phone browser; no install needed.

**Innovation and execution (20).**
* Cryptographic disguise: two vaults that look identical, a hidden door inside the cover, a "pretend" path that never shows whether a second PIN exists.
* End to end encrypted report to ONE partner she picks; the server holds only ciphertext for 24 h.
* AI used safely: a closed offline helper that only opens screens, never writes advice or judges danger.
* About 100 automated tests, including safety rule tests that scan the code.

## New since the last notes (show these)
1. **My plan**: her trusted person, code word, safe place, things ready (ID, money, medicine...). Lives only in the encrypted vault.
2. **Send a message to my person**: one tap opens her own SMS app with the code word ready. She presses send. Nothing goes through our server.
3. **Loud sound**: a full screen alarm until she taps Stop; if the phone cannot play it, the screen says call 991 or 7711.
4. **Button phone USSD page**: the same help for women without a smartphone.
5. **"Where do you want to go?"**: an offline keyword helper in five languages. She types "near me" or an Amharic word and gets the right screen. Says plainly: a simple computer helper, no advice, talk to a person.
6. **Under 18 rule**: a gentle card (7711 free, 991 women and children unit) and Send stays off until a trusted adult or service is helping her.
7. Offline mode, Somali, Learn with pictures, stories and a breathing circle.

## Business and sustainability (mandatory, owner rule)
Headline slide: **"Free for her. Paid for by the institutions that owe her safety."** She never pays, is never sold to, is never exposed.
Five payers:
1. Grants for the pilot (UN Trust Fund USD 150k to 800k over 4 years via a nonprofit lead such as EWLA; WPHF Ethiopia; this prize).
2. Partner tool subscription: services pay for the inbox and verified status, never for survivor data (free for One Stop Centres and local groups; international NGOs pay).
3. **Anonymous reporting plug in for workplaces, universities and schools (owner idea, 5 Dec; main income).** Any company, school, university or other system adds it (embed script like our widget, Moodle link, later HR webhooks, USSD for staff without smartphones). Staff and students report anonymously: workplace sexual harassment, abuse, bullying, and unfair treatment such as being denied promotions, opportunities, pay or training because she is a woman. Rules from the research (research/biz-model/SCOREBOARD.md):
   * Reports go to an independent vetted partner (EWLA, an ombudsperson), never straight to the employer or HR who pays. Payment never buys her identity or the power to hide a report.
   * Two way anonymous inbox with a code, like our report flow. A login (SSO) is never called anonymous.
   * Promotion and pay reports show only totals, hidden for groups under 10 people (start guess, to be reviewed).
   * Flat yearly fee by size, never per report (estimates to validate): small up to 100 people 30k to 72k birr; 101 to 1,000 people 120k to 300k; large 400k to 900k; universities 180k to 600k per campus; local NGOs free or grant funded.
   * Law: the Labour Proclamation 1156/2019 bans sexual harassment and sex discrimination at work; schools have the Ministry's school GBV code of conduct; Personal Data Protection Proclamation 1321/2024 means data stays in Ethiopia. Do NOT say the law forces employers to buy a channel (all research agents found no such duty).
   * Pitch it as a pilot (one employer, one university), not as a built HR system.
4. Paid responder training (health extension workers, OSC staff, HR focal points, campus staff).
5. Sponsored ally ringback campaigns with Ethio Telecom, timed to the 16 Days.
Structure: a nonprofit holds the survivor app and the keys; a startup (Startup Proclamation 1396/2025, MiNT label) sells models 2 to 5 and funds the nonprofit.
Donations and sponsors (research round 2): grants and donations go through a registered partner (EWLA or another women's rights CSO) until we register; never into personal accounts. Sponsors: Safaricom Ethiopia Foundation first (already works with UNFPA on GBV support), Ethio Telecom CSR for SMS and USSD, Enat Bank (co organiser, post hackathon financing path with MiNT). First applications: WPHF Rapid Response Window through the partner, Tony Elumelu Foundation 2027 (about 1 Jan to 1 Mar, verify), UNICEF Venture Fund (rolling, needs a company), Digital Public Goods Alliance listing, AWS or Microsoft cloud credits. Closed already, do not cite: WPHF Ethiopia Round 3, UNFPA SafeTech Africa, EU CSO call, RWVL. Say "applying" or "aligned with", never "funded by".
Licence: AGPL v3 (all three research agents agree, owner and team still to confirm). Open code NGOs can audit, nobody can sell a closed copy; income from hosting, setup, training and support. A paid commercial licence later only if all three members sign who owns the code.
Rejected on safety: ads, freemium, any data sale (even "anonymised"), paid listings, a sponsor brand inside the safety space.
Proof: 7711 exists because Ethio Telecom and EWLA partnered; Bright Sky runs in 14 markets on telecom money; Safetipin is free for users and charges institutions.
Cost (estimates, quotes needed): one region pilot about 2.6M birr a year lean (USD 18k) up to about 13M birr (USD 86k) with staff, audit and contingency.
**The ask:** a 90 day service led pilot in Amhara next to GBVIMS+ sites with EWLA or a One Stop Centre; two signed service partners; MiNT incubation; one CSR sponsor; an independent safety audit.

## Feasibility table (one slide)
| Question | Answer |
|---|---|
| Who runs it | A nonprofit (app and keys) + partner services (their inbox) |
| What it costs | Hosting near zero; pilot 2.6M to 13M birr a year (estimate) |
| What already exists | 7711 line, 991, One Stop Centres, GBVIMS+ at 96 sites, Ethio Telecom USSD |
| What we need from partners | A licensed short code, two services that accept referrals, native and legal review |
| Tech | Web app, works offline, any phone browser; USSD for button phones |

## 3 minute demo script (owner drives, dev server port 5180, synthetic data, phone width window)
Prepare before: PIN A and PIN B already set; My plan filled with a made up person; one log entry; partner page logged in a second tab (`ewla.staff01` / `ewla-demo-01`); USSD page in a third tab.

| Time | Screen | Do | Say |
|---|---|---|---|
| 0:00 | Slide | | "31% of women here face partner violence. 27% ask for help. Often she shares her phone with him." |
| 0:20 | Calendar | Show the month, a holiday; type a wrong PIN | "This is a real Ethiopian calendar. A wrong PIN just shakes, the same every time." |
| 0:35 | PIN A list | Type PIN A | "If he makes her open it, he sees a shopping list. Nothing here points to anything else." |
| 0:50 | Door | Type PIN B in Add item, wait 6 s | "Only she knows the door. The safety space never opens from the front pad." |
| 1:00 | B home | Point at Breathe first, then Talk to someone now | "First a breath. Then 991 and 7711, always on top." |
| 1:10 | Send a message | Tap "Send a message to <name>" | "Her own SMS app opens with her code word. She presses send. We never send for her." |
| 1:20 | Loud sound | Tap, then tap to stop | "A loud sound if she needs people to come." |
| 1:30 | Where do you want to go | Type a word in Amharic, open Help near me | "An offline helper in five languages. It only opens pages, it never gives advice." |
| 1:45 | Report | Consent, Choose a service, pick EWLA (demo), Send, show the code | "She picks one service. The report is encrypted on her phone. We cannot read it." |
| 2:10 | Partner tab | Refresh inbox, open, decrypts, Accept | "Only this service's key opens it. After 24 hours the server copy is gone." |
| 2:25 | USSD tab | Dial, reach 7711 in two presses, switch to Tigrinya | "No smartphone? The same help on any button phone." |
| 2:40 | Quick exit | Shift three times (or Back) | "One move and she is back on the calendar." |
| 2:50 | Slide | | "Free for her, paid for by the institutions that owe her safety. Ask where, never who." |

If the live link breaks: switch to the laptop dev server build at the same step. Never improvise real names or stories.

## Honest "not yet verified" list (say it before judges ask)
* Translations in am, om, ti, so are drafts; native speakers still to check (list in agent-board/NATIVE-CHECK.md).
* Legal and health text is a draft until EWLA or a clinician reviews it.
* Only 7 services have checked numbers; area directory phones are shown only when verified, most are not yet.
* No usability test with women yet; planned 10 to 15 women in the pilot.
* Not yet tested on a real cheap phone (unlock time, shake, Airplane Mode, Amharic font).
* The report server runs on our laptop for the demo; it is not deployed. The silent alert to a trusted contact is designed and its server code tested, but not switched on.
* USSD is a simulator; a real short code needs a licence from Ethio Telecom.
* No recorded calming voices yet (planned: real women's voices with consent).
* Town coordinates and some office details still to confirm.
* Costs are estimates; partnerships (EWLA, MoWSA, GBVIMS+ handoff) are proposed, not signed.
* Any app can fail or be found: the disguise does not protect her if he forces her to open both.

## Top questions and answers
1. **Can you guarantee he will never find it?** No. We lower the risk: it looks like a calendar, the storage looks the same with or without the hidden space, wrong PINs behave the same, and there is a Quiet PIN that shows a diary and wipes the space. We tell her plainly that any app can be found.
2. **Why not send reports to the police or a central database?** Only 7% go to the police. She chooses one service; it opens the case in its own system (GBVIMS+). A central store of survivor data is a target.
3. **Why is this better than calling 7711?** It is not instead of 7711; 7711 is on every screen. It helps when she cannot talk out loud, when she needs to know where to go, or wants to prepare first.
4. **Women without smartphones or internet?** USSD on any button phone, offline mode after one visit, and trusted people (health workers, OSC staff) who carry a printed card.
5. **Where is the AI? Why no chatbot?** A chatbot can say something wrong to a woman in crisis. Our helper is closed: it only opens checked pages, in five languages, offline. A guarded conversational assistant is phase 2, with vetted cards only.
6. **Is the information accurate?** Numbers show only when checked and dated; everything else says "not yet checked". Legal and health text is marked draft until EWLA or a clinician reviews it.
7. **What about girls under 18?** A gentle card points to 7711 and the women and children unit at 991, and Send stays off until a trusted adult or a service is helping her.
8. **Have survivors tested it?** Not yet, and we never test with real stories. Next step: a usability test with 10 to 15 women through a partner service, synthetic scenarios only.
9. **How does it survive after the hackathon?** "Women use it free, always. Employers, universities and schools pay a yearly fee for the anonymous reporting plug in, setup, training and support. Sensitive reports go to an independent vetted partner, so payment never buys her identity or control over her report. Grants and donations through a registered women's organisation pay for languages and small organisations. We start with two pilots and grow only when safety and costs are covered."
11. **Isn't a workplace plug in scope creep?** It is the same safety core (encrypted report, consent, totals only) reaching women where they work and study, and it pays for the free app. Today it is a planned pilot, not built.
10. **Final judge question: "If he finds it, have you made her safer or only made her believe she is safe?"** We never promise it is undetectable. Every screen says the plain truth, 991 and 7711 are always one tap away, and Quiet PIN plus quick exit give her a way out.

## Deck outline (third member, 10 slides)
1 Title + one line · 2 Problem with the three numbers · 3 Who she is (shared phone, button phone) · 4 How it works (calendar, door, safety space) · 5 Safety by design (the five trainer words, consent points) · 6 Report to a chosen service (encryption diagram, 24 h) · 7 Inclusion (5 languages, offline, USSD, picture PINs) · 8 Business: "Free for her. Sustained by institutions." three columns: women (free) / institutions (plug in, yearly fee) / how it is paid (fees, grants, sponsors in kind); AGPL v3 · 9 Feasibility table + costs + the ask · 10 Honest "not yet verified" + team.

## Chat helper ask mode (owner decision 5 Dec)
* Slide line: "Ask mode answers only from our checked cards. It can make mistakes and does not replace professional help."
* Say: "Off by default. She sees what leaves the phone before her first question." Never say "private", "secure chat" or "Addis AI partner".
* Say what was tested: the 20 question check (e2e/chat-20.cjs) and which languages a native speaker reviewed. If a language was not reviewed, say so.
