/* MAVI status light on the Master deck's "Talk to MAVI" button.
   Green = MAVI is online, grey = offline. The button itself is shown only to the owner for now.
   It reads the existing login and never refreshes it, so it cannot disturb the page's own sign-in. */
(function(){
  var inFrame = true; try { inFrame = window.top !== window; } catch (_) {}
  if (inFrame || window.__maviBadge || /mavi\.html$/.test(location.pathname)) return; window.__maviBadge = 1;
  var FN = 'https://eazrfhrbhftskcrffjun.supabase.co/functions/v1/mavi';
  var KEY = 'sb_publishable_i1yPRozADgoCxDsU676f_A_bISeo-4I';   // publishable key: safe in the browser
  var STORE = 'sb-eazrfhrbhftskcrffjun-auth-token';
  var known = false;
  function token(){ try { var s = JSON.parse(localStorage.getItem(STORE) || 'null'); if (s && s.access_token && (!s.expires_at || s.expires_at * 1000 > Date.now() + 5000)) return s.access_token; } catch (_) {} return null; }
  function draw(online, why){
    var dot = document.getElementById('maviDot'), st = document.getElementById('maviState'), link = document.getElementById('maviLink');
    if (!dot || !st) return;
    dot.style.background = online ? '#2bd96b' : '#8a96a3';
    st.textContent = online ? 'online' : 'offline' + (why ? ' · ' + why : '');
    if (link) link.title = online ? 'MAVI is online. Tap to talk.' : 'MAVI is offline.';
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
