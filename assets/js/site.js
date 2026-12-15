(function () {
  var html = document.documentElement;
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function param(n) { var m = new RegExp('[?&]' + n + '=([^&]+)').exec(location.search); return m ? decodeURIComponent(m[1]) : null; }

  function setLang(l) {
    l = l === 'en' ? 'en' : 'ar';
    html.setAttribute('data-lang', l);
    html.setAttribute('lang', l);
    html.setAttribute('dir', l === 'ar' ? 'rtl' : 'ltr');
    store('site.lang', l);
    var opts = document.querySelectorAll('option[data-t-en]');
    for (var q = 0; q < opts.length; q++) {
      var o = opts[q];
      o.textContent = o.getAttribute(l === 'ar' ? 'data-t-ar' : 'data-t-en');
    }
    var phs = document.querySelectorAll('[data-ph-en]');
    for (var w = 0; w < phs.length; w++) {
      var p = phs[w];
      p.setAttribute('placeholder', p.getAttribute(l === 'ar' ? 'data-ph-ar' : 'data-ph-en'));
    }
    var b = document.querySelectorAll('[data-lang-btn]');
    for (var i = 0; i < b.length; i++) {
      var on = b[i].getAttribute('data-lang-btn') === l;
      b[i].classList.toggle('is-on', on);
      b[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }
  function setTheme(t) {
    t = t === 'light' ? 'light' : 'dark';
    html.setAttribute('data-theme', t);
    store('site.theme', t);
    var b = document.querySelector('[data-theme-toggle]');
    if (b) b.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t === 'dark' ? '#080b10' : '#f6f7f9');
  }

  setLang(param('lang') || read('site.lang') || html.getAttribute('data-lang') || 'en');
  setTheme(param('theme') || read('site.theme') || html.getAttribute('data-theme') || 'dark');
  if (param('rv') === '0') html.classList.add('no-rv');

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var lb = t.closest('[data-lang-btn]');
    if (lb) { setLang(lb.getAttribute('data-lang-btn')); return; }
    var tb = t.closest('[data-theme-toggle]');
    if (tb) { setTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); return; }
    var bg = t.closest('[data-burger]');
    if (bg) {
      var mn = document.querySelector('.mnav');
      if (mn) { var on = mn.classList.toggle('on'); bg.setAttribute('aria-expanded', on ? 'true' : 'false'); }
      return;
    }
    var cb = t.closest('[data-copy]');
    if (cb) {
      var fig = cb.closest('.code'); var code = fig && fig.querySelector('code');
      if (code && navigator.clipboard) {
        navigator.clipboard.writeText(code.textContent).then(function () {
          var old = cb.textContent; cb.textContent = '✓'; setTimeout(function () { cb.textContent = old; }, 1200);
        });
      }
      return;
    }
    var sh = t.closest('[data-lb]');
    if (sh) {
      var img = sh.tagName === 'IMG' ? sh : sh.querySelector('img');
      var box = document.querySelector('.lb');
      if (img && box) { box.querySelector('img').src = img.src; box.classList.add('on'); }
      return;
    }
    if (t.closest('.lb-x') || (t.classList && t.classList.contains('lb'))) {
      var b2 = document.querySelector('.lb'); if (b2) { b2.classList.remove('on'); }
      return;
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { var b = document.querySelector('.lb'); if (b) b.classList.remove('on'); }
  });

  // scroll progress
  var bar = document.querySelector('.progress');
  function onScroll() {
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // reveal
  var rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    for (var i = 0; i < rv.length; i++) io.observe(rv[i]);
  } else {
    for (var j = 0; j < rv.length; j++) rv[j].classList.add('in');
  }
  setTimeout(function () { for (var k = 0; k < rv.length; k++) rv[k].classList.add('in'); }, 2500);

  // counters
  var nums = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && nums.length) {
    var io2 = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        var el = x.target, to = parseFloat(el.getAttribute('data-count')) || 0, cur = 0, step = Math.max(1, Math.round(to / 26));
        var suffix = el.getAttribute('data-suffix') || '';
        var tick = setInterval(function () {
          cur += step; if (cur >= to) { cur = to; clearInterval(tick); }
          el.textContent = cur + suffix;
        }, 28);
        io2.unobserve(el);
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    for (var m = 0; m < nums.length; m++) io2.observe(nums[m]);
  }

  // footer year
  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- contact form ----------
     Change the address below if the contact address changes. It is the only
     place the address appears in this script.
  ------------------------------------------------------------------------- */
  var CONTACT_EMAIL = 'progkady161@gmail.com';

  function kadyBindContactForms() {
    var forms = document.querySelectorAll('form[data-contact]');
    Array.prototype.forEach.call(forms, function (old) {
      /* Bind on a clone, so a handler attached by an older script is dropped
         and the form is never submitted twice. */
      var form = old.cloneNode(true);
      old.parentNode.replaceChild(form, old);

      var msg = form.querySelector('.form-msg');
      var btn = form.querySelector('[type="submit"]');
      var oldLabel = btn ? btn.textContent : '';
      var mail = (form.getAttribute('data-mail') || '').trim() || CONTACT_EMAIL;

      function ar() { return document.documentElement.getAttribute('data-lang') === 'ar'; }
      function T(a, b) { return ar() ? a : b; }
      function show(kind, html) {
        if (!msg) return;
        msg.className = 'form-msg on ' + kind;
        msg.innerHTML = html;
      }
      function val(n) { var el = form.querySelector('[name="' + n + '"]'); return el ? el.value.trim() : ''; }

      form.addEventListener('submit', function (ev) {
        ev.preventDefault();

        var hp = form.querySelector('[name="company_website"]');
        if (hp && hp.value) return;

        var name = val('name'), email = val('email'), message = val('message');
        var mailto = 'mailto:' + mail +
          '?subject=' + encodeURIComponent('Message from the website - ' + name) +
          '&body=' + encodeURIComponent(message + '\n\n' + name + '\n' + email + '\n' + (val('topic') || ''));
        var mailLink = '<a href="' + mailto + '"><b>' + mail + '</b></a>';

        if (!name || !email || !message) {
          show('bad', T('اكتب الاسم والإيميل والرسالة قبل الإرسال.', 'Please fill in your name, email and message.'));
          return;
        }
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
          show('bad', T('الإيميل مش صحيح.', 'That email address does not look right.'));
          return;
        }

        var endpoint = (form.getAttribute('data-endpoint') || '').trim();
        if (!endpoint || endpoint.indexOf('PASTE_') === 0) {
          show('warn', T('الإرسال من الصفحة مش متاح دلوقتي. ابعتلنا على ',
                         'Sending from this page is not available right now. Email us at ') + mailLink +
            '<div style="margin-top:12px"><a class="btn btn-sm btn-primary" href="' + mailto + '">' +
            T('افتح الإيميل وابعت', 'Open email and send') + '</a></div>');
          return;
        }

        if (navigator.onLine === false) {
          show('bad', T('النت واقف، فالرسالة مابعتتش. ابعتلنا على ',
                        'You appear to be offline, so the message was not sent. Email us at ') + mailLink);
          return;
        }

        /* Post into a hidden iframe. A plain form post needs no CORS headers, so
           the message goes through whenever the network is up, and nothing here
           depends on reading a response. */
        var frameName = 'cf' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        var frame = document.createElement('iframe');
        frame.name = frameName;
        frame.setAttribute('aria-hidden', 'true');
        frame.setAttribute('tabindex', '-1');
        frame.style.cssText = 'position:absolute;width:0;height:0;border:0;left:-9999px;top:0';
        document.body.appendChild(frame);

        var post = document.createElement('form');
        post.method = 'POST';
        post.action = endpoint;
        post.target = frameName;
        post.style.display = 'none';
        function add(n, v) {
          var i = document.createElement('input');
          i.type = 'hidden'; i.name = n; i.value = v;
          post.appendChild(i);
        }
        add('name', name); add('email', email); add('topic', val('topic')); add('message', message);
        add('page', location.pathname.split('/').pop() || 'index.html');
        add('lang', ar() ? 'ar' : 'en');
        add('ts', new Date().toISOString());
        add('company_website', '');
        document.body.appendChild(post);

        if (btn) { btn.disabled = true; btn.textContent = '…'; }
        show('warn', T('بنبعت…', 'Sending…'));

        var done = false, submittedAt = 0;

        function finish() {
          if (done) return;
          done = true;
          if (btn) { btn.disabled = false; btn.textContent = oldLabel; }
          form.reset();
          show('ok', T('وصلت. هنرد عليك في أقرب وقت.', 'Sent. We will get back to you soon.') +
            '<div style="margin-top:8px;font-size:13.5px;opacity:.85">' +
            T('لو مردّناش عليك في يوم عمل، ابعتلنا على ',
              'If you do not hear back within a working day, email us at ') + mailLink + '</div>');
          try {
            if (post.parentNode) post.parentNode.removeChild(post);
            if (frame.parentNode) frame.parentNode.removeChild(frame);
          } catch (e) {}
        }

        /* The page answered, if the browser reports it. Success does not wait
           for this: the request has already left the browser. */
        frame.addEventListener('load', function () {
          if (submittedAt) finish();
        });

        setTimeout(function () { submittedAt = Date.now(); post.submit(); }, 60);
        setTimeout(finish, 1200);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', kadyBindContactForms);
  } else {
    kadyBindContactForms();
  }
})();
