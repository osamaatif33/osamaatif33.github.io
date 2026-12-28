/* Portfolio admin dashboard.
   Edits content.json in the repo, rebuilds index.html from it, commits both in one
   commit through the GitHub API. The token is the user's own, kept in this browser. */

(function () {
  'use strict';

  var OWNER = 'osamaatif33';
  var REPO = 'osamaatif33.github.io';
  var BRANCH = 'main';
  var API = 'https://api.github.com';
  var SITE = 'https://osamaatif33.github.io/';
  var LS_TOKEN = 'oa_admin_token';
  var LS_REMEMBER = 'oa_admin_token_remembered';
  var TOKEN_URL = 'https://github.com/settings/personal-access-tokens/new' +
    '?name=Portfolio%20admin' +
    '&description=Edits%20the%20portfolio%20site%20from%20the%20admin%20dashboard' +
    '&target_name=' + OWNER +
    '&expires_in=365' +
    '&contents=write';

  var state = {
    token: '',
    login: '',
    content: null,
    dirty: false,
    saving: false,
    pendingImages: [],
    previewTimer: null,
    lastSavedAt: ''
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function slug(s) {
    return String(s || 'image').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'image';
  }
  function b64decode(b64) {
    var bin = atob(String(b64).replace(/\s/g, ''));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  /* ---------------- status + toast ---------------- */

  var toastTimer = null;
  function toast(msg, kind) {
    var t = $('#toast');
    t.textContent = msg;
    t.className = kind === 'bad' ? 'on bad' : 'on';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.className = ''; }, kind === 'bad' ? 7000 : 4200);
  }
  function setStatus(msg, kind) {
    var s = $('#status');
    s.textContent = msg;
    s.className = 'chip' + (kind === 'bad' ? ' bad' : kind === 'quiet' ? ' quiet' : '');
  }

  /* ---------------- github api ---------------- */

  function api(path, opts) {
    opts = opts || {};
    var headers = {
      Authorization: 'Bearer ' + state.token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    };
    if (opts.body) headers['Content-Type'] = 'application/json';
    return fetch(API + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body,
      cache: 'no-store'
    }).then(function (res) {
      return res.text().then(function (txt) {
        var data = null;
        try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = { raw: txt }; }
        if (!res.ok) {
          var err = new Error((data && data.message) || ('HTTP ' + res.status));
          err.status = res.status;
          err.data = data;
          throw err;
        }
        return data;
      });
    });
  }

  /* ---------------- auth ---------------- */

  function signIn(token, remember) {
    token = String(token || '').trim();
    if (!token) return Promise.reject(new Error('Paste a token first.'));
    state.token = token;
    $('#gate-msg').textContent = 'Checking the token…';
    return api('/user').then(function (user) {
      var login = (user && user.login) || '';
      if (login.toLowerCase() !== OWNER.toLowerCase()) {
        state.token = '';
        throw new Error('That token belongs to @' + login + '. This dashboard only accepts a token from @' + OWNER + '.');
      }
      state.login = login;
      try {
        if (remember) {
          localStorage.setItem(LS_TOKEN, token);
          localStorage.setItem(LS_REMEMBER, 'true');
        } else {
          localStorage.removeItem(LS_TOKEN);
          localStorage.removeItem(LS_REMEMBER);
        }
      } catch (storageError) {
        // Persistence is optional. Keep the token in memory for this session.
      }
      return loadContent();
    }).then(function () {
      $('#gate').hidden = true;
      $('#app').hidden = false;
      $('#signout').hidden = false;
      $('#save').hidden = false;
      var pt = $('#preview-toggle');
      if (pt) pt.hidden = false;
      $('#who').textContent = '@' + state.login;
      renderEditor();
      checkDrift();
      setStatus('Ready');
      refreshPreview();
      state.dirty = false;
      updateSaveState();
    }).catch(function (e) {
      state.token = '';
      $('#gate-msg').textContent = e.message || String(e);
      throw e;
    });
  }

  function loadContent() {
    return api('/repos/' + OWNER + '/' + REPO + '/contents/content.json?ref=' + BRANCH)
      .then(function (file) {
        var json = b64decode(file.content);
        state.content = normalize(JSON.parse(json));
        state.lastSavedAt = state.content.updatedAt || '';
      });
  }

  function normHtml(s) {
    return String(s).split('\n')
      .map(function (l) { return l.replace(/[ \t]+$/, ''); })
      .filter(function (l) { return l.trim() !== ''; })
      .join('\n');
  }

  /* If index.html on the live site no longer matches what content.json produces,
     someone edited the page outside this dashboard. Warn before a save overwrites it. */
  function checkDrift() {
    var mine = normHtml(window.renderSite(state.content));
    return fetch(SITE + 'index.html?v=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.text() : null; })
      .then(function (live) {
        if (live == null) return;
        if (normHtml(live) === mine) return;
        var box = document.getElementById('drift');
        if (!box) return;
        box.hidden = false;
        box.textContent = '';
        box.appendChild(el('strong', null, 'The live page has changes this dashboard does not know about. '));
        box.appendChild(document.createTextNode('Someone edited index.html directly on GitHub. Saving here rebuilds that page from the content in this dashboard and would replace those edits. If that edit matters, tell Instinct before saving.'));
      })
      .catch(function () {});
  }

  function signOut() {
    state.token = '';
    state.login = '';
    state.content = null;
    try {
      localStorage.removeItem(LS_TOKEN);
      localStorage.removeItem(LS_REMEMBER);
    } catch (storageError) {}
    $('#app').hidden = true;
    $('#signout').hidden = true;
    $('#save').hidden = true;
    var pt = $('#preview-toggle');
    if (pt) pt.hidden = true;
    $('#gate').hidden = false;
    $('#who').textContent = '';
    $('#gate-msg').textContent = '';
    $('#token').value = '';
    setStatus('Not signed in', 'quiet');
  }

  /* ---------------- content model ---------------- */

  function normalize(c) {
    c = c || {};
    c.site = c.site || {};
    c.hero = c.hero || {};
    c.about = c.about || {};
    c.skills = c.skills || {};
    c.projects = c.projects || {};
    c.languages = c.languages || {};
    c.contact = c.contact || {};
    c.footer = c.footer || {};
    var arr = function (o, k) { if (!Array.isArray(o[k])) o[k] = []; return o[k]; };
    arr(c, 'facts');
    arr(c.hero, 'buttons');
    arr(c.about, 'paragraphs');
    arr(c.skills, 'groups');
    arr(c.projects, 'items');
    arr(c.languages, 'items');
    arr(c.contact, 'links');
    return c;
  }

  function validate(c) {
    var bad = [];
    if (!String(c.site.title || '').trim()) bad.push('Page title is empty.');
    if (!String(c.hero.name || '').trim()) bad.push('Your name in the hero is empty.');
    var urlOk = /^(https?:\/\/|mailto:|\/|#|\.?\/)/i;
    c.projects.items.forEach(function (p, i) {
      var n = i + 1;
      if (!String(p.title || '').trim()) bad.push('Project ' + n + ': the title is empty.');
      if (p.liveUrl && !urlOk.test(p.liveUrl)) bad.push('Project ' + n + ': the live link must start with https://');
      if (p.codeUrl && !urlOk.test(p.codeUrl)) bad.push('Project ' + n + ': the code link must start with https://');
    });
    c.contact.links.forEach(function (k, i) {
      if (k.href && !urlOk.test(k.href)) bad.push('Contact link ' + (i + 1) + ': the address must start with https:// or mailto:');
    });
    c.hero.buttons.forEach(function (b, i) {
      if (b.label && !b.href) bad.push('Hero button ' + (i + 1) + ': add a link or remove the button.');
    });
    return bad;
  }

  /* ---------------- editor ---------------- */

  function touch() {
    state.dirty = true;
    updateSaveState();
    schedulePreview();
  }

  function updateSaveState() {
    var btn = $('#save');
    btn.disabled = !state.dirty || state.saving;
    btn.textContent = state.saving ? 'Saving…' : state.dirty ? 'Save changes' : 'Save';
    if (!state.saving) {
      if (state.dirty) setStatus('Unsaved changes');
      else if (state.lastSavedAt) setStatus('All changes saved');
      else setStatus('Ready');
    }
  }

  function field(labelText, value, onInput, opts) {
    opts = opts || {};
    var wrap = el('label', 'f');
    wrap.appendChild(el('span', 'f-label', labelText));
    var input = opts.area ? document.createElement('textarea') : document.createElement('input');
    if (!opts.area) input.type = 'text';
    input.value = value == null ? '' : String(value);
    if (opts.placeholder) input.placeholder = opts.placeholder;
    if (opts.rows) input.rows = opts.rows;
    if (opts.spell === false) input.spellcheck = false;
    input.addEventListener('input', function () {
      onInput(input.value);
      touch();
    });
    wrap.appendChild(input);
    if (opts.hint) wrap.appendChild(el('span', 'f-hint', opts.hint));
    return wrap;
  }

  function selectField(labelText, value, options, onInput, hint) {
    var wrap = el('label', 'f');
    wrap.appendChild(el('span', 'f-label', labelText));
    var sel = document.createElement('select');
    options.forEach(function (o) {
      var opt = document.createElement('option');
      opt.value = o.id;
      opt.textContent = o.label;
      if (o.id === value) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', function () {
      onInput(sel.value);
      touch();
    });
    wrap.appendChild(sel);
    if (hint) wrap.appendChild(el('span', 'f-hint', hint));
    return wrap;
  }

  function section(title, open, build) {
    var d = el('details', 'sec');
    if (open) d.open = true;
    var s = el('summary');
    s.appendChild(el('span', null, title));
    d.appendChild(s);
    var body = el('div', 'sec-body');
    d.appendChild(body);
    build(body, d);
    return d;
  }

  function lineList(label, arr, opts) {
    opts = opts || {};
    return field(label, arr.join('\n'), function (v) {
      arr.length = 0;
      v.split('\n').forEach(function (line) {
        var t = line.trim();
        if (t) arr.push(t);
      });
    }, { area: true, rows: opts.rows || 4, hint: opts.hint || 'One per line.' });
  }

  function itemShell(index, titleText, actions) {
    var d = el('details', 'item');
    var s = el('summary', 'item-head');
    s.appendChild(el('span', 'idx', index));
    s.appendChild(el('span', 'title', titleText));
    var act = el('span', 'item-actions');
    actions.forEach(function (a) {
      var b = el('button', 'tiny ghost' + (a.danger ? ' danger' : ''), a.label);
      b.type = 'button';
      b.title = a.title || a.label;
      b.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        a.fn();
      });
      act.appendChild(b);
    });
    s.appendChild(act);
    d.appendChild(s);
    return d;
  }

  function moveBtn(arr, i, dir, rerender) {
    return {
      label: dir < 0 ? '↑' : '↓',
      title: dir < 0 ? 'Move up' : 'Move down',
      fn: function () {
        var j = i + dir;
        if (j < 0 || j >= arr.length) return;
        var tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
        rerender();
        touch();
      }
    };
  }

  function delBtn(arr, i, rerender, label) {
    return {
      label: 'Remove',
      danger: true,
      title: label || 'Remove',
      fn: function () {
        if (!confirm('Remove "' + (label || 'this item') + '"? You can still press Save to keep it as it is.')) return;
        arr.splice(i, 1);
        rerender();
        touch();
      }
    };
  }

  function renderEditor() {
    var host = $('#editor');
    host.textContent = '';
    var c = state.content;

    host.appendChild(section('Page and search', false, function (b) {
      b.appendChild(field('Browser tab title', c.site.title, function (v) { c.site.title = v; }));
      b.appendChild(field('Search description', c.site.description, function (v) { c.site.description = v; }, {
        area: true, rows: 3, hint: 'Shown under the link in Google and when the site is shared.'
      }));
    }));

    host.appendChild(section('Header and hero', true, function (b) {
      b.appendChild(field('Name mark (first word)', c.site.markFirst, function (v) { c.site.markFirst = v; }));
      b.appendChild(field('Name mark (second word)', c.site.markLast, function (v) { c.site.markLast = v; }));
      b.appendChild(field('Eyebrow line', c.hero.eyebrow, function (v) { c.hero.eyebrow = v; }, { hint: 'The small line above your name.' }));
      b.appendChild(field('Big name', c.hero.name, function (v) { c.hero.name = v; }));
      b.appendChild(field('Intro paragraph', c.hero.lede, function (v) { c.hero.lede = v; }, { area: true, rows: 3 }));
      b.appendChild(field('Photo path', c.hero.portrait, function (v) { c.hero.portrait = v; }, { hint: 'Usually photo.jpg' }));
      b.appendChild(field('Photo alt text', c.hero.portraitAlt, function (v) { c.hero.portraitAlt = v; }));

      var btnsHost = el('div');
      b.appendChild(el('p', 'f-label', 'Buttons under the intro'));
      b.appendChild(btnsHost);
      function drawButtons() {
        btnsHost.textContent = '';
        c.hero.buttons.forEach(function (btn, i) {
          var box = el('div', 'item');
          var head = el('div', 'item-head');
          head.appendChild(el('span', 'idx', String(i + 1)));
          head.appendChild(el('span', 'title', btn.label || 'Button'));
          var act = el('span', 'item-actions');
          var main = el('button', 'tiny ghost', btn.primary ? 'Main style ✓' : 'Make main');
          main.type = 'button';
          main.addEventListener('click', function () {
            c.hero.buttons.forEach(function (x) { x.primary = false; });
            btn.primary = !btn.primary;
            drawButtons();
            touch();
          });
          act.appendChild(main);
          [moveBtn(c.hero.buttons, i, -1, drawButtons), moveBtn(c.hero.buttons, i, 1, drawButtons),
            delBtn(c.hero.buttons, i, drawButtons, btn.label)].forEach(function (a) {
            var x = el('button', 'tiny ghost' + (a.danger ? ' danger' : ''), a.label);
            x.type = 'button';
            x.addEventListener('click', a.fn);
            act.appendChild(x);
          });
          head.appendChild(act);
          box.appendChild(head);
          box.appendChild(field('Label', btn.label, function (v) { btn.label = v; touch(); }));
          box.appendChild(field('Link', btn.href, function (v) { btn.href = v; }, { hint: '#projects, cv.pdf or https://…' }));
          btnsHost.appendChild(box);
        });
        var add = el('button', 'tiny', '+ Add a button');
        add.type = 'button';
        add.addEventListener('click', function () {
          c.hero.buttons.push({ label: 'New button', href: 'https://', primary: false, external: true });
          drawButtons();
          touch();
        });
        btnsHost.appendChild(add);
      }
      drawButtons();
    }));

    host.appendChild(section('At a glance', false, function (b) {
      b.appendChild(el('p', 'f-hint', 'The four lines in the box next to your photo. A line break inside a value shows as a line break on the page.'));
      var rowsHost = el('div');
      b.appendChild(rowsHost);
      function draw() {
        rowsHost.textContent = '';
        c.facts.forEach(function (f, i) {
          var box = el('div', 'item');
          var head = el('div', 'item-head');
          head.appendChild(el('span', 'idx', String(i + 1)));
          head.appendChild(el('span', 'title', f.label || 'Row'));
          var act = el('span', 'item-actions');
          [moveBtn(c.facts, i, -1, draw), moveBtn(c.facts, i, 1, draw), delBtn(c.facts, i, draw, f.label)].forEach(function (a) {
            var x = el('button', 'tiny ghost' + (a.danger ? ' danger' : ''), a.label);
            x.type = 'button';
            x.addEventListener('click', a.fn);
            act.appendChild(x);
          });
          head.appendChild(act);
          box.appendChild(head);
          box.appendChild(field('Label', f.label, function (v) { f.label = v; touch(); }));
          box.appendChild(field('Value', f.value, function (v) { f.value = v; touch(); }, { area: true, rows: 2 }));
          rowsHost.appendChild(box);
        });
        var add = el('button', 'tiny', '+ Add a row');
        add.type = 'button';
        add.addEventListener('click', function () {
          c.facts.push({ label: 'New row', value: '' });
          draw();
          touch();
        });
        rowsHost.appendChild(add);
      }
      draw();
    }));

    host.appendChild(section('About', false, function (b) {
      b.appendChild(field('Small label', c.about.label, function (v) { c.about.label = v; }));
      b.appendChild(field('Heading', c.about.heading, function (v) { c.about.heading = v; }));
      var pHost = el('div');
      b.appendChild(el('p', 'f-label', 'Paragraphs'));
      b.appendChild(pHost);
      function draw() {
        pHost.textContent = '';
        c.about.paragraphs.forEach(function (p, i) {
          var box = el('div', 'item');
          var head = el('div', 'item-head');
          head.appendChild(el('span', 'idx', String(i + 1)));
          var act = el('span', 'item-actions');
          [moveBtn(c.about.paragraphs, i, -1, draw), moveBtn(c.about.paragraphs, i, 1, draw),
            delBtn(c.about.paragraphs, i, draw, 'paragraph ' + (i + 1))].forEach(function (a) {
            var x = el('button', 'tiny ghost' + (a.danger ? ' danger' : ''), a.label);
            x.type = 'button';
            x.addEventListener('click', a.fn);
            act.appendChild(x);
          });
          head.appendChild(act);
          box.appendChild(head);
          box.appendChild(field('Paragraph ' + (i + 1), p, function (v) { c.about.paragraphs[i] = v; }, { area: true, rows: 4 }));
          pHost.appendChild(box);
        });
        var add = el('button', 'tiny', '+ Add a paragraph');
        add.type = 'button';
        add.addEventListener('click', function () {
          c.about.paragraphs.push('');
          draw();
          touch();
        });
        pHost.appendChild(add);
      }
      draw();
    }));

    host.appendChild(section('Skills', false, function (b) {
      b.appendChild(field('Small label', c.skills.label, function (v) { c.skills.label = v; }));
      b.appendChild(field('Heading', c.skills.heading, function (v) { c.skills.heading = v; }));
      var gHost = el('div');
      b.appendChild(el('p', 'f-label', 'Groups'));
      b.appendChild(gHost);
      function draw() {
        gHost.textContent = '';
        c.skills.groups.forEach(function (g, i) {
          var box = el('div', 'item');
          var head = el('div', 'item-head');
          head.appendChild(el('span', 'idx', String(i + 1)));
          head.appendChild(el('span', 'title', g.title || 'Group'));
          var act = el('span', 'item-actions');
          [moveBtn(c.skills.groups, i, -1, draw), moveBtn(c.skills.groups, i, 1, draw),
            delBtn(c.skills.groups, i, draw, g.title)].forEach(function (a) {
            var x = el('button', 'tiny ghost' + (a.danger ? ' danger' : ''), a.label);
            x.type = 'button';
            x.addEventListener('click', a.fn);
            act.appendChild(x);
          });
          head.appendChild(act);
          box.appendChild(head);
          box.appendChild(field('Group title', g.title, function (v) { g.title = v; touch(); }));
          box.appendChild(lineList('Items', g.items, { rows: 5 }));
          gHost.appendChild(box);
        });
        var add = el('button', 'tiny', '+ Add a group');
        add.type = 'button';
        add.addEventListener('click', function () {
          c.skills.groups.push({ title: 'New group', items: [] });
          draw();
          touch();
        });
        gHost.appendChild(add);
      }
      draw();
    }));

    host.appendChild(renderProjects());

    host.appendChild(section('Languages', false, function (b) {
      b.appendChild(field('Small label', c.languages.label, function (v) { c.languages.label = v; }));
      b.appendChild(field('Heading', c.languages.heading, function (v) { c.languages.heading = v; }));
      var lHost = el('div');
      b.appendChild(lHost);
      function draw() {
        lHost.textContent = '';
        c.languages.items.forEach(function (L, i) {
          var box = el('div', 'item');
          var head = el('div', 'item-head');
          head.appendChild(el('span', 'idx', String(i + 1)));
          head.appendChild(el('span', 'title', L.name || 'Language'));
          var act = el('span', 'item-actions');
          [moveBtn(c.languages.items, i, -1, draw), moveBtn(c.languages.items, i, 1, draw),
            delBtn(c.languages.items, i, draw, L.name)].forEach(function (a) {
            var x = el('button', 'tiny ghost' + (a.danger ? ' danger' : ''), a.label);
            x.type = 'button';
            x.addEventListener('click', a.fn);
            act.appendChild(x);
          });
          head.appendChild(act);
          box.appendChild(head);
          box.appendChild(field('Language', L.name, function (v) { L.name = v; touch(); }));
          box.appendChild(field('Level (optional)', L.level, function (v) { L.level = v; touch(); }, { hint: 'e.g. Native. Leave empty to hide.' }));
          lHost.appendChild(box);
        });
        var add = el('button', 'tiny', '+ Add a language');
        add.type = 'button';
        add.addEventListener('click', function () {
          c.languages.items.push({ name: 'New language', level: '' });
          draw();
          touch();
        });
        lHost.appendChild(add);
      }
      draw();
    }));

    host.appendChild(section('Contact', false, function (b) {
      b.appendChild(field('Small label', c.contact.label, function (v) { c.contact.label = v; }));
      b.appendChild(field('Heading', c.contact.heading, function (v) { c.contact.heading = v; }));
      var kHost = el('div');
      b.appendChild(kHost);
      function draw() {
        kHost.textContent = '';
        c.contact.links.forEach(function (k, i) {
          var box = el('div', 'item');
          var head = el('div', 'item-head');
          head.appendChild(el('span', 'idx', String(i + 1)));
          head.appendChild(el('span', 'title', k.label || 'Link'));
          var act = el('span', 'item-actions');
          [moveBtn(c.contact.links, i, -1, draw), moveBtn(c.contact.links, i, 1, draw),
            delBtn(c.contact.links, i, draw, k.label)].forEach(function (a) {
            var x = el('button', 'tiny ghost' + (a.danger ? ' danger' : ''), a.label);
            x.type = 'button';
            x.addEventListener('click', a.fn);
            act.appendChild(x);
          });
          head.appendChild(act);
          box.appendChild(head);
          box.appendChild(field('Label', k.label, function (v) { k.label = v; touch(); }));
          box.appendChild(field('Shown text', k.value, function (v) { k.value = v; touch(); }));
          box.appendChild(field('Address', k.href, function (v) { k.href = v; touch(); }, { hint: 'mailto:you@example.com or https://…' }));
          kHost.appendChild(box);
        });
        var add = el('button', 'tiny', '+ Add a contact link');
        add.type = 'button';
        add.addEventListener('click', function () {
          c.contact.links.push({ label: 'New link', value: '', href: 'https://' });
          draw();
          touch();
        });
        kHost.appendChild(add);
      }
      draw();
    }));

    host.appendChild(section('Footer', false, function (b) {
      b.appendChild(field('Left text', c.footer.copyright, function (v) { c.footer.copyright = v; }));
      b.appendChild(field('Right text', c.footer.note, function (v) { c.footer.note = v; }));
    }));
  }

  function renderProjects() {
    var c = state.content;
    var d = section('Projects', true, function (b) {
      b.appendChild(field('Small label', c.projects.label, function (v) { c.projects.label = v; }));
      b.appendChild(field('Heading', c.projects.heading, function (v) { c.projects.heading = v; }));
      b.appendChild(field('Note under the grid', c.projects.note, function (v) { c.projects.note = v; }, {
        area: true, rows: 2, hint: 'Leave empty to hide it.'
      }));
      var pjHost = el('div');
      b.appendChild(pjHost);

      function draw() {
        pjHost.textContent = '';
        c.projects.items.forEach(function (p, i) {
          pjHost.appendChild(projectCard(p, i, draw));
        });
        var add = el('button', 'primary tiny', '+ Add a project');
        add.type = 'button';
        add.addEventListener('click', function () {
          c.projects.items.push({
            title: 'New project', description: '', image: '', imageAlt: '',
            imageWidth: '', imageHeight: '', tags: [], liveUrl: '', codeUrl: '', category: 'fullstack'
          });
          draw();
          touch();
        });
        pjHost.appendChild(add);
      }
      draw();
    });
    return d;
  }

  function projectCard(p, i, redraw) {
    var arr = state.content.projects.items;
    var card = itemShell(String(i + 1).length < 2 ? '0' + (i + 1) : String(i + 1), p.title || 'Untitled project', [
      moveBtn(arr, i, -1, redraw),
      moveBtn(arr, i, 1, redraw),
      delBtn(arr, i, redraw, p.title || 'project ' + (i + 1))
    ]);

    var body = el('div');
    card.appendChild(body);

    body.appendChild(field('Title', p.title, function (v) {
      p.title = v;
      var t = card.querySelector('summary .title');
      if (t) t.textContent = v || 'Untitled project';
      touch();
    }));

    body.appendChild(field('Description', p.description, function (v) { p.description = v; }, { area: true, rows: 4 }));

    body.appendChild(selectField('Category', p.category || 'fullstack', [
      { id: 'ai', label: 'AI agents' },
      { id: 'realtime', label: 'Real-time applications' },
      { id: 'fullstack', label: 'Full-stack applications' }
    ], function (v) { p.category = v; }, 'Which filter on the site this project sits under.'));

    /* image */
    var imgWrap = el('div', 'img-ctl');
    var thumb = el('img', 'thumb');
    thumb.alt = '';
    function setThumb() {
      var pending = state.pendingImages.filter(function (im) { return im.path === p.image; })[0];
      if (pending) thumb.src = pending.dataUrl;
      else if (p.image) thumb.src = /^(https?:|data:|\/)/.test(p.image) ? p.image : SITE + p.image.replace(/^\.?\//, '');
      else thumb.removeAttribute('src');
    }
    imgWrap.appendChild(thumb);
    var side = el('div', 'img-side');
    side.appendChild(field('Image path', p.image, function (v) {
      p.image = v.trim();
      setThumb();
    }, { hint: 'img/fitpower.jpg, or upload below.' }));

    var fileLabel = el('label', 'file-btn', 'Upload a new image');
    var fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.addEventListener('change', function () {
      var f = fileInput.files && fileInput.files[0];
      if (!f) return;
      toast('Preparing image…');
      compressImage(f).then(function (res) {
        var name = 'img/uploads/' + slug(p.title) + '-' + Date.now().toString(36) + '.jpg';
        state.pendingImages = state.pendingImages.filter(function (im) { return im.path !== name; });
        state.pendingImages.push({ path: name, b64: res.b64, dataUrl: 'data:image/jpeg;base64,' + res.b64 });
        p.image = name;
        p.imageWidth = String(res.width);
        p.imageHeight = String(res.height);
        var pathField = side.querySelector('input[type=text]');
        if (pathField) pathField.value = name;
        setThumb();
        toast('Image ready. It is uploaded when you press Save.');
        touch();
      }).catch(function (e) {
        toast('Could not read that image: ' + e.message, 'bad');
      });
      fileInput.value = '';
    });
    fileLabel.appendChild(fileInput);
    side.appendChild(fileLabel);
    side.appendChild(el('span', 'f-hint', 'JPG or PNG. It is resized to 1600 px wide and saved in the repository.'));
    imgWrap.appendChild(side);
    body.appendChild(imgWrap);

    body.appendChild(field('Image alt text', p.imageAlt, function (v) { p.imageAlt = v; }, {
      hint: 'What the picture shows, for screen readers and search engines.'
    }));

    body.appendChild(field('Tablet image path', p.imageTablet, function (v) { p.imageTablet = v.trim(); }, {
      hint: 'Optional. The 4:3 crop shown in the tablet mockup. Empty means the main image is used.'
    }));
    body.appendChild(field('Phone image path', p.imagePhone, function (v) { p.imagePhone = v.trim(); }, {
      hint: 'Optional. The tall crop shown in the phone mockup. Empty means the main image is used.'
    }));

    body.appendChild(field('Live link', p.liveUrl, function (v) { p.liveUrl = v.trim(); }, { hint: 'Leave empty to hide the "Live demo" link.' }));
    body.appendChild(field('Code link', p.codeUrl, function (v) { p.codeUrl = v.trim(); }, { hint: 'Leave empty to hide the "Code" link.' }));
    body.appendChild(lineList('Tags', p.tags, { rows: 4, hint: 'One per line, e.g. React.' }));

    setThumb();
    return card;
  }

  function compressImage(file) {
    var maxW = 1600;
    return new Promise(function (resolve, reject) {
      function finish(src, w, h) {
        var scale = w > maxW ? maxW / w : 1;
        var ow = Math.round(w * scale);
        var oh = Math.round(h * scale);
        var canvas = document.createElement('canvas');
        canvas.width = ow;
        canvas.height = oh;
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, ow, oh);
        ctx.drawImage(src, 0, 0, ow, oh);
        var dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        resolve({ b64: dataUrl.split(',')[1], width: ow, height: oh });
      }
      if (typeof createImageBitmap === 'function') {
        createImageBitmap(file).then(function (bmp) {
          finish(bmp, bmp.width, bmp.height);
        }).catch(function () { viaImg(); });
      } else viaImg();

      function viaImg() {
        var url = URL.createObjectURL(file);
        var img = new Image();
        img.onload = function () {
          finish(img, img.naturalWidth, img.naturalHeight);
          URL.revokeObjectURL(url);
        };
        img.onerror = function () {
          URL.revokeObjectURL(url);
          reject(new Error('unsupported file'));
        };
        img.src = url;
      }
    });
  }

  /* ---------------- preview ---------------- */

  function schedulePreview() {
    clearTimeout(state.previewTimer);
    state.previewTimer = setTimeout(refreshPreview, 400);
  }

  function previewHtml() {
    var html = window.renderSite(state.content);
    state.pendingImages.forEach(function (im) {
      html = html.split(im.path).join(im.dataUrl);
    });
    /* point relative assets at the live site so the preview looks like the real page,
       without needing a <base> tag (which the page CSP limits to this origin) */
    return html.replace(/(src|href)="(?!https?:|mailto:|data:|#|\/)([^"]*)"/g, function (m, a, u) {
      return a + '="' + SITE + u + '"';
    });
  }

  function refreshPreview() {
    if (!state.content) return;
    var frame = $('#preview');
    if (!frame) return;
    frame.srcdoc = previewHtml();
  }

  /* ---------------- save ---------------- */

  function commitFiles(files, message) {
    return window.oaGit.commitFiles({
      owner: OWNER, repo: REPO, branch: BRANCH, token: state.token
    }, files, message);
  }

  function waitForPublish(iso, ms) {
    var started = Date.now();
    function again() {
      if (Date.now() - started > ms) return Promise.resolve(false);
      return fetch(SITE + 'content.json?v=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (j && j.updatedAt === iso) return true;
          return sleep(5000).then(again);
        })
        .catch(function () { return sleep(5000).then(again); });
    }
    return again();
  }

  function save() {
    if (state.saving || !state.content) return;
    var problems = validate(state.content);
    if (problems.length) {
      toast(problems[0] + (problems.length > 1 ? ' (' + (problems.length - 1) + ' more to fix)' : ''), 'bad');
      return;
    }
    state.saving = true;
    updateSaveState();
    setStatus('Saving…');

    var iso = new Date().toISOString();
    state.content.updatedAt = iso;
    var json = JSON.stringify(state.content, null, 2) + '\n';
    var html = window.renderSite(state.content);
    var files = [
      { path: 'content.json', content: json },
      { path: 'index.html', content: html }
    ];
    state.pendingImages.forEach(function (im) {
      files.push({ path: im.path, b64: im.b64 });
    });

    var message = 'Update site content from the admin dashboard';

    commitFiles(files, message).then(function (commit) {
      state.pendingImages = [];
      state.dirty = false;
      state.saving = false;
      state.lastSavedAt = iso;
      setStatus('Saved · publishing…');
      updateSaveState();
      toast('Saved. GitHub is publishing the new page…');
      var note = $('#saved-note');
      note.textContent = '';
      var a = el('a', null, 'View the commit');
      a.href = commit.commitUrl || ('https://github.com/' + OWNER + '/' + REPO + '/commit/' + commit.commitSha);
      a.target = '_blank';
      a.rel = 'noopener';
      note.appendChild(a);
      renderEditor();
      refreshPreview();
      return waitForPublish(iso, 150000).then(function (live) {
        if (live) {
          setStatus('Live');
          toast('Your change is live on the site.');
        } else {
          setStatus('Saved');
          toast('Saved to GitHub. The live page can take a minute or two to update.');
        }
      });
    }).catch(function (e) {
      state.saving = false;
      updateSaveState();
      setStatus('Save failed', 'bad');
      if (e.status === 422) {
        toast('The site changed on GitHub while you were editing. Reload this page to get the newest version, then make your edit again.', 'bad');
      } else if (e.status === 401) {
        toast('GitHub rejected the token. Sign out and paste a new one.', 'bad');
      } else if (e.status === 403) {
        toast('This token is not allowed to write to the repository. Check that Contents is set to Read and write.', 'bad');
      } else {
        toast('Could not save: ' + e.message, 'bad');
      }
    });
  }

  /* ---------------- wiring ---------------- */

  function boot() {
    var tokenLink = $('#token-link');
    if (tokenLink) tokenLink.href = TOKEN_URL;

    $('#signin').addEventListener('click', function () {
      signIn($('#token').value, $('#remember').checked).catch(function (e) {
        $('#gate-msg').textContent = e.message || String(e);
      });
    });
    $('#token').addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') $('#signin').click();
    });
    $('#save').addEventListener('click', save);
    $('#signout').addEventListener('click', function () {
      if (state.dirty && !confirm('You have unsaved changes. Sign out anyway?')) return;
      signOut();
    });
    var pt = $('#preview-toggle');
    if (pt) pt.addEventListener('click', function () {
      document.body.classList.toggle('preview-open');
      $('#preview-pane').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('#preview-open').addEventListener('click', function () {
      var w = window.open('', '_blank');
      if (w) {
        w.document.open();
        w.document.write(previewHtml());
        w.document.close();
      }
    });
    document.addEventListener('keydown', function (ev) {
      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 's') {
        ev.preventDefault();
        if (!$('#save').hidden) save();
      }
    });
    window.addEventListener('beforeunload', function (ev) {
      if (state.dirty) {
        ev.preventDefault();
        ev.returnValue = '';
      }
    });

    // Only tokens saved alongside the explicit opt-in marker survive a reload.
    try {
      var rememberToken = localStorage.getItem(LS_REMEMBER) === 'true';
      var saved = rememberToken ? localStorage.getItem(LS_TOKEN) : null;
      if (!rememberToken) {
        localStorage.removeItem(LS_TOKEN);
        localStorage.removeItem(LS_REMEMBER);
      }
      if (saved) {
        setStatus('Signing in…');
        signIn(saved, true).catch(function (e) {
          $('#gate-msg').textContent = 'The saved token no longer works. Paste a new one. (' + (e.message || e) + ')';
          setStatus('Not signed in', 'quiet');
          $('#gate').hidden = false;
          $('#app').hidden = true;
        });
        return;
      }
    } catch (storageError) {
      // Storage may be unavailable. Sign-in still works for this session.
    }
    $('#gate').hidden = false;
    setStatus('Not signed in', 'quiet');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
