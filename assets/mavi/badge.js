/* MAVI status badge: a small round MAVI button in the corner of ECADEMY pages.
   Green dot = MAVI is online, grey = offline. Shown only to accounts that may use MAVI (owner for now).
   It reads the existing login and never refreshes it, so it cannot disturb the page's own sign-in. */
(function(){
  var inFrame = true; try { inFrame = window.top !== window; } catch (_) {}
  if (inFrame || window.__maviBadge || /mavi\.html$/.test(location.pathname)) return; window.__maviBadge = 1;
  var FN = 'https://eazrfhrbhftskcrffjun.supabase.co/functions/v1/mavi';
  var KEY = 'sb_publishable_i1yPRozADgoCxDsU676f_A_bISeo-4I';   // publishable key: safe in the browser
  var STORE = 'sb-eazrfhrbhftskcrffjun-auth-token';
  var el = null, known = false;
  function token(){ try { var s = JSON.parse(localStorage.getItem(STORE) || 'null'); if (s && s.access_token && (!s.expires_at || s.expires_at * 1000 > Date.now() + 5000)) return s.access_token; } catch (_) {} return null; }
  function draw(online, why){
    if (!el){
      el = document.createElement('a'); el.href = 'mavi.html'; el.id = 'maviBadge';
      el.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483000;width:56px;height:56px;border-radius:50%;background:#0b2340;border:2px solid #4fd3de;color:#e6f0f8;display:flex;align-items:center;justify-content:center;font:700 15px/1 system-ui,sans-serif;letter-spacing:.5px;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.35)';
      el.innerHTML = 'MAVI<span style="position:absolute;right:2px;top:2px;width:14px;height:14px;border-radius:50%;border:2px solid #0b2340"></span>';
      document.body.appendChild(el);
    }
    var dot = el.lastChild; dot.style.background = online ? '#2bd96b' : '#8a96a3';
    el.style.borderColor = online ? '#4fd3de' : '#5b6875';
    var t = online ? 'MAVI is online. Tap to talk.' : 'MAVI is offline' + (why ? ' (' + why + ')' : '') + '.';
    el.title = t; el.setAttribute('aria-label', t);
  }
  function check(){
    var tk = token();
    if (!tk){ if (known) draw(false, 'signed out'); return; }
    fetch(FN, { method: 'POST', headers: { 'Authorization': 'Bearer ' + tk, 'apikey': KEY, 'Content-Type': 'application/json' }, body: '{"ping":1}' })
      .then(function(r){ return r.json().then(function(j){ return { s: r.status, j: j }; }); })
      .then(function(x){
        if (x.s === 200 && x.j && x.j.ok){ known = true; draw(!!x.j.brain, x.j.brain ? '' : 'brain not connected'); }
        else if (known) draw(false, 'not available');
        else if (el){ el.remove(); el = null; }
      })
      .catch(function(){ if (known) draw(false, 'no connection'); });
  }
  function start(){ check(); setInterval(check, 60000); window.addEventListener('online', check); window.addEventListener('offline', function(){ if (known) draw(false, 'no internet'); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
