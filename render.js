/* render.js - turns content.json into the static index.html.
   Shared by the admin dashboard (browser) and the build check (node).
   No dependencies. Text is escaped; nothing from content is injected as raw HTML. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.renderSite = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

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
    out.push('<meta name="theme-color" content="#fbfaf7" media="(prefers-color-scheme: light)">');
    out.push('<meta name="theme-color" content="#0e1114" media="(prefers-color-scheme: dark)">');
    out.push('<link rel="icon" href="' + attr(site.favicon) + '">');
    out.push('<link rel="stylesheet" href="styles.css">');
    out.push('</head>');
    out.push('<body>');
    out.push('');
    out.push('<header class="site-header">');
    out.push('  <div class="wrap">');
    out.push('    <div class="topbar">');
    out.push('      <div class="mark">' + esc(site.markFirst) + ' <span>' + esc(site.markLast) + '</span></div>');
    out.push('      <nav class="topbar-links" aria-label="Contact">');
    if (site.github) out.push('        ' + ext(site.github, site.githubLabel || 'GitHub'));
    if (site.linkedin) out.push('        ' + ext(site.linkedin, site.linkedinLabel || 'LinkedIn'));
    out.push('      </nav>');
    out.push('    </div>');
    out.push('  </div>');
    out.push('</header>');
    out.push('');
    out.push('<main>');
    out.push('');

    /* hero */
    out.push('  <div class="wrap hero">');
    out.push('    <div class="hero-inner">');
    out.push('      <div class="hero-main">');
    if (hero.portrait) {
      out.push('        <img class="portrait" src="' + attr(hero.portrait) + '" width="400" height="400" alt="' + attr(hero.portraitAlt || '') + '" decoding="async">');
    }
    if (hero.eyebrow) out.push('        <p class="eyebrow">' + esc(hero.eyebrow) + '</p>');
    out.push('        <h1>' + esc(hero.name) + '</h1>');
    if (hero.lede) out.push('        <p class="lede">' + esc(hero.lede) + '</p>');
    var buttons = hero.buttons || [];
    if (buttons.length) {
      out.push('        <div class="actions">');
      for (i = 0; i < buttons.length; i++) {
        var b = buttons[i] || {};
        if (!b.label || !b.href) continue;
        var cls = 'btn' + (b.primary ? ' btn-primary' : '');
        var ext2 = b.external === false ? '' : ' target="_blank" rel="noopener"';
        if (b.href.charAt(0) === '#') ext2 = '';
        out.push('          <a class="' + cls + '" href="' + attr(b.href) + '"' + ext2 + '>' + esc(b.label) + '</a>');
      }
      out.push('        </div>');
    }
    out.push('      </div>');
    var facts = c.facts || [];
    if (facts.length) {
      out.push('      <aside class="fact-panel" aria-label="At a glance">');
      out.push('        <dl>');
      for (i = 0; i < facts.length; i++) {
        var f = facts[i] || {};
        if (!f.label) continue;
        out.push('          <div><dt>' + esc(f.label) + '</dt><dd>' + nl2br(f.value) + '</dd></div>');
      }
      out.push('        </dl>');
      out.push('      </aside>');
    }
    out.push('    </div>');
    out.push('  </div>');
    out.push('');
    out.push('  <div class="wrap"><hr class="rule"></div>');
    out.push('');

    /* about */
    out.push('  <section class="about" id="about">');
    out.push('    <div class="wrap">');
    out.push('      <p class="section-label">' + esc(about.label || 'About') + '</p>');
    out.push('      <h2>' + esc(about.heading) + '</h2>');
    var paras = about.paragraphs || [];
    for (i = 0; i < paras.length; i++) {
      if (txt(paras[i]).trim() === '') continue;
      out.push('      <p>' + esc(paras[i]) + '</p>');
    }
    out.push('    </div>');
    out.push('  </section>');
    out.push('');
    out.push('  <div class="wrap"><hr class="rule"></div>');
    out.push('');

    /* skills */
    out.push('  <section id="skills">');
    out.push('    <div class="wrap">');
    out.push('      <p class="section-label">' + esc(skills.label || 'Skills') + '</p>');
    out.push('      <h2>' + esc(skills.heading) + '</h2>');
    out.push('      <div class="skill-groups">');
    var groups = skills.groups || [];
    for (i = 0; i < groups.length; i++) {
      var g = groups[i] || {};
      if (!g.title) continue;
      out.push('        <div class="skill-group">');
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
    out.push('  <div class="wrap"><hr class="rule"></div>');
    out.push('');

    /* projects */
    out.push('  <section id="projects">');
    out.push('    <div class="wrap">');
    out.push('      <p class="section-label">' + esc(projects.label || 'Projects') + '</p>');
    out.push('      <h2>' + esc(projects.heading) + '</h2>');
    out.push('      <div class="projects-grid">');
    var list = projects.items || [];
    var n = 0;
    for (i = 0; i < list.length; i++) {
      var p = list[i] || {};
      if (!p.title) continue;
      n++;
      out.push('');
      out.push('        <article class="card">');
      if (p.image) {
        var img = '<img src="' + attr(p.image) + '"' +
          (p.imageWidth ? ' width="' + attr(p.imageWidth) + '"' : '') +
          (p.imageHeight ? ' height="' + attr(p.imageHeight) + '"' : '') +
          ' loading="lazy" alt="' + attr(p.imageAlt || 'Screenshot of ' + p.title) + '">';
        var shotHref = p.liveUrl || p.codeUrl || '';
        if (shotHref) {
          out.push('          <a class="card-shot" href="' + attr(shotHref) + '" target="_blank" rel="noopener">' + img + '</a>');
        } else {
          out.push('          <div class="card-shot">' + img + '</div>');
        }
      }
      out.push('          <div class="card-top">');
      out.push('            <span class="card-index">' + pad2(n) + '</span>');
      out.push('            <h3>' + esc(p.title) + '</h3>');
      out.push('          </div>');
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
        out.push('          <div class="card-links">');
        if (p.liveUrl) out.push('            ' + ext(p.liveUrl, p.liveLabel || 'Live demo'));
        if (p.codeUrl) out.push('            ' + ext(p.codeUrl, p.codeLabel || 'Code'));
        out.push('          </div>');
      }
      out.push('        </article>');
    }
    if (n > 0) out.push('');
    out.push('      </div>');
    if (projects.note) out.push('      <p class="demo-note">' + esc(projects.note) + '</p>');
    out.push('    </div>');
    out.push('  </section>');
    out.push('');
    out.push('  <div class="wrap"><hr class="rule"></div>');
    out.push('');

    /* languages */
    out.push('  <section id="languages">');
    out.push('    <div class="wrap">');
    out.push('      <p class="section-label">' + esc(langs.label || 'Languages') + '</p>');
    out.push('      <h2>' + esc(langs.heading) + '</h2>');
    var langItems = langs.items || [];
    if (langItems.length) {
      out.push('      <ul class="langs">');
      for (i = 0; i < langItems.length; i++) {
        var L = langItems[i] || {};
        if (!L.name) continue;
        out.push('        <li><strong>' + esc(L.name) + '</strong>' + (L.level ? '<span>' + esc(L.level) + '</span>' : '') + '</li>');
      }
      out.push('      </ul>');
    }
    out.push('    </div>');
    out.push('  </section>');
    out.push('');
    out.push('  <div class="wrap"><hr class="rule"></div>');
    out.push('');

    /* contact */
    out.push('  <section id="contact">');
    out.push('    <div class="wrap">');
    out.push('      <p class="section-label">' + esc(contact.label || 'Contact') + '</p>');
    out.push('      <h2>' + esc(contact.heading) + '</h2>');
    var links = contact.links || [];
    if (links.length) {
      out.push('      <ul class="contact-links">');
      for (i = 0; i < links.length; i++) {
        var k = links[i] || {};
        if (!k.href) continue;
        var target = k.href.indexOf('mailto:') === 0 ? '' : ' target="_blank" rel="noopener"';
        out.push('        <li>');
        out.push('          <a href="' + attr(k.href) + '"' + target + '>');
        out.push('            <span>' + esc(k.label) + '</span><span class="where">' + esc(k.value) + '</span>');
        out.push('          </a>');
        out.push('        </li>');
      }
      out.push('      </ul>');
    }
    out.push('    </div>');
    out.push('  </section>');
    out.push('');
    out.push('</main>');
    out.push('');
    out.push('<footer>');
    out.push('  <div class="wrap">');
    out.push('    <span>' + esc(footer.copyright) + '</span>');
    out.push('    <span>' + esc(footer.note) + '</span>');
    out.push('  </div>');
    out.push('</footer>');
    out.push('');
    out.push('</body>');
    out.push('</html>');
    out.push('');

    return out.join('\n');
  }

  renderSite.esc = esc;
  return renderSite;
});
