# Browser tests

Run against the dev server or the live link:

    BASE_URL=https://<live link> node e2e/e2e.cjs

Needs playwright-core (set PW_CORE to its path if it is not installed here) and Microsoft Edge.
Screenshots go to e2e/out/ (do not commit them). Use synthetic data only, also on the live link.
Scripts: e2e (her full path), online (photos or messages online), ussd-contact, reg (registration), partner-live, hew, plan, sweep2 (5 languages x sizes x themes, overflow and JS errors).
The logins they use are the demo accounts of the build (see agent-board/KIT/TESTS.md).
