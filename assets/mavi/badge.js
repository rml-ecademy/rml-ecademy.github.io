/* MAVI, ECADEMY's AI senior officer, as a tutor beside any ECADEMY page.
   - A small robot icon sits in the corner. Antenna light green = MAVI online, grey = offline.
   - Tapping it (or "Talk to MAVI" in the Master deck) opens MAVI in a side panel. The page stays usable.
   - MAVI uses only ECADEMY's own trainings: he opens them in the hub's training window and looks at them when asked.
   - Brain: the "mavi" server function (Claude). Voice: MAVI voice (Lewis 60 + George 40) made on this device.
   - Shown only to accounts that may use MAVI (owner for now). Reads the existing login, never refreshes it.
   FOR TRAINING ONLY, never for navigation. */
(function(){
  var inFrame = true; try { inFrame = window.top !== window; } catch (_) {}
  if (inFrame || window.__maviBadge) return; window.__maviBadge = 1;
  var FN = 'https://eazrfhrbhftskcrffjun.supabase.co/functions/v1/mavi';
  var PUB = 'sb_publishable_i1yPRozADgoCxDsU676f_A_bISeo-4I';   // publishable key: safe in the browser
  var STORE = 'sb-eazrfhrbhftskcrffjun-auth-token';
  var known = false, online = false, fab = null, panel = null;
  var $ = function(id){ return document.getElementById(id); };

  function token(){ try { var s = JSON.parse(localStorage.getItem(STORE) || 'null'); if (s && s.access_token && (!s.expires_at || s.expires_at * 1000 > Date.now() + 5000)) return s.access_token; } catch (_) {} return null; }
  function robot(size, on){ var c = on ? '#2bd96b' : '#8a96a3', e = on ? '#4fd3de' : '#5b6875';
    return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 48 48" aria-hidden="true"><line x1="24" y1="6" x2="24" y2="13" stroke="#cfe8ff" stroke-width="2.5"/>' +
      '<circle cx="24" cy="6" r="4" fill="'+c+'"'+(on?' class="mavi-pulse"':'')+'/><rect x="9" y="13" width="30" height="24" rx="7" fill="#0b2340" stroke="#4fd3de" stroke-width="2.5"/>' +
      '<rect x="4" y="21" width="5" height="9" rx="2" fill="#4fd3de"/><rect x="39" y="21" width="5" height="9" rx="2" fill="#4fd3de"/>' +
      '<circle cx="18" cy="24" r="3.4" fill="'+e+'"/><circle cx="30" cy="24" r="3.4" fill="'+e+'"/><rect x="17" y="30" width="14" height="3" rx="1.5" fill="'+e+'"/></svg>'; }

  function css(){ if ($('maviCss')) return; var s = document.createElement('style'); s.id = 'maviCss'; s.textContent =
    '@keyframes maviPulse{0%,100%{opacity:1}50%{opacity:.35}}.mavi-pulse{animation:maviPulse 1.6s ease-in-out infinite}' +
    '#maviPanel{position:fixed;right:14px;bottom:14px;width:340px;max-width:calc(100vw - 28px);height:min(460px,60vh);z-index:2147483001;background:rgba(6,22,41,.96);color:#e6f0f8;display:flex;flex-direction:column;border:1px solid #1c3a5e;border-radius:16px;font:14px/1.45 system-ui,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.45);overflow:hidden}' +
    '#maviPanel[hidden]{display:none}#maviPanel header{display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid #1c3a5e}' +
    '#maviPanel header b{font-size:18px}#maviPanel header small{color:#9fb6cc;display:block;font-size:12px}' +
    '#maviPanel button{font:500 14px system-ui,sans-serif;color:#e6f0f8;background:#0b2340;border:1px solid #1c3a5e;border-radius:10px;min-height:40px;padding:0 12px;cursor:pointer}' +
    '#maviPanel button[aria-pressed=true]{border-color:#4fd3de;color:#4fd3de}#maviPanel button:focus-visible,#maviPanel input:focus-visible{outline:2px solid #4fd3de;outline-offset:2px}' +
    '#maviLog{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px}' +
    '.mavi-m{max-width:90%;padding:8px 11px;border-radius:12px;white-space:pre-wrap}.mavi-m.a{background:#123257;align-self:flex-start}.mavi-m.u{background:#1d4a3f;align-self:flex-end}.mavi-src{align-self:flex-start;font-size:10.5px;opacity:.6;margin:-4px 0 2px 4px}' +
    '.mavi-m small{display:block;color:#9fb6cc;font-size:12px}#maviStat{font-size:13px;color:#9fb6cc;padding:0 12px;min-height:18px}' +
    '#maviBar{display:flex;gap:8px;padding:10px 12px}#maviTxt{flex:1;font:15px system-ui,sans-serif;color:#e6f0f8;background:#0b2340;border:1px solid #1c3a5e;border-radius:10px;min-height:44px;padding:0 10px}' +
    '#maviMic{min-width:52px;border-radius:26px!important;background:#4fd3de!important;color:#04212a!important;border:0!important;font-size:20px!important}#maviMic.on{background:#e2564a!important;color:#fff!important}' +
    '#maviOpts{display:flex;gap:8px;flex-wrap:wrap;padding:0 12px 12px;align-items:center;font-size:12px;color:#9fb6cc}' +
    'body.mavi-open #maviFab{display:none!important}#maviPanel header{padding:8px 10px}#maviPanel button{min-height:36px;padding:0 10px}' +
    '@media(max-width:600px){#maviPanel{right:8px;left:8px;bottom:8px;width:auto;max-width:none;height:45vh}}' +
    '@media (prefers-reduced-motion:reduce){.mavi-pulse{animation:none}}'; document.head.appendChild(s); }

  /* ---------- status ---------- */
  function draw(on, why){
    online = on; var t = on ? 'MAVI is online. Tap to talk.' : 'MAVI is offline' + (why ? ' (' + why + ')' : '') + '.';
    var dot = $('maviDot'), st = $('maviState'), link = $('maviLink');
    if (dot){ dot.style.background = 'none'; dot.style.width = dot.style.height = '28px'; dot.innerHTML = robot(28, on); }
    if (st) st.textContent = on ? 'online' : 'offline' + (why ? ' · ' + why : '');
    if (link) link.title = t;
    css();
    if (!fab){ fab = document.createElement('button'); fab.type = 'button'; fab.id = 'maviFab';
      fab.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:2147483000;width:52px;height:52px;border-radius:50%;border:0;padding:0;background:rgba(6,22,41,.92);display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35)';
      fab.onclick = function(){ toggle(); }; document.body.appendChild(fab); }
    fab.innerHTML = robot(40, on); fab.title = t; fab.setAttribute('aria-label', t);
    var hs = $('maviHeadState'); if (hs) hs.textContent = on ? 'online · AI senior officer' : 'offline' + (why ? ' · ' + why : '');
    if (link && !link.__mavi){ link.__mavi = 1; link.addEventListener('click', function(e){ e.preventDefault(); toggle(true); }); }
  }
  function check(){
    var tk = token();
    if (!tk){ if (known) draw(false, 'signed out'); return; }
    fetch(FN, { method: 'POST', headers: { 'Authorization': 'Bearer ' + tk, 'apikey': PUB, 'Content-Type': 'application/json' }, body: '{"ping":1}' })
      .then(function(r){ return r.json().then(function(j){ return { s: r.status, j: j }; }); })
      .then(function(x){ if (x.s === 200 && x.j && x.j.ok){ var first = !known; known = true; draw(!!x.j.brain, x.j.brain ? '' : 'brain not connected');
          if (first && (sessionStorage.getItem('mavi.open') === '1' || location.hash === '#mavi')) toggle(true); }
        else if (known) draw(false, 'not available'); })
      .catch(function(){ if (known) draw(false, 'no connection'); });
  }

  /* ---------- conversation ---------- */
  var hist = [], busy = false, muted = false, hands = true;
  try { hands = localStorage.getItem('mavi.hands') !== '0'; } catch (_) {}
  try { hist = JSON.parse(sessionStorage.getItem('mavi.hist') || '[]'); } catch (_) { hist = []; }
  function save(){ try { sessionStorage.setItem('mavi.hist', JSON.stringify(slim(hist).slice(-40))); } catch (_) {} }
  function status(t){ var s = $('maviStat'); if (s) s.textContent = t; }
  function bubble(role, text){ var d = document.createElement('div'); d.className = 'mavi-m ' + (role === 'assistant' ? 'a' : 'u');
    var s = document.createElement('small'); s.textContent = role === 'assistant' ? 'MAVI' : 'You'; d.append(s, document.createTextNode(text)); $('maviLog').append(d); $('maviLog').scrollTop = 1e9; }
  function replay(){ $('maviLog').textContent = ''; hist.forEach(function(t){ if (typeof t.content === 'string'){ if (!t.hidden) bubble(t.role, t.show || t.content); } else t.content.forEach(function(b){ if (b.type === 'text' && t.role === 'assistant') bubble('assistant', b.text); }); }); }
  function slim(h){ var last = h.length - 1; return h.map(function(t, i){ return i === last || !Array.isArray(t.content) ? t : { role: t.role, hidden: t.hidden, show: t.show, content: t.content.map(function(b){ return b.type === 'tool_result' && Array.isArray(b.content) ? Object.assign({}, b, { content: b.content.map(function(c){ return c.type === 'image' ? { type: 'text', text: '[earlier screen picture removed]' } : c; }) }) : b; }) }; }); }
  function trainingTitle(){ var ov = $('appOverlay'); return ov && ov.classList.contains('open') && $('appTitle') ? $('appTitle').textContent : ''; }
  function context(){ var t = trainingTitle(); return 'Page: ' + document.title + (t ? '. Training open on screen: ' + t : '. No training is open.'); }

  function docsIn(w, depth, out){ try { var d = w.document; if (!d || !d.body) return; out.push(d); if (depth < 3) d.querySelectorAll('iframe').forEach(function(f){ try { if (f.contentWindow && f.offsetWidth > 40) docsIn(f.contentWindow, depth + 1, out); } catch (_) {} }); } catch (_) {} }
  var EXEC = {
    open_ecademy: function(i){ var k = String(i.app || '').replace(/[^a-z0-9_]/g, '');
      if (window.ecademyOpenApp){ if (!window.ecademyOpenApp(k)) throw new Error('That training is not available on this account.'); return { opened: true, note: 'It is open on the student screen beside you. Say one short line and wait for questions.' }; }
      sessionStorage.setItem('mavi.open', '1'); save(); location.href = 'index.html#app=' + encodeURIComponent(k); return { opened: true, note: 'Opening on the ECADEMY home page.' }; },
    look_at_screen: function(){
      var f = $('appFrame'), docs = [];
      if (f && $('appOverlay') && $('appOverlay').classList.contains('open')) docsIn(f.contentWindow, 0, docs); else docsIn(window, 3, docs);
      if (!docs.length) return { __blocks: [{ type: 'text', text: 'The screen cannot be read right now.' }] };
      var inner = docs[0], text = (inner.body.innerText || '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 3500);   // the training itself, not a small panel nested inside it
      var out = [{ type: 'text', text: (trainingTitle() ? 'Training on screen: ' + trainingTitle() + ' (it is already open; this is exactly what the student sees now)\n' : '') + 'Visible text:\n' + (text || '(none)') }];
      // picture of what the student sees: every visible canvas, placed where it is on screen, taken right after the
      // training draws its next frame (3D views clear their picture after each frame, so timing matters)
      var top = docs[0], w = top.defaultView || window;
      return new Promise(function(done){
        var shot = function(){
          try {
            var vw = w.innerWidth, vh = w.innerHeight, s = Math.min(1, 720 / Math.max(vw, vh)), cv = document.createElement('canvas');
            cv.width = Math.round(vw * s); cv.height = Math.round(vh * s); var x = cv.getContext('2d'), seen = []; x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, cv.height);
            var n = 0;
            docs.forEach(function(d){ var off = { x: 0, y: 0 }; try { var fe = d.defaultView.frameElement; while (fe && fe.ownerDocument !== top){ var r0 = fe.getBoundingClientRect(); off.x += r0.left; off.y += r0.top; fe = fe.ownerDocument.defaultView.frameElement; } if (fe){ var r1 = fe.getBoundingClientRect(); off.x += r1.left; off.y += r1.top; } } catch (_) {}
              if (d === top) off = { x: 0, y: 0 };
              d.querySelectorAll('canvas, img, video').forEach(function(c){ var r = c.getBoundingClientRect(); var cs = d.defaultView.getComputedStyle(c);
                if (r.width < 60 || r.height < 40 || cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return;
                // only what is really in front: skip pictures covered by another panel (for example the radar under the binocular view)
                var hit = null; try { hit = d.elementFromPoint(Math.min(Math.max(r.left + r.width / 2, 0), d.defaultView.innerWidth - 1), Math.min(Math.max(r.top + r.height / 2, 0), d.defaultView.innerHeight - 1)); } catch (_) {}
                if (hit && hit !== c && !c.contains(hit) && !(hit.tagName === 'IFRAME')) { var p = hit; while (p && p !== c.parentElement) p = p.parentElement; if (!p) return; }
                var lab = c.getAttribute('aria-label') || c.getAttribute('alt') || ''; if (lab) seen.push(lab.slice(0, 120));
                try { x.drawImage(c, (r.left + off.x) * s, (r.top + off.y) * s, r.width * s, r.height * s); n++; } catch (_) {} }); });
            if (seen.length) out[0].text = 'Showing in front now: ' + seen.join(' | ') + '\n' + out[0].text;
            if (n) out.push({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: cv.toDataURL('image/jpeg', 0.6).split(',')[1] } });
          } catch (_) {}
          done({ __blocks: out });
        };
        var fw = (inner.defaultView || w); var t = setTimeout(shot, 400);
        try { fw.requestAnimationFrame(function(){ clearTimeout(t); shot(); }); } catch (_) {}
      }); }
  };
  function brain(){
    var tk = token(); if (!tk) return Promise.reject(new Error('Your sign-in has expired. Open the ECADEMY home page to sign in again.'));
    return fetch(FN, { method: 'POST', headers: { 'Authorization': 'Bearer ' + tk, 'apikey': PUB, 'Content-Type': 'application/json' },
      body: JSON.stringify({ scen: 'tutor', where: 'panel', context: context(), app: trainingTitle() ? (window.ecademyCurrentApp || '') : '', messages: slim(hist.slice(-40)).map(function(t){ return { role: t.role, content: t.content }; }) }) })
      .then(function(r){ return r.json().then(function(j){ if (!r.ok) throw new Error(j.message || 'MAVI could not answer just now.'); return j; }); });
  }
  async function ask(){
    var base = hist.length; busy = true; status('MAVI is thinking…'); var said = '', t0 = performance.now(), tThink = 0;
    try {
      for (var loop = 0; loop < 5; loop++){
        var d = await brain(), blocks = d.content || []; hist.push({ role: 'assistant', content: blocks });
        var text = blocks.filter(function(b){ return b.type === 'text'; }).map(function(b){ return b.text; }).join(' ').trim();
        if (text){ said += (said ? ' ' : '') + text; bubble('assistant', text); if (d.sources && d.sources.length){ var src = document.createElement('div'); src.className = 'mavi-src'; src.textContent = 'From ECADEMY: ' + d.sources.join(' · '); $('maviLog').append(src); } }
        var uses = blocks.filter(function(b){ return b.type === 'tool_use'; }); if (!uses.length || d.stop_reason !== 'tool_use') break;
        hist.push({ role: 'user', content: await Promise.all(uses.map(async function(u){ var out; try { var r = EXEC[u.name] ? await EXEC[u.name](u.input || {}) : { error: 'That is not available here.' }; out = r && r.__blocks ? r.__blocks : JSON.stringify(r); } catch (e) { out = JSON.stringify({ error: String(e.message || e) }); } return { type: 'tool_result', tool_use_id: u.id, content: out }; })) });
      }
      save(); tThink = performance.now() - t0; if (said){ status(muted ? 'Your turn.' : 'MAVI is speaking…'); await say(said); }
      status((hands ? 'Listening for you…' : 'Your turn.') + ' (thinking ' + (tThink / 1000).toFixed(1) + ' s' + (lastVoiceMs ? ' · voice start ' + (lastVoiceMs / 1000).toFixed(1) + ' s' : '') + ')');
    } catch (e){ bubble('assistant', e.message); status('Try again.'); hist.length = Math.max(1, base - (typeof (hist[base - 1] || {}).content === 'string' && base > 1 ? 1 : 0)); }
    busy = false; if (hands && !muted && panel && !panel.hidden) listen();
  }
  function send(text){ text = (text || '').trim(); if (!text || busy) return; $('maviTxt').value = ''; stopVoice(); bubble('user', text);
    if (!hist.length) hist.push({ role: 'user', show: text, content: '(The student opened MAVI inside ECADEMY and is speaking to you for the first time. Answer what they say; a very short greeting is fine. Never speak unless the student speaks to you. Speech-to-text often mishears your name MAVI as Labby, Mabby, Lobby or Navy: treat those as your name.) ' + text });
    else hist.push({ role: 'user', content: text });
    save(); ask(); }
  function begin(){ if (hist.length) replay(); else { $('maviLog').textContent = ''; var h = document.createElement('div'); h.className = 'mavi-m a'; h.style.opacity = '.75'; h.textContent = 'I am here. Talk to me anytime, or type below.'; $('maviLog').append(h); }   // silent: MAVI speaks only when spoken to
    status(hands ? 'Listening for you…' : 'Your turn. Tap the mic or type.'); if (hands && !muted) listen(); }

  /* ---------- voice: MAVI voice (Lewis 60 + George 40) on this device ---------- */
  var lastVoiceMs = 0, voiceMode = '', tts = null, voiceState = 'idle', voiceReady = null, audio = null, speakId = 0, SS = window.speechSynthesis;
  var LEWIS = 'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/voices/bm_lewis.bin';
  function vstat(t){ var v = $('maviVoice'); if (v) v.textContent = t; }
  function warmVoice(){ if (voiceReady) return voiceReady; return voiceReady = (async function(){ voiceState = 'loading'; vstat('Loading MAVI voice…');
    try { var mv = await fetch('assets/mavi/mavi_voice.bin').then(function(r){ if (!r.ok) throw new Error('voice file'); return r.arrayBuffer(); });
      try { var c = await caches.open('kokoro-voices'); await c.put(LEWIS, new Response(mv, { headers: { 'Content-Type': 'application/octet-stream' } })); } catch (_) {}
      var mod = await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js');
      var gpu = !!navigator.gpu && !!(await navigator.gpu.requestAdapter().catch(function(){ return null; }));
      tts = await mod.KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: gpu ? 'fp32' : 'q8', device: gpu ? 'webgpu' : 'wasm', progress_callback: function(p){ if (p.status === 'progress' && p.total) vstat('Loading MAVI voice… ' + Math.round(p.loaded / p.total * 100) + '%'); } });
      try { await tts.generate('Ready.', { voice: 'bm_lewis', speed: 1 }); } catch (_) {}
      voiceMode = gpu ? 'fast (graphics chip)' : 'slow (processor only)'; voiceState = 'ready'; vstat('MAVI voice ready · ' + voiceMode);
    } catch (e){ voiceState = 'failed'; vstat('MAVI voice could not load here'); } })(); }
  // the voice engine is big and uses the graphics chip: load it only when the page is quiet, so it never slows a training
  // or a piece of equipment that is opening (it loads at once if MAVI has to speak before then)
  function laterVoice(){ if (voiceReady) return; var quiet = 0, tries = 0;
    var tick = function(){ if (voiceReady) return; tries++;
      var ld = $('appLoading'), busyNow = (ld && ld.style.display !== 'none' && $('appOverlay') && $('appOverlay').classList.contains('open')) || document.hidden;
      quiet = busyNow ? 0 : quiet + 1;
      if (quiet >= 4 || tries > 40) (window.requestIdleCallback || setTimeout)(function(){ warmVoice(); }, { timeout: 3000 }); else setTimeout(tick, 1500); };
    setTimeout(tick, 1500); }
  function stopVoice(){ speakId++; try { audio && audio.pause(); } catch (_) {} if (SS) SS.cancel(); }
  async function say(text){ if (muted || !text) return; var id = ++speakId;
    if (voiceState !== 'failed' && !tts){ vstat('Loading MAVI voice…'); await warmVoice(); if (id !== speakId) return; }
    if (tts){ var parts = []; (text.match(/[^.!?]+[.!?]*\s*/g) || [text]).forEach(function(s){ s = s.trim(); if (!s) return; if (s.length > 70 && s.indexOf(',') > 15){ var c = s.indexOf(','); parts.push(s.slice(0, c + 1)); parts.push(s.slice(c + 1).trim()); } else parts.push(s); });
      var tv = performance.now(), first = true, next = tts.generate(parts[0], { voice: 'bm_lewis', speed: 1 });
      for (var i = 0; i < parts.length; i++){ var a; try { a = await next; } catch (_) { break; } if (id !== speakId) return; if (i + 1 < parts.length) next = tts.generate(parts[i + 1], { voice: 'bm_lewis', speed: 1 });
        if (first){ first = false; lastVoiceMs = performance.now() - tv; } await new Promise(function(res){ audio = new Audio(URL.createObjectURL(a.toBlob())); audio.onended = audio.onerror = res; audio.play().catch(res); }); if (id !== speakId) return; }
      return; }
    if (!SS) return; await new Promise(function(res){ var u = new SpeechSynthesisUtterance(text); u.onend = u.onerror = res; SS.speak(u); }); }

  /* ---------- listening ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, listening = false, heard = '';
  // the browser often mishears the name MAVI: put it right before MAVI reads it
  var NAME = /\b(labby|labbie|laby|lavi|lavvy|mabby|mabbie|mabi|maby|mavvy|mavy|mavie|mahvi|marvy|marvi|mobby|movie(?=,))\b/gi;
  function fixName(t){ return t.replace(NAME, 'MAVI').replace(/^(\s*(?:hey|hi|okay|ok|hello)?\s*)lobby\b/i, '$1MAVI'); }   // "lobby" only when it opens the sentence
  var quiet = null, FILLER = /^(uh+|um+|ah+|eh+|hmm+|mm+|oh|ha|huh|ok|okay|yeah|ya|the|a|i)$/i;
  function finish(){ clearTimeout(quiet); if (rec && listening){ try { rec.stop(); } catch (_) {} } }
  function listen(){ if (!SR){ $('maviTxt').focus(); status('Voice input works in Chrome, Edge and Android. You can type instead.'); return; }
    if (listening || busy) return; stopVoice(); heard = ''; $('maviTxt').value = '';
    rec = new SR(); rec.lang = 'en-US'; rec.interimResults = true; rec.continuous = true; rec.maxAlternatives = 1;
    rec.onresult = function(e){ var fin = '', part = '';
      for (var k = 0; k < e.results.length; k++){ var r = e.results[k], t = r[0].transcript; if (r.isFinal){ if (r[0].confidence === 0 || r[0].confidence > 0.35) fin += t; } else part += t; }
      heard = fixName(fin.trim()); $('maviTxt').value = fixName((fin + ' ' + part).trim());
      clearTimeout(quiet); quiet = setTimeout(finish, 1700); };   // wait for a real pause (1.7 s) so a sentence is not cut in half
    rec.onerror = function(e){ if (e.error === 'not-allowed' || e.error === 'service-not-allowed'){ hands = false; $('maviHands').setAttribute('aria-pressed', false); status('Microphone not allowed. You can type instead.'); } };
    rec.onend = function(){ clearTimeout(quiet); listening = false; $('maviMic').classList.remove('on');
      var t = ($('maviTxt').value || heard).trim();
      var words = t.split(/\s+/).filter(Boolean);
      if (t && !(words.length === 1 && (FILLER.test(words[0]) || words[0].length < 3))) send(t);   // ignore noises and lone filler words
      else { $('maviTxt').value = ''; if (hands && panel && !panel.hidden && !busy) setTimeout(function(){ if (!listening && !busy && panel && !panel.hidden) listen(); }, 400); } };
    try { rec.start(); listening = true; $('maviMic').classList.add('on'); status('Listening… talk, then pause.'); } catch (_) {} }

  /* ---------- panel ---------- */
  function build(){ css(); panel = document.createElement('aside'); panel.id = 'maviPanel'; panel.setAttribute('aria-label', 'MAVI, AI senior officer'); panel.hidden = true;
    panel.innerHTML = '<header><span id="maviHeadIcon"></span><div style="flex:1"><b>MAVI</b><small id="maviHeadState"></small></div><button type="button" id="maviNew" title="Start a new conversation">New</button><button type="button" id="maviClose" aria-label="Minimise MAVI" title="Minimise">—</button></header>' +
      '<div id="maviLog" aria-live="polite"></div><div id="maviStat" aria-live="polite"></div>' +
      '<div id="maviBar"><button type="button" id="maviMic" aria-label="Talk to MAVI">🎙</button><input id="maviTxt" placeholder="Talk, or type and press Enter" autocomplete="off"></div>' +
      '<div id="maviOpts"><button type="button" id="maviHands" aria-pressed="false">Hands-free</button><button type="button" id="maviMute" aria-pressed="false">Mute</button><span id="maviVoice"></span><span style="flex-basis:100%">For training only, never for navigation.</span></div>';
    document.body.appendChild(panel);
    $('maviClose').onclick = function(){ toggle(false); };
    $('maviNew').onclick = function(){ stopVoice(); hist = []; save(); begin(); };
    $('maviMic').onclick = function(){ if (listening){ finish(); return; } listen(); };
    $('maviTxt').addEventListener('keydown', function(e){ if (e.key === 'Enter'){ e.preventDefault(); send($('maviTxt').value); } });
    $('maviHands').setAttribute('aria-pressed', hands);
    $('maviHands').onclick = function(){ hands = !hands; try { localStorage.setItem('mavi.hands', hands ? '1' : '0'); } catch (_) {} this.setAttribute('aria-pressed', hands); if (hands && !busy) listen(); };
    $('maviMute').onclick = function(){ muted = !muted; this.setAttribute('aria-pressed', muted); if (muted) stopVoice(); };
  }
  function toggle(show){ if (!known) return; if (!panel) build(); if (show === undefined) show = panel.hidden;
    panel.hidden = !show; document.body.classList.toggle('mavi-open', show); sessionStorage.setItem('mavi.open', show ? '1' : '0');
    if (location.hash === '#mavi') history.replaceState(null, '', location.pathname + location.search);
    if (show){ $('maviHeadIcon').innerHTML = robot(30, online); var hs = $('maviHeadState'); if (hs) hs.textContent = online ? 'online · AI senior officer' : 'offline'; laterVoice(); begin(); $('maviTxt').focus(); }
    else { stopVoice(); if (rec && listening) rec.stop(); } }

  function start(){ check(); setInterval(check, 60000); window.addEventListener('online', check); window.addEventListener('offline', function(){ if (known) draw(false, 'no internet'); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
