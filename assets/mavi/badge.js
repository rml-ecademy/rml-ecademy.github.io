/* MAVI status: a small robot icon in the corner of ECADEMY pages and on the Master deck's "Talk to MAVI" button.
   Antenna light green = MAVI is online and can talk, grey = offline. Shown only to accounts that may use MAVI (owner for now).
   It reads the existing login and never refreshes it, so it cannot disturb the page's own sign-in. */
(function(){
  var inFrame = true; try { inFrame = window.top !== window; } catch (_) {}
  if (inFrame || window.__maviBadge || /mavi\.html$/.test(location.pathname)) return; window.__maviBadge = 1;
  var FN = 'https://eazrfhrbhftskcrffjun.supabase.co/functions/v1/mavi';
  var KEY = 'sb_publishable_i1yPRozADgoCxDsU676f_A_bISeo-4I';   // publishable key: safe in the browser
  var STORE = 'sb-eazrfhrbhftskcrffjun-auth-token';
  var known = false;
  function token(){ try { var s = JSON.parse(localStorage.getItem(STORE) || 'null'); if (s && s.access_token && (!s.expires_at || s.expires_at * 1000 > Date.now() + 5000)) return s.access_token; } catch (_) {} return null; }
  // a small robot head: the antenna light shows MAVI's state (green online, grey offline)
  function robot(size, on){ var c = on ? '#2bd96b' : '#8a96a3';
    return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 48 48" aria-hidden="true">' +
      '<line x1="24" y1="6" x2="24" y2="13" stroke="#cfe8ff" stroke-width="2.5"/>' +
      '<circle cx="24" cy="6" r="4" fill="'+c+'"'+(on?' class="mavi-pulse"':'')+'/>' +
      '<rect x="9" y="13" width="30" height="24" rx="7" fill="#0b2340" stroke="#4fd3de" stroke-width="2.5"/>' +
      '<rect x="4" y="21" width="5" height="9" rx="2" fill="#4fd3de"/><rect x="39" y="21" width="5" height="9" rx="2" fill="#4fd3de"/>' +
      '<circle cx="18" cy="24" r="3.4" fill="'+(on?'#4fd3de':'#5b6875')+'"/><circle cx="30" cy="24" r="3.4" fill="'+(on?'#4fd3de':'#5b6875')+'"/>' +
      '<rect x="17" y="30" width="14" height="3" rx="1.5" fill="'+(on?'#4fd3de':'#5b6875')+'"/></svg>'; }
  var fab = null;
  function draw(online, why){
    var t = online ? 'MAVI is online. Tap to talk.' : 'MAVI is offline' + (why ? ' (' + why + ')' : '') + '.';
    var dot = document.getElementById('maviDot'), st = document.getElementById('maviState'), link = document.getElementById('maviLink');
    if (dot) { dot.style.background = 'none'; dot.style.width = dot.style.height = '28px'; dot.innerHTML = robot(28, online); }
    if (st) st.textContent = online ? 'online' : 'offline' + (why ? ' · ' + why : '');
    if (link) link.title = t;
    if (!fab){
      if (!document.getElementById('maviPulseCss')){ var css = document.createElement('style'); css.id = 'maviPulseCss';
        css.textContent = '@keyframes maviPulse{0%,100%{opacity:1}50%{opacity:.35}}.mavi-pulse{animation:maviPulse 1.6s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.mavi-pulse{animation:none}}'; document.head.appendChild(css); }
      fab = document.createElement('a'); fab.href = 'mavi'; fab.id = 'maviFab';
      fab.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:2147483000;width:52px;height:52px;border-radius:50%;background:rgba(6,22,41,.92);display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,0,0,.35)';
      document.body.appendChild(fab);
    }
    fab.innerHTML = robot(40, online); fab.title = t; fab.setAttribute('aria-label', t);
  }
  function check(){
    var tk = token();
    if (!tk){ if (known) draw(false, 'signed out'); return; }
    fetch(FN, { method: 'POST', headers: { 'Authorization': 'Bearer ' + tk, 'apikey': KEY, 'Content-Type': 'application/json' }, body: '{"ping":1}' })
      .then(function(r){ return r.json().then(function(j){ return { s: r.status, j: j }; }); })
      .then(function(x){
        if (x.s === 200 && x.j && x.j.ok){ known = true; draw(!!x.j.brain, x.j.brain ? '' : 'brain not connected'); }
        else if (known) draw(false, 'not available');
        else draw(false, 'not available')
      })
      .catch(function(){ if (known) draw(false, 'no connection'); });
  }
  function start(){ check(); setInterval(check, 60000); window.addEventListener('online', check); window.addEventListener('offline', function(){ if (known) draw(false, 'no internet'); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
