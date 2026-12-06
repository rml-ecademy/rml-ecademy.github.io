// Builds lsa3d.html for the website: the trainer starts only after the ECADEMY sign-in check (members and owner).
import { readFileSync, writeFileSync } from 'node:fs';
const d = new URL('.', import.meta.url).pathname;
let h = readFileSync(d + 'page.html', 'utf8');
const head = `<meta name="robots" content="noindex">
<style>#gate{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;background:#07111a;color:#dbe6ee}#gate h1{font-size:19px;margin:0 0 8px}#gate p{margin:0 0 10px;color:#8aa0b2}#gate a{color:#ffd84d;font-weight:600}</style>
<script>window.LSA3D_GATED = true;</script>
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
    if (!s) return stop('Sign in required', 'Sign in to ECADEMY first, then open this trainer again.');
    var r = await sb.rpc('my_status'); if (r.error) throw r.error;
    var d = r.data, m = d && d.member, member = !!(d && (d.admin || (m && !m.revoked && (!m.expires_at || new Date(m.expires_at) > new Date()))));
    if (!member) return stop('An active ECADEMY account is required', 'LSA in 3D is part of ECADEMY training.');
    g.remove(); if (window.LSA3D_START) window.LSA3D_START(); else window.LSA3D_GO = true;
  } catch (e) { stop('The trainer could not be opened', 'Check your connection and try again.'); }
})();
</script>`;
h = h.replace('</head>', () => head); const bi = h.lastIndexOf('</body>'); h = h.slice(0, bi) + gate + '\n' + h.slice(bi);   // the real </body> is the last one (the record template also contains one)
writeFileSync(process.argv[2] || d + '../../lsa3d.html', h); console.log('wrote lsa3d.html', (h.length / 1024).toFixed(0) + ' KB');
