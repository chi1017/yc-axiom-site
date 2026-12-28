/* 示範網站共用：預約／聯絡表單送出時，把填寫內容整理成訊息，開啟 YC AXIOM 的 LINE（也可改用 Email）。
   原本頁面的送出效果照常顯示；訂閱電子報、搜尋這類表單不處理。 */
(function () {
  var LINE_ID = '@788cblaq', MAIL = 'ycaxiom@gmail.com';
  var store = (document.title.split(/[|｜–—-]/)[0] || '示範網站').trim();
  var lastMsg = '';

  function eligible(f) {
    var sig = ((f.id || '') + ' ' + (f.className || '') + ' ' + (f.getAttribute('action') || '')).toLowerCase();
    if (/news|subscri|search|login/.test(sig)) return false;
    var fields = f.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]),select,textarea');
    return fields.length >= 2;
  }
  function labelOf(el) {
    var t = '';
    if (el.id) { var l = document.querySelector('label[for="' + el.id + '"]'); if (l) t = l.textContent; }
    if (!t) { var c = el.closest('label'); if (c) t = c.textContent.replace(el.value || '', ''); }
    if (!t) { var p = el.parentElement; while (p && !t && p.tagName !== 'FORM') { var lb = p.querySelector('label'); if (lb && !lb.contains(el)) t = lb.textContent; p = p.parentElement; } }
    if (!t) t = el.getAttribute('aria-label') || el.placeholder || el.name || '';
    return t.replace(/[*＊]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24);
  }
  function groupLabel(el) {
    var g = el.closest('fieldset'), lg = g && g.querySelector('legend');
    if (lg) return lg.textContent.replace(/[*＊]/g, '').trim().slice(0, 24);
    var n = (el.closest('label') || el).parentElement;
    for (var i = 0; n && i < 5 && n.tagName !== 'FORM'; i++, n = n.parentElement) {
      var kids = n.children;
      for (var j = 0; j < kids.length; j++) {
        var c = kids[j];
        if (/^(LABEL|P|SPAN|H\d|LEGEND|DIV)$/.test(c.tagName) && !c.querySelector('input,select,textarea') && !c.contains(el)) {
          var t = c.textContent.replace(/[*＊]/g, '').replace(/\s+/g, ' ').trim();
          if (t && t.length <= 30) return t;
        }
      }
    }
    return '';
  }
  function build(f) {
    var rows = [], seen = {};
    f.querySelectorAll('input,select,textarea').forEach(function (el) {
      var ty = (el.type || '').toLowerCase();
      if (/hidden|submit|button|reset|file|password/.test(ty) || el.disabled) return;
      if ((ty === 'radio' || ty === 'checkbox') && !el.checked) return;
      var v = el.tagName === 'SELECT' ? (el.options[el.selectedIndex] || {}).text : el.value;
      v = (v || '').trim(); if (!v) return;
      var k = labelOf(el) || '欄位';
      if (ty === 'radio' || ty === 'checkbox') { v = labelOf(el) || v; k = groupLabel(el) || '勾選項目'; }
      if (seen[k]) { seen[k].v += '、' + v; return; }
      seen[k] = { k: k, v: v }; rows.push(seen[k]);
    });
    if (!rows.length) return '';
    return '【' + store + '｜網站詢問】\n' + rows.map(function (r) { return r.k + '：' + r.v; }).join('\n');
  }
  function openMail(msg) {
    location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(store + ' 網站詢問') + '&body=' + encodeURIComponent(msg);
  }

  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || f.tagName !== 'FORM' || !eligible(f)) return;
    if (f.checkValidity && !f.checkValidity()) return;
    var msg = build(f);
    if (!msg) return;
    lastMsg = msg;
    window.open('https://line.me/R/oaMessage/' + LINE_ID + '/?' + encodeURIComponent(msg), '_blank', 'noopener');
  }, true);

  function addNotes() {
    document.querySelectorAll('form').forEach(function (f) {
      if (!eligible(f) || f.querySelector('.ycd-note')) return;
      var btns = f.querySelectorAll('button[type=submit],input[type=submit],button:not([type])');
      var btn = btns[btns.length - 1]; if (!btn) return;
      var p = document.createElement('p');
      p.className = 'ycd-note';
      p.style.cssText = 'margin:10px 0 0;font-size:12px;line-height:1.6;opacity:.75;text-align:center';
      p.innerHTML = '送出後會開啟 LINE，把內容傳給我們；也可以<a href="#" style="text-decoration:underline;margin-left:2px">改用 Email</a>';
      p.querySelector('a').addEventListener('click', function (ev) {
        ev.preventDefault();
        var m = build(f) || lastMsg;
        if (!m) { alert('請先填寫表單內容'); return; }
        openMail(m);
      });
      btn.insertAdjacentElement('afterend', p);
    });
  }
  function start() {
    addNotes();
    var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(addNotes, 120); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
