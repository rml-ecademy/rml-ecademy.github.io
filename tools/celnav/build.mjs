// Builds celnav.html: dist copy (no login, for local review) and the ECADEMY website copy (login check + maintenance notice).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const d = new URL('.', import.meta.url).pathname, rd = f => readFileSync(d + f, 'utf8');
let h = rd('page.html').replace('/*__CORE__*/', () => rd('core.js')).replace('/*__APP__*/', () => rd('app.js'));
mkdirSync(d + 'dist', { recursive: true }); writeFileSync(d + 'dist/index.html', h);
const head = `<meta name="robots" content="noindex">
<style>#gate{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;background:#eef1f5;color:#1b2430}#gate h1{font-size:19px;margin:0 0 8px;color:#14304f}#gate p{margin:0 0 10px;color:#5d6b7a}#gate a{color:#1f6fd1;font-weight:600}</style>
<script src="/maint.js" defer></script>
</head>`;
const gate = `<div id="gate"><div><h1>Loading…</h1></div></div>
<script src="assets/supabase-2.117.2.js"></script>
<script>
/* access: same rule as the other ECADEMY training pages */
(async function () {
  var g = document.getElementById('gate');
  var stop = function (t, p) { g.innerHTML = '<div><h1>' + t + '</h1><p>' + p + '</p><p><a href="index.html">Go to ECADEMY</a></p></div>'; };
  try {
    var sb = window.supabase.createClient('https://eazrfhrbhftskcrffjun.supabase.co', 'sb_publishable_i1yPRozADgoCxDsU676f_A_bISeo-4I', { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
    var s = (await sb.auth.getSession()).data.session;
    if (!s) return stop('Sign in required', 'Sign in to ECADEMY first, then open this lesson again.');
    var r = await sb.rpc('my_status'); if (r.error) throw r.error;
    var d = r.data, m = d && d.member, ok = !!(d && (d.admin || (m && !m.revoked && (!m.expires_at || new Date(m.expires_at) > new Date()))));
    if (!ok) return stop('An active ECADEMY account is required', 'Celestial Navigation is part of ECADEMY training.');
    g.remove();
  } catch (e) { stop('The lesson could not be opened', 'Check your connection and try again.'); }
})();
</script>
<script>`;
h = h.replace('</head>', () => head); const i = h.indexOf('<script>'); h = h.slice(0, i) + gate + h.slice(i + 8);
if (process.argv[2]) { writeFileSync(process.argv[2], h); console.log('wrote', process.argv[2], (h.length / 1024).toFixed(0) + ' KB'); }
