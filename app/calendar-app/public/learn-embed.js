/*
 * Learn widget embed script. Plain JS, no dependencies, no cookies, no storage.
 * Host page:
 *   <div id="aw-learn"></div>
 *   <script src="https://HOST/learn-embed.js" data-lang="am" data-theme="light" async></script>
 * Optional: data-target="#some-id" to mount somewhere else.
 * It inserts a sandboxed iframe to learn-widget.html on the same origin as this script and
 * resizes it from a height message ({ type: "aw-learn:height", height: number }).
 */
(function () {
  'use strict';
  var LANGS = ['en', 'am', 'om', 'ti', 'so'];
  var THEMES = ['light', 'dark', 'auto'];
  // Accessible frame names only (not shown on screen); the widget text itself comes from its JSON files.
  var TITLES = { en: 'Learn', am: 'ይማሩ', om: 'Baradhu', ti: 'ተማሃሩ', so: 'Baro' };
  var MSG = 'aw-learn:height';

  var script = document.currentScript;
  if (!script) {
    var all = document.querySelectorAll('script[src*="learn-embed.js"]');
    script = all[all.length - 1];
  }
  if (!script || !script.src) return;

  var base = new URL(script.src, window.location.href);
  var widgetOrigin = base.origin;
  var lang = script.getAttribute('data-lang');
  if (LANGS.indexOf(lang) < 0) lang = 'en';
  var theme = script.getAttribute('data-theme');
  if (THEMES.indexOf(theme) < 0) theme = 'auto';
  var targetSel = script.getAttribute('data-target') || '#aw-learn';

  function mount() {
    var host = null;
    try { host = document.querySelector(targetSel); } catch (e) { host = null; }
    if (!host) {
      host = document.createElement('div');
      script.parentNode.insertBefore(host, script.nextSibling);
    }
    if (host.getAttribute('data-aw-mounted') === '1') return;
    host.setAttribute('data-aw-mounted', '1');

    var url = new URL('learn-widget.html', base);
    url.search = '';
    url.hash = '';
    url.searchParams.set('lang', lang);
    url.searchParams.set('theme', theme);
    url.searchParams.set('embed', '1');

    var frame = document.createElement('iframe');
    frame.src = url.href;
    frame.title = TITLES[lang];
    frame.setAttribute('loading', 'lazy');
    frame.setAttribute('referrerpolicy', 'no-referrer');
    // Strict sandbox: scripts only, an opaque origin, no forms, popups or top navigation.
    // When the widget is served from the SAME origin as this page, allow-same-origin is added so its
    // module scripts load without CORS headers. That grants nothing new: this script already runs here
    // with full access from that same origin. On another origin the frame stays at "allow-scripts".
    var sameOrigin = widgetOrigin === window.location.origin;
    frame.setAttribute('sandbox', sameOrigin ? 'allow-scripts allow-same-origin' : 'allow-scripts');
    frame.style.cssText = 'display:block;width:100%;max-width:100%;min-width:0;height:560px;border:0;margin:0;padding:0;background:transparent;overflow:hidden;';
    host.appendChild(frame);

    window.addEventListener('message', function (event) {
      if (event.source !== frame.contentWindow) return;
      // A sandboxed frame without allow-same-origin reports the origin "null".
      if (event.origin !== widgetOrigin && event.origin !== 'null') return;
      var data = event.data;
      if (!data || typeof data !== 'object' || data.type !== MSG) return;
      var h = data.height;
      if (typeof h !== 'number' || !isFinite(h)) return;
      h = Math.max(200, Math.min(8000, Math.ceil(h)));
      frame.style.height = h + 'px';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
