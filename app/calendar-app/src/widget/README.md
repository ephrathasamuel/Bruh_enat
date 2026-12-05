# Learn widget (public awareness)

A small, neutral "Learn" panel that any website can add. Short lessons on respect, consent, fair chances,
calm talk, kindness online and being a good friend or neighbour, for men and women alike.
It says nothing about any other app and ends with two verified public help lines (7711, 991).

* Page: `learn-widget.html` (entry `src/widget/main.tsx`)
* Words: `app/content/awareness/{en,am,om,ti,so}.json`, structure in `app/content/awareness/index.json`
* Help lines: ids in `index.json` → phone from `app/content/services.json`, shown only if `verified: true`
* Tests: `src/widget/awareness.test.ts`

## Embed (two lines)

```html
<div id="aw-learn"></div>
<script src="https://HOST/learn-embed.js" data-lang="am" data-theme="light" async></script>
```

`learn-embed.js` puts a sandboxed iframe in `#aw-learn`. The iframe points to `learn-widget.html` on the same
origin as the script, with `loading="lazy"` and `referrerpolicy="no-referrer"`, and it grows or shrinks to fit.

| Script attribute | Values | Default |
| --- | --- | --- |
| `data-lang` | `en`, `am`, `om`, `ti`, `so` | `en` |
| `data-theme` | `light`, `dark`, `auto` (follows the device) | `auto` |
| `data-target` | a CSS selector for the box to fill | `#aw-learn` |

Plain iframe (no script) also works; give it a fixed height:

```html
<iframe src="https://HOST/learn-widget.html?lang=en&theme=auto" title="Learn"
  sandbox="allow-scripts" loading="lazy" referrerpolicy="no-referrer"
  style="width:100%;height:900px;border:0"></iframe>
```

Demo host page: `/embed-demo.html` (a pretend community news site, synthetic text).

## Query params of learn-widget.html

* `lang=en|am|om|ti|so` start language (people can change it in the widget)
* `theme=light|dark|auto`
* `embed=1` set by the embed script; the page then sends its height to the parent

## Hosting note (important)

With `sandbox="allow-scripts"` the frame has an opaque origin ("null"), so the browser loads the widget's module
scripts as cross origin requests. The server that hosts the widget must send
`Access-Control-Allow-Origin: *` for its static files (`/assets/*`, `learn-widget.html`). This is safe for public
files: there are no cookies or logins involved.

When the host page and the widget are on the **same origin** (for example `embed-demo.html` on the dev server),
the embed script adds `allow-same-origin` so the scripts load without that header. This gives nothing away: the
host already runs `learn-embed.js` from that same origin with full access. On any other origin the frame stays at
`sandbox="allow-scripts"` only (no forms, popups or top navigation).

## Height messages

The widget sends only `{ type: "aw-learn:height", height: <number> }` to `window.parent`. The embed script accepts
it only when `event.source` is its own iframe, `event.origin` is the widget origin or `"null"`, and the shape and
number are valid (clamped to 200 to 8000 px).

## Privacy

* No cookies, no localStorage or sessionStorage, no IndexedDB.
* No network requests except its own files (HTML, JS, CSS). No analytics, no fonts from other sites.
* Progress ("Done" marks, the reflection choice) lives in memory and is gone when the page closes.
* Reflection choices have no score and are never sent anywhere.
* No referrer is sent to the widget host.

## Accessibility

Headings per screen, `lang` on every text (falls back to English with `lang="en"` if a word is missing), visible
focus ring, 44 px targets, focus moves to the new heading or slide after each step, text contrast 6.3:1 or more,
fits 320 px wide, respects reduced motion and the device colour scheme.
