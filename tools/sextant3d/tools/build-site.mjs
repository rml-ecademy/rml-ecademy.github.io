// Builds the ECADEMY website copy: sextant3d.html (same trainer + the site's login check and maintenance notice).
import { readFileSync, writeFileSync } from 'node:fs';
let h = readFileSync('dist/index.html', 'utf8');
const must = (a) => { if (!h.includes(a)) throw new Error('marker missing: ' + a); };
const head = `<meta name="robots" content="noindex">
<style>#gate{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;background:#eef1f5;color:#1b2430}#gate h1{font-size:19px;margin:0 0 8px;color:#14304f}#gate p{margin:0 0 10px;color:#5d6b7a}#gate a{color:#1f6fd1;font-weight:600}</style>
<script src="/maint.js" defer></script>
</head>`;
must('</head>'); h = h.replace('</head>', () => head);
must('<title>ECADEMY Sextant Trainer — SX-1</title>'); h = h.replace('<title>ECADEMY Sextant Trainer — SX-1</title>', '<title>ECADEMY · 3D Sextant Trainer</title>');
must('<small>Training model only</small>'); h = h.replace('<small>Training model only</small>', '<small>FOR TRAINING AND EDUCATIONAL PURPOSES ONLY</small><a href="celnav.html" style="color:#fff;font-size:12px;margin-left:14px;font-weight:700">Next: work out the sight</a><a href="index.html" style="color:#fff;font-size:12px;margin-left:14px">Back to ECADEMY</a>');
const gate = `<div id="gate"><div><h1>Loading the sextant…</h1></div></div>
<script src="assets/supabase-2.117.2.js"></script>
<script>
/* access: same rule as the other ECADEMY training pages */
(async function () {
  var g = document.getElementById('gate');
  var stop = function (t, p) { g.innerHTML = '<div><h1>' + t + '</h1><p>' + p + '</p><p><a href="index.html">Go to ECADEMY</a></p></div>'; };
  try {
    var sb = window.supabase.createClient('https://eazrfhrbhftskcrffjun.supabase.co', 'sb_publishable_i1yPRozADgoCxDsU676f_A_bISeo-4I', { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
    var s = (await sb.auth.getSession()).data.session;
    if (!s) return stop('Sign in required', 'Sign in to ECADEMY first, then open the sextant again.');
    var r = await sb.rpc('my_status'); if (r.error) throw r.error;
    var d = r.data, m = d && d.member, ok = !!(d && (d.admin || (m && !m.revoked && (!m.expires_at || new Date(m.expires_at) > new Date()))));
    if (!ok) return stop('An active ECADEMY account is required', 'The sextant trainer is part of ECADEMY training.');
    g.remove();
  } catch (e) { stop('The sextant could not be opened', 'Check your connection and try again.'); }
})();
</script>
<script>`;
const i = h.lastIndexOf('<script>'); h = h.slice(0, i) + gate + h.slice(i + 8);
writeFileSync(process.argv[2], h); console.log('wrote', process.argv[2], (h.length / 1024).toFixed(0) + ' KB');
