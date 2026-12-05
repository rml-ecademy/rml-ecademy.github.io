// Builds colreg.html: dist copy (no login, local review) and the ECADEMY website copy.
// Website copy is OWNER ONLY until the lessons are approved for students (set OWNER_ONLY to false to open it to members).
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
const OWNER_ONLY = true;
const d = new URL('.', import.meta.url).pathname, rd = f => readFileSync(d + f, 'utf8');
const data = readdirSync(d + 'data').filter(f => f.endsWith('.js')).sort().map(f => rd('data/' + f)).join('\n');
let h = rd('page.html').replace('/*__DATA__*/', () => data).replace('/*__APP__*/', () => rd('app.js'));
mkdirSync(d + 'dist', { recursive: true }); writeFileSync(d + 'dist/index.html', h.replace('<script>const COLREG = [];</script>', '<script>const COLREG = []; window.COLREG_DEV = true;</script>'));
const head = `<meta name="robots" content="noindex">
<style>#gate{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;background:#eef1f5;color:#1b2430}#gate h1{font-size:19px;margin:0 0 8px;color:#14304f}#gate p{margin:0 0 10px;color:#5d6b7a}#gate a{color:#1f6fd1;font-weight:600}</style>
<script src="/maint.js" defer></script>
</head>`;
const gate = `<div id="gate"><div><h1>Loading…</h1></div></div>
<script src="assets/supabase-2.117.2.js"></script>
<script>
(async function () {
  var g = document.getElementById('gate');
  var stop = function (t, p) { g.innerHTML = '<div><h1>' + t + '</h1><p>' + p + '</p><p><a href="index.html">Go to ECADEMY</a></p></div>'; };
  try {
    var sb = window.supabase.createClient('https://eazrfhrbhftskcrffjun.supabase.co', 'sb_publishable_i1yPRozADgoCxDsU676f_A_bISeo-4I', { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
    var s = (await sb.auth.getSession()).data.session;
    if (!s) return stop('Sign in required', 'Sign in to ECADEMY first, then open this lesson again.');
    var r = await sb.rpc('my_status'); if (r.error) throw r.error;
    var d = r.data, m = d && d.member, member = !!(d && (d.admin || (m && !m.revoked && (!m.expires_at || new Date(m.expires_at) > new Date()))));
    if (${OWNER_ONLY} && !(d && d.admin)) return stop('In preparation', 'The COLREG lessons are being prepared and are not open yet.');
    if (!member) return stop('An active ECADEMY account is required', 'The COLREG lessons are part of ECADEMY training.');
    window.COLREG_DEV = !!(d && d.admin); g.remove(); window.COLREG_START();
  } catch (e) { stop('The lesson could not be opened', 'Check your connection and try again.'); }
})();
</script>`;
// the website copy starts the lesson engine only after the access check, so nothing renders for a visitor without access
let w = h.replace('</head>', () => head).replace('<script>/*__APP__*/', '<script>').replace('(function () {\n  var $ = function (id)', 'window.COLREG_START = (function () {\n  var $ = function (id)');
const i = w.lastIndexOf('})();'); w = w.slice(0, i) + '});' + w.slice(i + 5);
const j = w.lastIndexOf('<script>'); w = w.slice(0, j) + w.slice(j).replace('</script>', '</script>\n' + gate);
if (process.argv[2]) { writeFileSync(process.argv[2], w); console.log('wrote', process.argv[2], (w.length / 1024).toFixed(0) + ' KB'); }
