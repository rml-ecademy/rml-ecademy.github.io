(function () {
  var $ = function (id) { return document.getElementById(id); };
  var DEV = /[?&]dev=1/.test(location.search) || !!window.COLREG_DEV;
  /* official structure: every rule and annex is listed; those without lessons yet show as in preparation */
  var OUTLINE = [
    ['Part A · General', [[null, [[1, 'Application'], [2, 'Responsibility'], [3, 'General definitions']]]]],
    ['Part B · Steering and Sailing Rules', [
      ['Section I · Conduct of vessels in any condition of visibility', [[4, 'Application'], [5, 'Look-out'], [6, 'Safe speed'], [7, 'Risk of collision'], [8, 'Action to avoid collision'], [9, 'Narrow channels'], [10, 'Traffic separation schemes']]],
      ['Section II · Conduct of vessels in sight of one another', [[11, 'Application'], [12, 'Sailing vessels'], [13, 'Overtaking'], [14, 'Head-on situation'], [15, 'Crossing situation'], [16, 'Action by give-way vessel'], [17, 'Action by stand-on vessel'], [18, 'Responsibilities between vessels']]],
      ['Section III · Conduct of vessels in restricted visibility', [[19, 'Conduct of vessels in restricted visibility']]]]],
    ['Part C · Lights and Shapes', [[null, [[20, 'Application'], [21, 'Definitions'], [22, 'Visibility of lights'], [23, 'Power-driven vessels underway'], [24, 'Towing and pushing'], [25, 'Sailing vessels underway and vessels under oars'], [26, 'Fishing vessels'], [27, 'Vessels not under command or restricted in their ability to manoeuvre'], [28, 'Vessels constrained by their draught'], [29, 'Pilot vessels'], [30, 'Anchored vessels and vessels aground'], [31, 'Seaplanes']]]]],
    ['Part D · Sound and Light Signals', [[null, [[32, 'Definitions'], [33, 'Equipment for sound signals'], [34, 'Manoeuvring and warning signals'], [35, 'Sound signals in restricted visibility'], [36, 'Signals to attract attention'], [37, 'Distress signals']]]]],
    ['Part E · Exemptions', [[null, [[38, 'Exemptions']]]]],
    ['Part F · Verification of Compliance with the Provisions of the Convention', [[null, [[39, 'Definitions'], [40, 'Application'], [41, 'Verification of compliance']]]]],
    ['Annexes', [[null, [['I', 'Positioning and technical details of lights and shapes'], ['II', 'Additional signals for fishing vessels fishing in close proximity'], ['III', 'Technical details of sound signal appliances'], ['IV', 'Distress signals']]]]]
  ];
  var byRule = {}, order = COLREG, partOf = {}, titleOf = {};
  OUTLINE.forEach(function (p) { p[1].forEach(function (s) { s[1].forEach(function (r) { partOf[r[0]] = p[0]; titleOf[r[0]] = r[1]; }); }); });
  order.forEach(function (v, i) { v.i = i; (byRule[v.rule] = byRule[v.rule] || []).push(v); });
  var store = { done: {}, last: null, as: {} };
  try { var sv = JSON.parse(localStorage.getItem('ecademy.colreg.v1') || 'null'); if (sv && sv.done) store = sv; } catch (e) {}
  function save() { try { localStorage.setItem('ecademy.colreg.v1', JSON.stringify(store)); } catch (e) {} }
  var cur = null, openRule = null, mode = 'lesson';
  var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var fmt = function (t) { return esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); };
  var ps = function (a) { return (Array.isArray(a) ? a : [a]).map(function (x) { return Array.isArray(x) ? '<ul>' + x.map(function (y) { return '<li>' + fmt(y) + '</li>'; }).join('') + '</ul>' : '<p>' + fmt(x) + '</p>'; }).join(''); };
  var rname = function (r) { return (typeof r === 'number' ? 'Rule ' : 'Annex ') + r; };
  function shuffle(n) { var a = [], i, j, t; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function side() {
    var total = order.length, dn = order.filter(function (v) { return store.done[v.id]; }).length;
    var h = '<div id="prog">' + dn + ' of ' + total + ' lessons completed<div class="bar"><i style="width:' + (total ? dn / total * 100 : 0) + '%"></i></div></div>';
    OUTLINE.forEach(function (p) { h += '<div class="part">' + esc(p[0]) + '</div>';
      p[1].forEach(function (s) { if (s[0]) h += '<div class="sec">' + esc(s[0]) + '</div>';
        s[1].forEach(function (r) { var L = byRule[r[0]];
          if (!L) { h += '<div class="rule na">' + rname(r[0]) + ' · ' + esc(r[1]) + ' <small>in preparation</small></div>'; return; }
          var d = L.filter(function (v) { return store.done[v.id]; }).length;
          h += '<button class="rule' + (openRule === r[0] ? ' cur' : '') + '" data-r="' + r[0] + '">' + rname(r[0]) + ' · ' + esc(r[1]) + ' <small>' + d + '/' + L.length + '</small></button>';
          if (openRule === r[0]) { h += '<div class="provs">' + L.map(function (v) { return '<button class="prov' + (cur === v && mode === 'lesson' ? ' on' : '') + (store.done[v.id] ? ' done' : '') + '" data-p="' + v.id + '"><i></i>' + esc(v.short) + '</button>'; }).join('') +
            '<button class="prov' + (mode === 'assess' ? ' on' : '') + (store.as[r[0]] ? ' done' : '') + '" data-as="' + r[0] + '"><i></i>' + rname(r[0]) + ' assessment</button></div>'; } }); }); });
    $('side').innerHTML = h;
  }
  function question(q, qi, practice) {
    var ord = shuffle(q.o.length);
    return '<div class="q" data-q="' + qi + '"><p>' + fmt(q.q) + '</p>' + ord.map(function (k) { return '<button class="opt" data-k="' + k + '">' + fmt(q.o[k][0]) + '</button>' + (practice ? '<div class="fb" data-fb="' + k + '" hidden></div>' : ''); }).join('') + '</div>';
  }
  function pic(v, k) { var P = (window.COLPICS || {})[v.id] || [681347, 35421778], id = P[k]; return id === 35421778 ? 'https://images.pexels.com/photos/35421778/pexels-photo-35421778/free-photo-of-aerial-view-of-cargo-ships-on-open-sea.jpeg?auto=compress&cs=tinysrgb&w=900' : 'https://images.pexels.com/photos/' + id + '/pexels-photo-' + id + '.jpeg?auto=compress&cs=tinysrgb&w=900'; }
  function lesson(v) {
    mode = 'lesson'; cur = v; openRule = v.rule; store.last = v.id; save();
    var S = [], add = function (t, html, cls) { S.push('<details class="s" open><summary><span class="n">' + (S.length + 1 < 10 ? '0' : '') + (S.length + 1) + '</span>' + t + '</summary><div class="in' + (cls ? ' ' + cls : '') + '">' + html + '</div></details>'); };
    add('Original Text', '<div class="orig"><div class="lab">International COLREGs · exact wording</div>' + (v.lead ? '<div class="lead">' + esc(v.lead) + '</div>' : '') + '<div><b>' + esc(v.mark) + '</b> ' + esc(v.text) + '</div>' + (v.subs || []).map(function (s) { return '<div class="sub">' + esc(s) + '</div>'; }).join('') + '</div>' +
      (DEV ? '<div class="dev"><b>Development note</b> · Original wording: ' + (v.verified ? 'verified against ' + esc(v.verified) : 'PENDING VERIFICATION against an authoritative consolidated edition') + (v.vnote ? '<br>' + esc(v.vnote) : '') + '</div>' : ''));
    add('Simple Explanation', '<div class="simple">' + ps(v.simple) + '</div>');
    add(v.analogy ? 'Everyday Analogy' : 'Maritime Example', v.analogy ? '<div class="ana"><div><img class="pic" loading="lazy" alt="Aerial photo of a highway interchange with traffic" src="' + pic(v, 0) + '" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\'"><svg class="pic" style="display:none" viewBox="0 0 320 120" role="img" aria-label="Road with vehicles"><rect width="320" height="120" fill="#cfe6f7"/><rect y="70" width="320" height="50" fill="#5d6670"/><rect y="66" width="320" height="5" fill="#8fbf6a"/><g fill="#fff"><rect x="6" y="93" width="22" height="3"/><rect x="46" y="93" width="22" height="3"/><rect x="86" y="93" width="22" height="3"/><rect x="126" y="93" width="22" height="3"/><rect x="166" y="93" width="22" height="3"/><rect x="206" y="93" width="22" height="3"/><rect x="246" y="93" width="22" height="3"/><rect x="286" y="93" width="22" height="3"/></g><g><rect x="40" y="76" width="56" height="14" rx="4" fill="#c0392b"/><rect x="52" y="68" width="30" height="10" rx="3" fill="#c0392b"/><circle cx="54" cy="91" r="5" fill="#222"/><circle cx="84" cy="91" r="5" fill="#222"/></g><g><rect x="170" y="98" width="86" height="16" rx="2" fill="#2e6da4"/><rect x="236" y="90" width="24" height="16" rx="2" fill="#24577f"/><circle cx="186" cy="115" r="5" fill="#222"/><circle cx="244" cy="115" r="5" fill="#222"/></g><rect x="290" y="30" width="4" height="40" fill="#444"/><rect x="284" y="14" width="16" height="30" rx="3" fill="#333"/><circle cx="292" cy="21" r="4" fill="#e74c3c"/><circle cx="292" cy="29" r="4" fill="#f1c40f"/><circle cx="292" cy="37" r="4" fill="#2ecc71"/></svg><b>On land</b>' + fmt(v.analogy[0]) + '</div><div><img class="pic" loading="lazy" alt="Aerial photo of cargo ships at sea" src="' + pic(v, 1) + '" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\'"><svg class="pic" style="display:none" viewBox="0 0 320 120" role="img" aria-label="Ships at sea"><rect width="320" height="120" fill="#d6ecfa"/><rect y="62" width="320" height="58" fill="#1f5f8b"/><path d="M0 80 q20 -5 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#6fa8d0" fill="none"/><g><path d="M30 70 h120 l-12 16 h-100 z" fill="#2c3e50"/><rect x="40" y="58" width="80" height="12" fill="#c0392b"/><rect x="122" y="44" width="18" height="26" fill="#ecf0f1"/><rect x="128" y="36" width="5" height="9" fill="#555"/></g><g><path d="M200 84 h56 l-8 10 h-42 z" fill="#d35400"/><rect x="218" y="72" width="16" height="12" fill="#ecf0f1"/><rect x="226" y="58" width="2" height="14" fill="#555"/></g><g><rect x="282" y="74" width="10" height="16" fill="#27ae60"/><path d="M280 74 l7 -12 l7 12 z" fill="#27ae60"/></g></svg><b>At sea</b>' + fmt(v.analogy[1]) + '</div></div>' + (v.analogy[2] ? '<p class="note">' + fmt(v.analogy[2]) + '</p>' : '') : ps(v.example));
    add('Breaking Down the Words', '<table class="w"><thead><tr><th>Original words</th><th>Simple meaning</th></tr></thead><tbody>' + v.words.map(function (w) { return '<tr><th>' + fmt(w[0]) + '</th><td>' + fmt(w[1]) + '</td></tr>'; }).join('') + '</tbody></table>');
    add('Actual Maritime Application', ps(v.app) + '<p class="note">The ship, positions and figures in this scenario are training values only.</p>');
    add('What Must I Know?', ps(v.know)); add('Why Must I Know It?', ps(v.why)); add('How Do I Apply It?', ps(v.how));
    add('Test Your Understanding', v.test.map(function (q, i) { return question(q, i, true); }).join('') + '<div id="tst" class="note"></div>');
    add('Remember This', '<div class="rem">' + fmt(v.rem) + '</div>');
    var prev = order[v.i - 1], next = order[v.i + 1];
    $('main').innerHTML = '<div class="crumb">' + esc(partOf[v.rule]) + ' › ' + rname(v.rule) + ' · ' + esc(titleOf[v.rule]) + '</div><h1>' + rname(v.rule) + ' – ' + esc(titleOf[v.rule]) + ' <small>' + esc(v.short) + '</small></h1>' +
      '<div class="tools"><button data-a="open">Expand all</button><button data-a="shut">Collapse all</button></div>' + S.join('') +
      '<div class="dev" data-media ' + (DEV ? '' : 'hidden') + '><b>Media container (hidden from students)</b> · ' + esc(v.media || 'No visual planned.') + (v.kup ? '<br><b>Competency map</b> · K: ' + esc(v.kup[0]) + ' · U: ' + esc(v.kup[1]) + ' · P: ' + esc(v.kup[2]) : '') + '</div>' +
      '<div class="nav"><button class="b" data-go="' + (prev ? prev.id : '') + '"' + (prev ? '' : ' disabled') + '>‹ Previous' + (prev ? ': ' + esc(rname(prev.rule) + ' ' + prev.mark) : '') + '</button><button class="b p" data-go="' + (next ? next.id : '') + '"' + (next ? '' : ' disabled') + '>Next' + (next ? ': ' + esc(rname(next.rule) + ' ' + next.mark) : '') + ' ›</button></div>';
    v._ok = {}; side(); window.scrollTo(0, 0); $('side').classList.remove('open');
  }
  function assess(r) {
    mode = 'assess'; openRule = r; cur = null; var L = byRule[r], Q = [];
    L.forEach(function (v) { v.test.forEach(function (q) { Q.push({ q: q, v: v }); }); });
    $('main').innerHTML = '<div class="crumb">' + esc(partOf[r]) + '</div><h1>' + rname(r) + ' – ' + esc(titleOf[r]) + ' <small>Assessment</small></h1><p>' + Q.length + ' questions. Choose one answer for each. The correct answers are shown only after you press Submit.</p>' +
      '<div id="aq">' + Q.map(function (x, i) { return question({ q: (i + 1) + '. ' + x.q.q, o: x.q.o }, i, false); }).join('') + '</div><div class="nav noprint"><span></span><button class="b p" id="sub">Submit assessment</button></div><div id="res"></div>';
    var pick = {};
    $('aq').onclick = function (e) { var b = e.target.closest('.opt'); if (!b || b.disabled) return; var qd = b.closest('.q'); qd.querySelectorAll('.opt').forEach(function (o) { o.classList.remove('sel'); }); b.classList.add('sel'); pick[qd.dataset.q] = +b.dataset.k; };
    $('sub').onclick = function () { if (Object.keys(pick).length < Q.length) { $('res').innerHTML = '<p class="fb no">Answer every question first. ' + (Q.length - Object.keys(pick).length) + ' still open.</p>'; return; }
      var good = 0, kg = 0, kt = 0, ug = 0, ut = 0;
      document.querySelectorAll('#aq .q').forEach(function (qd, i) { var x = Q[i], ok = pick[i] === 0; if (ok) good++; if (x.q.t === 'u') { ut++; if (ok) ug++; } else { kt++; if (ok) kg++; }
        qd.querySelectorAll('.opt').forEach(function (o) { o.disabled = true; var k = +o.dataset.k; if (k === 0) o.classList.add('ok'); else if (k === pick[i]) o.classList.add('no'); });
        qd.insertAdjacentHTML('beforeend', '<div class="fb ' + (ok ? 'ok' : 'no') + '">' + (ok ? 'Correct. ' : 'Not correct. ') + fmt(x.q.o[0][1]) + '</div>'); });
      var pct = Math.round(good / Q.length * 100); store.as[r] = Math.max(store.as[r] || 0, pct); save(); side(); this.disabled = true;
      $('res').innerHTML = '<div class="rec"><h2 style="margin:0 0 8px;font-size:17px">ECADEMY · COLREG assessment record</h2><table><tr><td>Student name</td><td><input placeholder="Write your name"></td></tr><tr><td>Assessment date</td><td>' + new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + '</td></tr><tr><td>Rules covered</td><td>' + rname(r) + ' – ' + esc(titleOf[r]) + '</td></tr><tr><td>Assessment score</td><td>' + good + ' of ' + Q.length + ' (' + pct + '%)</td></tr><tr><td>Knowledge performance</td><td>' + (kt ? kg + ' of ' + kt : 'Not tested in this rule') + '</td></tr><tr><td>Understanding performance</td><td>' + (ut ? ug + ' of ' + ut : 'Not tested in this rule') + '</td></tr><tr><td>Proficiency performance</td><td>Not assessed here. Assessed by simulation and instructor-validated exercise.</td></tr><tr><td>Instructor remarks</td><td style="height:64px"></td></tr></table></div><div class="nav noprint"><button class="b" onclick="window.print()">Print this record</button><button class="b" id="saveas">Save as</button><button class="b" id="again">Take it again</button></div>';
      var nmi = $('res').querySelector('input'); try { nmi.value = localStorage.getItem('ecademy.student.name') || ''; } catch (e) {}
      nmi.oninput = function () { try { localStorage.setItem('ecademy.student.name', nmi.value.trim()); } catch (e) {} };
      $('saveas').onclick = function () {      // a stand-alone copy of the record, with every question and the answer given
        var nm = nmi.value.trim(), when = new Date(), rec = $('res').querySelector('.rec').cloneNode(true); rec.querySelector('input').outerHTML = esc(nm || '________________');
        var qs = Q.map(function (x, i) { var ok = pick[i] === 0; return '<tr><td>' + (i + 1) + '</td><td class="' + (ok ? 'ok' : 'no') + '">' + (ok ? '✓' : '✗') + '</td><td><b>' + esc(x.q.q) + '</b><small>Answer given: ' + esc(x.q.o[pick[i]][0]) + (ok ? '' : '<br>Correct answer: ' + esc(x.q.o[0][0])) + '</small></td></tr>'; }).join('');
        var html = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>ECADEMY COLREG ' + rname(r) + ' · ' + esc(nm || 'Student') + '</title><style>body{font:13px/1.45 Arial,sans-serif;color:#111;max-width:820px;margin:24px auto;padding:0 16px}table{width:100%;border-collapse:collapse;margin:8px 0 16px}td{border:1px solid #bbb;padding:6px;vertical-align:top}td:first-child{width:200px;color:#444}td.ok{color:#0a7a3a;font-weight:700;text-align:center;width:24px}td.no{color:#b3261e;font-weight:700;text-align:center;width:24px}small{display:block;color:#555;margin-top:2px}h2{font-size:17px}h3{font-size:14px;margin:18px 0 4px}.sig{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:36px}.sig div{border-top:1px solid #333;padding-top:4px;font-size:12px;color:#444}p.note{font-size:11.5px;color:#555}</style></head><body>' +
          rec.innerHTML + '<h3>Questions</h3><table class="qs">' + qs.replace(/<td>(\d+)<\/td>/g, '<td style="width:24px">$1</td>') + '</table><div class="sig"><div>Student signature</div><div>Instructor signature and date</div></div><p class="note">Training record from the ECADEMY COLREG module. Proficiency is not credited from this written assessment.</p></body></html>';
        var fn = ('ECADEMY COLREG ' + rname(r) + ' ' + (nm || 'Student') + ' ' + when.toISOString().slice(0, 10) + ' ' + pct + ' percent').replace(/[^A-Za-z0-9 ._-]/g, '').replace(/\s+/g, ' ').trim() + '.html';
        var blob = new Blob([html], { type: 'text/html' });
        if (window.showSaveFilePicker) { window.showSaveFilePicker({ suggestedName: fn, types: [{ description: 'Assessment record (web page)', accept: { 'text/html': ['.html'] } }] }).then(function (h) { return h.createWritable().then(function (w) { return w.write(blob).then(function () { return w.close(); }); }); }).catch(function (e) { if (!e || e.name !== 'AbortError') dl(); }); return; }
        dl(); function dl() { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fn; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
      };
      $('again').onclick = function () { assess(r); }; };
    side(); window.scrollTo(0, 0); $('side').classList.remove('open');
  }
  $('main').addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.dataset.a) { document.querySelectorAll('#main details.s').forEach(function (d) { d.open = t.dataset.a === 'open'; }); return; }
    if (t.dataset.go) { var v = order.filter(function (x) { return x.id === t.dataset.go; })[0]; if (v) lesson(v); return; }
    if (mode === 'lesson' && t.classList.contains('opt')) { var qd = t.closest('.q'), qi = +qd.dataset.q, k = +t.dataset.k, q = cur.test[qi], fb = qd.querySelector('[data-fb="' + k + '"]');
      t.classList.add(k === 0 ? 'ok' : 'no'); fb.hidden = false; fb.className = 'fb ' + (k === 0 ? 'ok' : 'no'); fb.innerHTML = (k === 0 ? 'Correct. ' : 'Not correct. ') + fmt(q.o[k][1]);
      if (k === 0) { qd.querySelectorAll('.opt').forEach(function (o) { o.disabled = true; }); cur._ok[qi] = 1;
        if (Object.keys(cur._ok).length === cur.test.length) { store.done[cur.id] = 1; save(); side(); $('tst').textContent = 'Lesson completed. Go on to the next one.'; } } }
  });
  $('side').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.p) lesson(order.filter(function (x) { return x.id === b.dataset.p; })[0]);
    else if (b.dataset.as) assess(isNaN(+b.dataset.as) ? b.dataset.as : +b.dataset.as);
    else if (b.dataset.r) { var r = isNaN(+b.dataset.r) ? b.dataset.r : +b.dataset.r; if (openRule === r && mode === 'lesson') { openRule = null; side(); } else lesson(byRule[r][0]); } });
  $('menuBtn').onclick = function () { $('side').classList.toggle('open'); window.scrollTo(0, 0); };
  var start = order.filter(function (x) { return x.id === store.last; })[0] || order[0];
  if (start) lesson(start); else { side(); $('main').innerHTML = '<p>No lessons yet.</p>'; }
  window.COLREGUI = { lesson: lesson, assess: assess, order: order };
})();
