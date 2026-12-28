/* render.js - turns content.json into the static index.html.
   Shared by the admin dashboard (browser) and the build check (node).
   No dependencies. Text is escaped; nothing from content is injected as raw HTML. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.renderSite = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
var fs=require('fs'), nodePath=require('path');
function assetVersion(src){ try { return src + '?v=' + Math.floor(fs.statSync(nodePath.join(__dirname, src)).mtimeMs/1000); } catch (e) { return src; } }

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
  function attr(v) {
    return esc(v).replace(/"/g, '&quot;');
  }
  function nl2br(v) {
    return esc(v).replace(/\r\n|\r|\n/g, '<br>');
  }
  function pad2(n) {
    return String(n).length < 2 ? '0' + n : String(n);
  }
  function txt(v) {
    return v == null ? '' : String(v);
  }
  function ext(href, label) {
    return '<a href="' + attr(href) + '" target="_blank" rel="noopener">' + esc(label) + '</a>';
  }

  /* a designed interface for one project, drawn in that project's own colours.
     The same markup is used in all three frames; the CSS adapts it by container width,
     so the phone shows a complete, deliberate screen rather than a crop. */
  function screen(u) {
    u = u || {};
    var kind = txt(u.kind) || 'landing';
    var style = ' style="--a:' + attr(u.accent || '#1540fe') + ';--bg:' + attr(u.bg || '#05061a') + ';--ink:' + attr(u.ink || '#ffffff') + '"';
    var out = [];
    var nav = '';
    var i;
    if (u.nav && u.nav.length) {
      var nv = [];
      for (i = 0; i < u.nav.length; i++) nv.push('<span>' + esc(u.nav[i]) + '</span>');
      nav = nv.join('');
    }
    out.push('<div class="ui k-' + attr(kind) + '"' + style + '>');

    if (kind === 'landing') {
      out.push('  <div class="ui-bar"><b>' + esc(u.brand) + '</b><nav>' + nav + '</nav></div>');
      out.push('  <div class="ui-hero"><h4>' + esc(u.title) + '</h4><p>' + esc(u.sub || '') + '</p><span class="ui-btn">' + esc(u.cta || 'Open') + '</span></div>');
      out.push('  <div class="ui-cards">');
      var cards = u.cards || [];
      for (i = 0; i < cards.length; i++) {
        out.push('    <div><i></i><b>' + esc(cards[i][0]) + '</b><span>' + esc(cards[i][1] || '') + '</span></div>');
      }
      out.push('  </div>');
    } else if (kind === 'dashboard') {
      out.push('  <div class="ui-side"><b>' + esc(u.brand) + '</b><nav>' + nav + '</nav></div>');
      out.push('  <div class="ui-main">');
      out.push('    <div class="ui-top"><h4>' + esc(u.title) + '</h4><span class="ui-live"><i></i>live</span></div>');
      out.push('    <div class="ui-kpis">');
      var kpis = u.kpis || [];
      for (i = 0; i < kpis.length; i++) {
        out.push('      <div><b>' + esc(kpis[i][0]) + '</b><span>' + esc(kpis[i][1] || '') + '</span></div>');
      }
      out.push('    </div>');
      out.push('    <div class="ui-bars">');
      var cols = u.cols || [];
      for (i = 0; i < cols.length; i++) {
        var h = Math.min(100, Math.max(18, (Number(cols[i][1]) || 3) * 13));
        out.push('      <div><i style="--h:' + h + '%"></i><b>' + esc(cols[i][0]) + '</b></div>');
      }
      out.push('    </div>');
      out.push('  </div>');
    } else if (kind === 'store') {
      out.push('  <div class="ui-bar"><b>' + esc(u.brand) + '</b><nav>' + nav + '</nav><span class="ui-badge">' + esc(u.badge || '2') + '</span></div>');
      out.push('  <h4 class="ui-title">' + esc(u.title) + '</h4>');
      out.push('  <div class="ui-grid">');
      var items = u.items || [];
      for (i = 0; i < items.length; i++) {
        out.push('    <div class="p"><i></i><b>' + esc(items[i][0]) + '</b><span>' + esc(items[i][1] || '') + '</span></div>');
      }
      out.push('  </div>');
      out.push('  <span class="ui-btn wide">' + esc(u.cta || 'Shop') + '</span>');
    } else if (kind === 'chat') {
      out.push('  <div class="ui-bar"><b>' + esc(u.brand) + '</b><span class="ui-live"><i></i>' + esc(u.sub || 'live') + '</span></div>');
      out.push('  <h4 class="ui-title small">' + esc(u.title) + '</h4>');
      out.push('  <div class="ui-thread">');
      var msgs = u.msgs || [];
      for (i = 0; i < msgs.length; i++) {
        out.push('    <p class="' + (msgs[i][0] === 'me' ? 'me' : 'them') + '">' + esc(msgs[i][1]) + '</p>');
      }
      out.push('  </div>');
      out.push('  <div class="ui-compose"><span>' + esc(u.placeholder || 'Message') + '</span><i></i></div>');
    } else if (kind === 'checkout') {
      out.push('  <div class="ui-bar"><b>' + esc(u.brand) + '</b><span class="ui-badge quiet">' + esc(u.badge || 'SECURE') + '</span></div>');
      out.push('  <div class="ui-body">');
      out.push('  <h4 class="ui-title">' + esc(u.title) + '</h4>');
      out.push('  <div class="ui-rows">');
      var rows = u.rows || [];
      for (i = 0; i < rows.length; i++) {
        out.push('    <div><span>' + esc(rows[i][0]) + '</span><b>' + esc(rows[i][1] || '') + '</b></div>');
      }
      out.push('    <div class="total"><span>Total</span><b>' + esc(u.total || '') + '</b></div>');
      out.push('  </div>');
      out.push('  <div class="ui-card"><i></i><span>&#8226;&#8226;&#8226;&#8226; 4242</span><b>VISA</b></div>');
      out.push('  <div class="ui-note"><span>' + esc(u.note || 'Delivery in 2-3 days') + '</span><span class="ghost">Add promo code</span></div>');
      out.push('  </div>');
      out.push('  <div class="ui-brands"><span>VISA</span><span>MASTERCARD</span><span>AMEX</span><em>256-bit SSL</em></div>');
      out.push('  <span class="ui-btn wide">' + esc(u.cta || 'Pay') + '</span>');
    } else {
      out.push('  <div class="ui-bar"><b>' + esc(u.brand) + '</b><nav>' + nav + '</nav><span class="ui-live"><i></i>live</span></div>');
      out.push('  <div class="ui-editor-body">');
      out.push('    <div class="ui-files"><span class="on">' + esc(u.title) + '</span><span>utils.js</span><span>server.js</span><span>readme.md</span></div>');
      out.push('    <div class="ui-editor-main">');
      out.push('      <div class="ui-tabs"><span class="on">' + esc(u.title) + '</span><span>' + esc(u.sub || '') + '</span></div>');
      out.push('      <div class="ui-code">');
      var code = u.code || [];
      for (i = 0; i < code.length; i++) {
        out.push('        <div><em>' + (i + 1) + '</em><code><b>' + esc(code[i][0]) + '</b>' + esc(code[i][1] || '') + '</code></div>');
      }
      out.push('      </div>');
      out.push('      <div class="ui-term"><i></i><span>' + esc(u.term || 'running on :3000') + '</span><b>' + esc(u.cta || 'Run') + '</b></div>');
      out.push('    </div>');
      out.push('  </div>');
    }

    out.push('  <span class="ui-glow"></span>');
    out.push('</div>');
    return out.join('\n');
  }

  /* device mockup: phone, laptop (centre), tablet */
  function stage(p) {
    var label = p.title || 'the project';
    var img = p.image || '';
    var imgT = p.imageTablet || img;
    var imgP = p.imagePhone || img;
    var host = String(p.liveUrl || '').replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/^www\./, '');
    var out = [];
    var acc = (p.ui && p.ui.a) || '';
    out.push('        <div class="stage"' + (acc ? ' style="--acc:' + attr(acc) + '"' : '') + '>');
    out.push('          <div class="dev dev-phone">');
    out.push('            <div class="dev-screen">');
    out.push('              <img class="shot" src="' + attr(assetVersion(imgP)) + '" alt="" loading="eager" decoding="async" width="390" height="844">');
    out.push('            </div>');
    out.push('            <i class="dev-notch" aria-hidden="true"></i>');
    out.push('          </div>');
    out.push('          <div class="dev dev-laptop">');
    out.push('            <div class="dev-screen">');
    out.push('              <span class="chrome" aria-hidden="true"><i></i><i></i><i></i><em>' + esc(host || 'localhost:3000') + '</em></span>');
    out.push('              <img class="shot" src="' + attr(assetVersion(img)) + '" alt="" loading="eager" decoding="async" width="1440" height="900">');
    out.push('            </div>');
    out.push('            <span class="dev-deck" aria-hidden="true"></span>');
    out.push('          </div>');
    out.push('          <div class="dev dev-tablet">');
    out.push('            <div class="dev-screen">');
    out.push('              <img class="shot" src="' + attr(assetVersion(imgT)) + '" alt="" loading="eager" decoding="async" width="834" height="1112">');
    out.push('            </div>');
    out.push('          </div>');
    out.push('        </div>');
    return out.join('\n');
  }


  function renderSite(c) {
    c = c || {};
    var site = c.site || {};
    var hero = c.hero || {};
    var about = c.about || {};
    var skills = c.skills || {};
    var projects = c.projects || {};
    var langs = c.languages || {};
    var contact = c.contact || {};
    var footer = c.footer || {};
    var out = [];
    var i, j;

    /* hero name split: first word plain, the rest in the gradient */
    var nameWords = txt(hero.name).trim().split(/\s+/);
    var nameFirst = nameWords.shift() || '';
    var nameRest = nameWords.join(' ');

    /* marquee words: every skill once, in content order */
    var marquee = [];
    var groups = skills.groups || [];
    for (i = 0; i < groups.length; i++) {
      var gi = (groups[i] || {}).items || [];
      for (j = 0; j < gi.length; j++) {
        var w = txt(gi[j]).trim();
        if (w && marquee.indexOf(w) === -1) marquee.push(w);
      }
    }
    if (!marquee.length) marquee = ['React', 'Node.js', 'Express', 'MongoDB'];

    out.push('<!DOCTYPE html>');
    out.push('<html lang="' + attr(site.lang || 'en') + '">');
    out.push('<head>');
    out.push('<meta charset="utf-8">');
    out.push('<meta name="viewport" content="width=device-width, initial-scale=1">');
    out.push('<title>' + esc(site.title) + '</title>');
    out.push('<meta name="description" content="' + attr(site.description) + '">');
    out.push('<meta property="og:title" content="' + attr(site.ogTitle || site.title) + '">');
    out.push('<meta property="og:description" content="' + attr(site.ogDescription || site.description) + '">');
    out.push('<meta property="og:type" content="website">');
    out.push('<meta name="theme-color" content="#05061a">');
    out.push('<link rel="icon" type="image/png" sizes="32x32" href="img/favicon-32.png?v=lion">');
    out.push('<link rel="icon" type="image/png" sizes="64x64" href="img/favicon-64.png?v=lion">');
    out.push('<link rel="apple-touch-icon" sizes="180x180" href="img/apple-touch-icon.png?v=lion">');
    out.push('<meta property="og:image" content="https://osamaatif33.github.io/img/og.png">');
    out.push('<meta property="og:image:width" content="1200">');
    out.push('<meta property="og:image:height" content="630">');
    out.push('<meta name="twitter:card" content="summary_large_image">');
    out.push('<meta name="twitter:image" content="https://osamaatif33.github.io/img/og.png">');
    out.push('<link rel="stylesheet" href="fonts/fonts.css">');
    out.push('<link rel="stylesheet" href="styles.css?v=hero6">');
    out.push('<noscript><style>.reveal{opacity:1;transform:none}.hero-name .line>span{transform:none}</style></noscript>');
    out.push('</head>');
    out.push('<body>');
    out.push('');
    out.push('<div class="bg" aria-hidden="true">');
    out.push('  <span class="bg-glow g1"></span>');
    out.push('  <span class="bg-glow g2"></span>');
    out.push('  <span class="bg-glow g3"></span>');
    out.push('  <span class="bg-grid"></span>');
    out.push('  <span class="bg-grid major"></span>');
    out.push('  <span class="bg-sweep"></span>');
    out.push('  <span class="bg-grain"></span>');
    out.push('</div>');
    out.push('<span class="cursor-glow" id="cursorGlow" aria-hidden="true"></span>');
    out.push('<span class="scroll-bar" aria-hidden="true"><i id="scrollBar"></i></span>');
    out.push('');
    out.push('<header class="nav" id="nav">');
    out.push('  <div class="nav-inner">');
    out.push('    <a class="brand" href="#top">');
    out.push('      <img class="brand-logo" src="img/brand-mark.png?v=1" srcset="img/brand-mark.png?v=1 1x, img/brand-mark@2x.png?v=1 2x" alt="" width="34" height="34" decoding="async">');
    out.push('      <span class="brand-name">' + esc(String(site.markFirst || 'Osama').toUpperCase()) + '</span>');
    out.push('    </a>');
    out.push('    <nav class="nav-links" aria-label="Sections">');
    out.push('      <a href="#work">Work</a>');
    out.push('      <a href="#skills">Skills</a>');
    out.push('      <a href="#about">About</a>');
    out.push('      <a href="#contact">Contact</a>');
    out.push('    </nav>');
    out.push('    <div class="nav-cta">');
    out.push('      <a class="btn btn-lime btn-sm" href="cv.pdf?v=4projects" target="_blank" rel="noopener">CV</a>');
    out.push('    </div>');
    out.push('  </div>');
    out.push('</header>');
    out.push('');
    out.push('<main id="top">');
    out.push('');
    out.push('  <section class="hero">');
    out.push('    <div class="wrap hero-grid">');
    out.push('      <div class="hero-copy">');
    if (hero.eyebrow) out.push('        <p class="eyebrow"><i aria-hidden="true"></i>' + esc(hero.eyebrow) + '</p>');
    out.push('        <h1 class="hero-name"><span class="line"><span>' + esc(nameFirst) + '</span>' + (nameRest ? ' <span class="grad">' + esc(nameRest) + '</span>' : '') + '</span></h1>');
    if (hero.lede) out.push('        <p class="lede">' + esc(hero.lede) + '</p>');
    var buttons = hero.buttons || [];
    if (buttons.length) {
      out.push('        <div class="hero-cta">');
      for (i = 0; i < buttons.length; i++) {
        var b = buttons[i] || {};
        if (!b.label || !b.href) continue;
        var cls = 'btn' + (b.primary ? ' btn-primary' : ' btn-ghost');
        var tg = b.external === false ? '' : ' target="_blank" rel="noopener"';
        if (b.href.charAt(0) === '#') tg = '';
        out.push('          <a class="' + cls + '" href="' + attr(b.href) + '"' + tg + '>' + esc(b.label) + '</a>');
      }
      out.push('        </div>');
    }
    out.push('      </div>');
    out.push('      <div class="hero-side">');
    if (hero.portrait) {
      var portraitSrc = hero.portrait + (hero.portrait.indexOf('?') < 0 ? '?v=2' : '');
      out.push('        <div class="portrait-frame">');
      out.push('          <img class="portrait" src="' + attr(portraitSrc) + '" width="800" height="800" alt="' + attr(hero.portraitAlt || '') + '" decoding="async">');
      out.push('        </div>');
    }
    out.push('      </div>');
    out.push('    </div>');
    var facts = c.facts || [];
    if (facts.length) {
      out.push('    <div class="wrap">');
      out.push('      <aside class="fact-panel" aria-label="At a glance">');
      out.push('        <p class="fact-title">At a glance</p>');
      out.push('        <dl>');
      for (i = 0; i < facts.length; i++) {
        var f = facts[i] || {};
        if (!f.label) continue;
        out.push('          <div><dt>' + esc(f.label) + '</dt><dd>' + nl2br(f.value) + '</dd></div>');
      }
      out.push('        </dl>');
      out.push('      </aside>');
      out.push('    </div>');
    }
    out.push('    <div class="marquee" aria-hidden="true">');
    out.push('      <div class="marquee-track">');
    var strip = [];
    for (i = 0; i < marquee.length; i++) strip.push('<span>' + esc(marquee[i]) + '</span><i></i>');
    out.push('        ' + strip.join(''));
    out.push('        ' + strip.join(''));
    out.push('      </div>');
    out.push('    </div>');
    out.push('  </section>');
    out.push('');

    /* projects */
    out.push('  <section class="section" id="work">');
    out.push('    <div class="wrap">');
    out.push('      <div class="sec-head">');
    out.push('        <div>');
    out.push('          <p class="sec-label">' + esc(projects.label || 'Projects') + '</p>');
    out.push('          <h2 class="h2">' + esc(projects.heading) + '</h2>');
    out.push('        </div>');
    var plist = projects.items || [];
    var shown = 0;
    for (i = 0; i < plist.length; i++) if ((plist[i] || {}).title) shown++;
    out.push('        <p class="sec-sub">' + shown + ' projects, each one built end to end. Pick a category, then open the live demo.</p>');
    out.push('      </div>');

    /* category filter */
    var cats = [
      { id: 'ai', label: 'AI agents' },
      { id: 'realtime', label: 'Real-time applications' },
      { id: 'fullstack', label: 'Full-stack applications' }
    ];
    var counts = { all: shown, ai: 0, realtime: 0, fullstack: 0 };
    for (i = 0; i < plist.length; i++) {
      var pc = (plist[i] || {}).category || 'fullstack';
      if (counts[pc] != null) counts[pc]++;
    }
    out.push('      <div class="work-filter" id="workFilter" role="tablist" aria-label="Filter projects by category">');
    out.push('        <button type="button" role="tab" class="chip is-on" aria-selected="true" data-cat="all">All <span class="chip-n">' + counts.all + '</span></button>');
    for (i = 0; i < cats.length; i++) {
      out.push('        <button type="button" role="tab" class="chip" aria-selected="false" data-cat="' + cats[i].id + '">' + esc(cats[i].label) + ' <span class="chip-n">' + (counts[cats[i].id] || 0) + '</span></button>');
    }
    out.push('      </div>');
    out.push('      <div class="work-list">');
    var n = 0;
    for (i = 0; i < plist.length; i++) {
      var p = plist[i] || {};
      if (!p.title) continue;
      n++;
      out.push('');
      out.push('      <article class="work reveal" data-cat="' + attr(p.category || 'fullstack') + '">');
      out.push(stage(p));
      out.push('        <div class="work-body">');
      out.push('          <span class="work-index">' + pad2(n) + '</span>');
      out.push('          <h3>' + esc(p.title) + '</h3>');
      if (p.description) out.push('          <p>' + esc(p.description) + '</p>');
      var tags = p.tags || [];
      if (tags.length) {
        var tagHtml = [];
        for (j = 0; j < tags.length; j++) {
          if (txt(tags[j]).trim() === '') continue;
          tagHtml.push('<li>' + esc(tags[j]) + '</li>');
        }
        if (tagHtml.length) {
          out.push('          <ul class="tags">');
          out.push('            ' + tagHtml.join(''));
          out.push('          </ul>');
        }
      }
      if (p.liveUrl || p.codeUrl) {
        out.push('          <div class="work-links">');
        if (p.liveUrl) out.push('            <a class="link-arrow" href="' + attr(p.liveUrl) + '" target="_blank" rel="noopener">' + esc(p.liveLabel || 'Live demo') + ' <span aria-hidden="true">&#8599;</span></a>');
        if (p.codeUrl) out.push('            <a class="link-arrow" href="' + attr(p.codeUrl) + '" target="_blank" rel="noopener">' + esc(p.codeLabel || 'Code') + ' <span aria-hidden="true">&#8599;</span></a>');
        out.push('          </div>');
      }
      out.push('        </div>');
      out.push('      </article>');
    }
    out.push('');
    out.push('      </div>');
    out.push('      <script>');
    out.push('      (function(){');
    out.push('        var bar = document.getElementById("workFilter");');
    out.push('        if (!bar) return;');
    out.push('        var cards = [].slice.call(document.querySelectorAll("#work .work"));');
    out.push('        function pad(n){ return n < 10 ? "0" + n : "" + n; }');
    out.push('        function apply(cat){');
    out.push('          var n = 0;');
    out.push('          cards.forEach(function(card){');
    out.push('            var show = cat === "all" || card.getAttribute("data-cat") === cat;');
    out.push('            card.hidden = !show;');
    out.push('            if (show) { n++; var idx = card.querySelector(".work-index"); if (idx) idx.textContent = pad(n); }');
    out.push('          });');
    out.push('          [].forEach.call(bar.querySelectorAll("button[data-cat]"), function(b){');
    out.push('            var on = b.getAttribute("data-cat") === cat;');
    out.push('            b.classList.toggle("is-on", on);');
    out.push('            b.setAttribute("aria-selected", on ? "true" : "false");');
    out.push('          });');
    out.push('          try { history.replaceState(null, "", cat === "all" ? "#work" : "#work-" + cat); } catch (e) {}');
    out.push('        }');
    out.push('        bar.addEventListener("click", function(e){');
    out.push('          var t = e.target;');
    out.push('          while (t && t !== bar && !(t.getAttribute && t.getAttribute("data-cat"))) t = t.parentNode;');
    out.push('          if (!t || t === bar) return;');
    out.push('          apply(t.getAttribute("data-cat"));');
    out.push('        });');
    out.push('        var m = /^#work-(ai|realtime|fullstack)$/.exec(location.hash);');
    out.push('        if (m) apply(m[1]);');
    out.push('      })();');
    out.push('      <\/script>');
    if (projects.note) out.push('      <p class="demo-note">' + esc(projects.note) + '</p>');
    out.push('    </div>');
    out.push('  </section>');
    out.push('');

    /* skills */
    out.push('  <section class="section" id="skills">');
    out.push('    <div class="wrap">');
    out.push('      <div class="sec-head">');
    out.push('        <div>');
    out.push('          <p class="sec-label">' + esc(skills.label || 'Skills') + '</p>');
    out.push('          <h2 class="h2">' + esc(skills.heading) + '</h2>');
    out.push('        </div>');
    out.push('      </div>');
    out.push('      <div class="skill-groups">');
    for (i = 0; i < groups.length; i++) {
      var g = groups[i] || {};
      if (!g.title) continue;
      out.push('        <div class="skill-card reveal">');
      out.push('          <h3>' + esc(g.title) + '</h3>');
      out.push('          <ul class="chips">');
      var items = g.items || [];
      for (j = 0; j < items.length; j++) {
        if (txt(items[j]).trim() === '') continue;
        out.push('            <li>' + esc(items[j]) + '</li>');
      }
      out.push('          </ul>');
      out.push('        </div>');
    }
    out.push('      </div>');
    out.push('    </div>');
    out.push('  </section>');
    out.push('');

    /* about */
    out.push('  <section class="section" id="about">');
    out.push('    <div class="wrap about-grid">');
    out.push('      <div class="about-head">');
    out.push('        <p class="sec-label">' + esc(about.label || 'About') + '</p>');
    out.push('        <h2 class="h2">' + esc(about.heading) + '</h2>');
    var langItems = langs.items || [];
    if (langItems.length) {
      out.push('        <ul class="langs">');
      for (i = 0; i < langItems.length; i++) {
        var L = langItems[i] || {};
        if (!L.name) continue;
        out.push('          <li><strong>' + esc(L.name) + '</strong>' + (L.level ? '<span>' + esc(L.level) + '</span>' : '') + '</li>');
      }
      out.push('        </ul>');
    }
    out.push('      </div>');
    out.push('      <div class="about-body">');
    var paras = about.paragraphs || [];
    for (i = 0; i < paras.length; i++) {
      if (txt(paras[i]).trim() === '') continue;
      out.push('        <p>' + esc(paras[i]) + '</p>');
    }
    out.push('      </div>');
    out.push('    </div>');
    out.push('  </section>');
    out.push('');

    /* contact */
    out.push('  <section class="section" id="contact">');
    out.push('    <div class="wrap">');
    out.push('      <div class="contact-card">');
    out.push('        <div>');
    out.push('          <p class="sec-label">' + esc(contact.label || 'Contact') + '</p>');
    out.push('          <h2 class="h2">' + esc(contact.heading) + '</h2>');
    out.push('        </div>');
    var links = contact.links || [];
    if (links.length) {
      out.push('        <ul class="contact-links">');
      for (i = 0; i < links.length; i++) {
        var k = links[i] || {};
        if (!k.href) continue;
        var target = k.href.indexOf('mailto:') === 0 ? '' : ' target="_blank" rel="noopener"';
        out.push('          <li><a href="' + attr(k.href) + '"' + target + '>');
        out.push('            <span class="c-label">' + esc(k.label) + '</span>');
        out.push('            <span class="c-value">' + esc(k.value) + '</span>');
        out.push('            <span class="c-arrow" aria-hidden="true">&#8599;</span>');
        out.push('          </a></li>');
      }
      out.push('        </ul>');
    }
    out.push('      </div>');
    out.push('    </div>');
    out.push('  </section>');
    out.push('');
    out.push('</main>');
    out.push('');
    out.push('<footer>');
    out.push('  <div class="wrap footer-inner">');
    out.push('    <span class="footer-brand"><img src="img/brand-mark.png?v=1" alt="" width="26" height="26" loading="eager" decoding="async">' + esc(footer.copyright) + '</span>');
    out.push('    <span class="footer-note">' + esc(footer.note) + '</span>');
    out.push('  </div>');
    out.push('</footer>');
    out.push('');
    out.push('<script>');
    out.push('(function(){');
    out.push('  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;');
    out.push('  var nav = document.getElementById("nav");');
    out.push('  var bar = document.getElementById("scrollBar");');
    out.push('  var glow = document.getElementById("cursorGlow");');
    out.push('  var links = Array.prototype.slice.call(document.querySelectorAll(".nav-links a"));');
    out.push('  var sections = links.map(function(a){ return document.querySelector(a.getAttribute("href")); });');
    out.push('  function onScroll(){');
    out.push('    var y = window.scrollY || document.documentElement.scrollTop;');
    out.push('    var h = document.documentElement.scrollHeight - window.innerHeight;');
    out.push('    if (bar) bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")";');
    out.push('    if (nav) nav.classList.toggle("scrolled", y > 24);');
    out.push('    if (y < window.innerHeight * 0.45) links.forEach(function(a){ a.classList.remove("active"); });');
    out.push('  }');
    out.push('  window.addEventListener("scroll", onScroll, { passive: true });');
    out.push('  onScroll();');
    out.push('  if (!reduce) {');
    out.push('    window.addEventListener("pointermove", function(e){');
    out.push('      if (!glow || e.pointerType === "touch") return;');
    out.push('      glow.style.transform = "translate3d(" + e.clientX + "px," + e.clientY + "px,0)";');
    out.push('      glow.style.opacity = "1";');
    out.push('    }, { passive: true });');
    out.push('  }');
    out.push('  if ("IntersectionObserver" in window) {');
    out.push('    var io = new IntersectionObserver(function(entries){');
    out.push('      entries.forEach(function(en){ if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });');
    out.push('    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });');
    out.push('    Array.prototype.forEach.call(document.querySelectorAll(".reveal"), function(el){ io.observe(el); });');
    out.push('    var navIo = new IntersectionObserver(function(entries){');
    out.push('      entries.forEach(function(en){');
    out.push('        if (!en.isIntersecting) return;');
    out.push('        var id = "#" + en.target.id;');
    out.push('        links.forEach(function(a){ a.classList.toggle("active", a.getAttribute("href") === id); });');
    out.push('      });');
    out.push('    }, { rootMargin: "-45% 0px -45% 0px" });');
    out.push('    sections.forEach(function(s){ if (s) navIo.observe(s); });');
    out.push('  } else {');
    out.push('    Array.prototype.forEach.call(document.querySelectorAll(".reveal"), function(el){ el.classList.add("in"); });');
    out.push('  }');
    out.push('})();');
    out.push('</script>');
    out.push('');
    out.push('</body>');
    out.push('</html>');
    out.push('');

    return out.join('\n');
  }

  renderSite.esc = esc;
  return renderSite;
});
