(function () {
  'use strict';
  var C = window.WEDDING || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  document.documentElement.classList.add('js');

  /* ── 날짜: 어느 나라에서 열어도 한국 날짜 기준 ── */
  var today = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
  var left = Math.round((Date.parse('2027-03-06') - Date.parse(today)) / 864e5);
  var dday = $('#dday');
  if (left > 0) dday.innerHTML = '윤호 재현의 결혼식이 <b>' + left + '일</b> 남았습니다';
  else if (left === 0) dday.innerHTML = '윤호 재현의 결혼식이 <b>오늘</b>입니다';
  else dday.innerHTML = '윤호 재현이 결혼한 지 <b>' + (1 - left) + '일</b>째입니다';

  /* ── 2027년 3월 달력 (1일 = 월요일) ── */
  var sprout = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 15V8" stroke="#6fa31f" stroke-width="1.6" stroke-linecap="round"/><path d="M8 9C8 5 5 3 1 3c0 4 3 6 7 6Z" fill="#9ccc3c"/><path d="M8 8c0-4 2.5-6 7-6 0 4-2.5 6-7 6Z" fill="#83b92b"/></svg>';
  var html = '', n = 0;
  for (var w = 0; w < 5; w++) {
    html += '<tr>';
    for (var d = 0; d < 7; d++) {
      n = w * 7 + d;
      if (n < 1 || n > 31) { html += '<td></td>'; continue; }
      var red = d === 0 || n === 1 ? ' class="sun"' : '';
      html += '<td' + red + '><span class="d' + (n === 6 ? ' big"><svg class="dab" viewBox="0 0 44 44" aria-hidden="true"><path d="M22.6 3.2c8.9-.7 17.4 5.3 18.7 15.1 1.3 9.8-5.2 20-15.7 22.3C15 42.9 4.3 37.2 3 25.5 1.8 14.3 10.5 4.2 22.6 3.2Z"/></svg><small>경칩' + sprout + '</small>' : '">') + '<i>' + n + '</i>' + '</span></td>';
    }
    html += '</tr>';
  }
  $('#cal').innerHTML = html;

  /* ── 스크롤 등장 ── */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else $$('.reveal').forEach(function (el) { el.classList.add('in'); });

  /* ── 안내 토스트 · 복사 ── */
  var tt;
  function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 2200); }
  function copy(text, msg) {
    function old() {
      var a = document.createElement('textarea'), ok = false;
      a.value = text; a.readOnly = true; a.style.cssText = 'position:fixed;top:0;opacity:0;font-size:16px';
      document.body.appendChild(a); a.select(); a.setSelectionRange(0, text.length);
      try { ok = document.execCommand('copy'); } catch (e) {}
      a.remove(); toast(ok ? msg : '복사하지 못했습니다. 길게 눌러 복사해주세요');
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { toast(msg); }, old);
    else old();
  }
  $$('[data-copy]').forEach(function (b) { b.onclick = function () { copy(b.dataset.copy, b.dataset.done); }; });

  /* ── 팝업: 뒤로가기 버튼으로도 닫힘 ── */
  var cur = null, back = null;
  function show(el) {
    cur = el; el.hidden = false; el.scrollTop = 0; document.body.classList.add('lock'); $('#page').inert = true;
    var x = $('.x', el); if (x) x.focus({ preventScroll: true });
  }
  function hide() {
    if (!cur) return;
    cur.hidden = true; cur = null; document.body.classList.remove('lock'); $('#page').inert = false;
    if (back && back.focus) back.focus({ preventScroll: true });
  }
  function open(id) {
    if (cur) { cur.hidden = true; } else { back = document.activeElement; history.pushState({ layer: 1 }, ''); }
    if (id === 'rsvp') resetForm();
    show($('#' + id));
  }
  function close() { if (!cur) return; if (history.state && history.state.layer) history.back(); else hide(); }
  window.addEventListener('popstate', hide);
  if (history.state && history.state.layer) history.replaceState(null, '');
  $$('[data-close]').forEach(function (b) { b.onclick = close; });
  $$('[data-open]').forEach(function (b) { b.onclick = function () { open(b.dataset.open); }; });
  $$('[data-swap]').forEach(function (b) { b.onclick = function () { open(b.dataset.swap); }; });
  $$('.layer').forEach(function (l) { l.addEventListener('click', function (e) { if (e.target === l) close(); }); });
  document.addEventListener('keydown', function (e) {
    if (!cur) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      var f = $$('button,input,a[href]', cur).filter(function (x) { return !x.disabled && x.offsetParent !== null; });
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
    if (cur.id === 'viewer') { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); }
  });

  /* ── 첫 화면 팝업 ── */
  $('#hideToday').onclick = function () { store.set('introHidden', today); close(); };
  if (left >= 0 && store.get('introHidden') !== today && store.get('rsvpDone') !== '1')
    setTimeout(function () { if (!cur) open('intro'); }, 900);

  /* ── RSVP ── */
  var form = $('#form'), guests = 0, sending = false;
  function drawGuests() {
    $('#guests').textContent = guests + '명';
    $('#total').textContent = '본인 포함 총 ' + (guests + 1) + '명';
    $('[data-step="-1"]').disabled = guests <= 0; $('[data-step="1"]').disabled = guests >= 10;
  }
  function resetForm() {
    if (sending) return;
    form.hidden = false; $('#done').hidden = true; $('#err').textContent = '';
    // 지난번에 고른 '참석이 어려워요'가 남아 인원 칸이 숨은 채로 열리지 않게 합니다.
    $$('[name="attend"]', form).forEach(function (r) { if (r.value === '불참') r.checked = false; });
    $('#guestsField').hidden = false; drawGuests();
  }
  $$('[data-step]').forEach(function (b) { b.onclick = function () { guests = Math.max(0, Math.min(10, guests + Number(b.dataset.step))); drawGuests(); }; });
  form.addEventListener('change', function () { $('#err').textContent = ''; $('#guestsField').hidden = form.elements.attend.value === '불참'; });
  function finish(title, msg) { form.hidden = true; $('#done').hidden = false; $('#doneT').textContent = title; $('#doneMsg').textContent = msg; if (cur) $('#doneT').focus(); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    var f = form.elements, name = f.name.value.trim(), err = $('#err');
    if (!f.side.value) { err.textContent = '어느 분의 하객이신지 선택해주세요.'; return; }
    if (!f.attend.value) { err.textContent = '참석 여부를 선택해주세요.'; return; }
    if (!name) { err.textContent = '성함을 입력해주세요.'; f.name.focus(); return; }
    var yes = f.attend.value === '참석';
    if (!C.rsvpUrl) { finish('미리보기입니다', '구글 시트가 아직 연결되지 않아 저장되지 않았습니다.'); return; }
    sending = true; err.textContent = ''; $('#submit').disabled = true; $('#submit').textContent = '전달하는 중…';
    var ctl = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (ctl) ctl.abort(); }, 20000);
    // 본문을 문자열로 보내야 Apps Script 가 사전 요청(CORS preflight) 없이 받습니다.
    fetch(C.rsvpUrl, { method: 'POST', body: JSON.stringify({ side: f.side.value, attend: f.attend.value, name: name, guests: yes ? guests : 0 }), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (!r.ok) throw new Error(r.error);
        store.set('rsvpDone', '1'); form.reset(); guests = 0; $('#guestsField').hidden = false;
        finish('감사합니다', yes ? '3월 6일, 기쁜 마음으로 기다리겠습니다.' : '전해주신 마음 소중히 간직하겠습니다.');
      })
      .catch(function () { err.textContent = '전달하지 못했습니다. 잠시 후 다시 시도해주세요.'; })
      .then(function () { clearTimeout(timer); sending = false; $('#submit').disabled = false; $('#submit').textContent = '전달하기'; });
  });

  /* ── 계좌 ── */
  function tab(side) {
    $$('[data-tab]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.tab === side); });
    var ul = $('#accList'); ul.textContent = '';
    ((C.accounts || {})[side] || []).forEach(function (a) {
      var li = document.createElement('li'), box = document.createElement('div'), s = document.createElement('small'), b = document.createElement('b'), p = document.createElement('p');
      s.textContent = a.role; b.textContent = a.name; p.textContent = a.number ? a.bank + ' ' + a.number : '계좌번호 준비 중';
      box.append(s, b, p); li.append(box);
      if (a.number) { var c = document.createElement('button'); c.type = 'button'; c.textContent = '복사'; c.setAttribute('aria-label', a.name + ' 계좌번호 복사'); c.onclick = function () { copy(a.bank + ' ' + a.number, '계좌번호를 복사했습니다'); }; li.append(c); }
      ul.append(li);
    });
  }
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { tab(b.dataset.tab); }; });
  $$('[data-account]').forEach(function (b) { b.onclick = function () { tab(b.dataset.account); open('account'); }; });

  /* ── 갤러리: 처음엔 9장, 누르면 20장을 옆으로 넘겨 봄 ── */
  var N = 20, SHOWN = 9, idx = 1, track = $('#track');
  var src = function (i, s) { return 'assets/img/g' + (i < 10 ? '0' : '') + i + (s || '') + '.jpg'; };
  function pic(url) { var im = document.createElement('img'); im.alt = ''; im.width = 420; im.height = 630; if (url) im.src = url; return im; }
  for (var i = 1; i <= N; i++) (function (i) {
    var slide = document.createElement('div'), full = pic(); full.alt = '갤러리 사진 ' + i; slide.append(full); track.append(slide);
    if (i > SHOWN) return;
    var b = document.createElement('button'), im = pic(); b.type = 'button'; im.loading = 'lazy'; im.src = src(i, '_s'); b.append(im);
    b.setAttribute('aria-label', '사진 ' + i + ' 크게 보기');
    if (i === SHOWN) {
      var more = document.createElement('span'); more.className = 'more'; more.innerHTML = '<b>+' + (N - SHOWN) + '</b>더 보기';
      b.append(more); b.setAttribute('aria-label', '사진 더 보기, 전체 ' + N + '장');
    }
    b.onclick = function () { open('viewer'); jump(i, false); warm(i); }; $('#grid').append(b);
  })(i);
  // 큰 사진이 도착하기 전에는 작은 사진을 먼저 보여주고, 실패하면 다시 받습니다.
  function load(k, next) {
    var s = track.children[k - 1], im = s && s.firstChild, tries = 0;
    if (!im || im.getAttribute('src')) { if (next) next(); return; }
    im.onload = function () { im.classList.add('ok'); if (next) next(); };
    im.onerror = function () { if (++tries < 4) setTimeout(function () { im.src = src(k) + '?r=' + tries; }, tries * 1000); else if (next) next(); };
    im.src = src(k);
  }
  // 크게 보기를 열면 나머지 사진도 가까운 순서로 한 장씩 미리 받아둡니다.
  var warmed = false;
  function warm(from) {
    if (warmed) return; warmed = true;
    var q = [];
    for (var k = 1; k <= N; k++) { track.children[k - 1].style.backgroundImage = 'url(' + src(k, '_s') + ')'; q.push(k); }
    q.sort(function (a, b) { return Math.abs(a - from) - Math.abs(b - from); });
    (function step() { if (q.length) load(q.shift(), step); })();
  }
  function mark(i) {
    idx = i; $('#count').textContent = i + ' / ' + N;
    [i, i + 1, i - 1, i + 2].forEach(function (k) { load(k); });
    $('.prev').hidden = i === 1; $('.next').hidden = i === N;
  }
  function jump(i, smooth) {
    i = Math.max(1, Math.min(N, i)); mark(i);
    track.scrollTo({ left: (i - 1) * track.clientWidth, behavior: smooth ? 'smooth' : 'instant' });
  }
  function go(k) { jump(idx + k, true); }
  $('.prev').onclick = function () { go(-1); }; $('.next').onclick = function () { go(1); };
  var st;
  track.addEventListener('scroll', function () {
    clearTimeout(st); st = setTimeout(function () { if (!cur) return; var i = Math.round(track.scrollLeft / track.clientWidth) + 1; if (i !== idx) mark(i); }, 60);
  }, { passive: true });
  window.addEventListener('resize', function () { if (cur && cur.id === 'viewer') jump(idx, false); });

  /* ── 신랑 손글씨 자리 ── */
  if (C.groomMessage) { $('#groomNote').textContent = C.groomMessage; $('#groomNote').hidden = false; }

  /* ── 공유 ── */
  var url = C.siteUrl || location.href.split(/[?#]/)[0], title = document.title, desc = '2027년 3월 6일(토) 오후 2시, 이라운지 서울대점';
  $('#copyBtn').onclick = function () { copy(url, '청첩장 주소를 복사했습니다'); };
  function script(s, cb) { var e = document.createElement('script'); e.src = s; e.onload = cb; document.head.append(e); }
  $('#shareBtn').onclick = function () {
    if (navigator.share) navigator.share({ title: title, text: desc, url: url }).catch(function (e) { if (e.name !== 'AbortError') copy(url, '청첩장 주소를 복사했습니다'); });
    else copy(url, '청첩장 주소를 복사했습니다');
  };
  if (C.kakaoJsKey) {
    script('https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js', function () {
      Kakao.init(C.kakaoJsKey);
      var link = { mobileWebUrl: url, webUrl: url };
      $('#shareBtn').textContent = '카카오톡으로 전하기';
      $('#shareBtn').onclick = function () {
        Kakao.Share.sendDefault({ objectType: 'feed', content: { title: title, description: desc, imageUrl: new URL('assets/img/share.jpg', url).href, imageWidth: 800, imageHeight: 800, link: link }, buttons: [{ title: '청첩장 보기', link: link }] });
      };
    });
  }

  /* ── 네이버 지도 ── */
  var box = $('#navermap'), local = /^(localhost|127\.0\.0\.1|)$/.test(location.hostname);
  function noMap(m) { box.textContent = local ? m : ''; box.className = 'empty'; box.hidden = !local; }
  if (C.naverMapKey) {
    window.navermap_authFailure = function () { noMap('네이버 지도 인증에 실패했습니다. Client ID와 등록한 주소를 확인해주세요.'); };
    script('https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=' + encodeURIComponent(C.naverMapKey), function () {
      if (!window.naver || !naver.maps) return;
      box.hidden = false;
      var at = new naver.maps.LatLng(37.4487, 126.951);
      // 페이지를 스크롤하다 지도에 걸리지 않도록 한 손가락 이동은 끄고, 확대·축소만 켭니다.
      var map = new naver.maps.Map(box, { center: at, zoom: 17, draggable: false, scrollWheel: false, zoomControl: true, zoomControlOptions: { position: naver.maps.Position.TOP_RIGHT, style: naver.maps.ZoomControlStyle.SMALL } });
      new naver.maps.Marker({ map: map, position: at, title: '이라운지 서울대점' });
    });
  } else noMap('네이버 지도 자리입니다. (Client ID를 넣으면 표시됩니다)');
  $('#tmap').onclick = function (e) { if (!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) { e.preventDefault(); toast('티맵은 휴대폰에서 열 수 있습니다'); } };
})();
