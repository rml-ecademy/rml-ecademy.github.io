"""COLREG · Bridge View (Second Officer): the Full Bridge look-out view with COLREG lights, binoculars and ship view,
but with no working nav equipment (that stays in the Full Bridge under Master).
Made from the decrypted Full Bridge source, so it stays the same view. Usage:
  BRIDGE_KEY=... COLREGB_KEY=... python3 make.py /path/to/repo
Keys are base64 AES-256 keys from public.app_keys (apps 'bridge' and 'colregb'). They are never written to disk here."""
import base64, os, sys
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
repo = sys.argv[1]
dec = lambda k, b: AESGCM(base64.b64decode(k)).decrypt(b[:12], b[12:], None)
s = dec(os.environ["BRIDGE_KEY"], open(f"{repo}/apps/bridge.bin", "rb").read()).decode("utf-8")
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:70], s.count(a))
    s = s.replace(a, b)
# the wheelhouse view is on for every student here (in the Full Bridge it is still owner-first)
rep('let on = false; try { on = !!(window.parent && window.parent !== window && window.parent.ECADEMY_OWNER); } catch (er) {}', 'let on = true;')
# only the hidden engines that carry the ship and the other vessels are started; no unit can be opened
rep('["ecdis", "vdr", "pilot", "mag", "gps", "ais", "echo", "log", "navtex", "wefax", "bnwas", "wind", "radar"].forEach((id, i) =>', '["ecdis", "pilot", "gps", "ais", "echo", "log", "bnwas"].forEach((id, i) =>')
rep('addEventListener("keydown", ev => { const m = ev.key.match(/^F(\\d+)$/); if (m &&', 'addEventListener("keydown", ev => { const m = ev.key.match(/^F(\\d+)$/); if (false && m &&')
rep('c.why + " Now do it on the bridge: use the autopilot or the wheel."', 'c.why')
rep('": look out ahead for her lights, then check her on the radar."', '": look out ahead for her lights. Use the BINOCULARS to be sure."')
rep('FULL BRIDGE · MANILA → CEBU', 'COLREG · LIGHTS AND SHAPES · BRIDGE VIEW')
rep('<title>ECADEMY Full Bridge Simulation</title>', '<title>ECADEMY COLREG · Bridge View</title>')
rep('The equipment is still starting. Try again in a moment.', 'The bridge is still starting. Try again in a moment.', 2)
rep('<div class="load" id="load">Starting equipment…</div>', '<div class="load" id="load">Starting the bridge…</div>')
css = """
/* COLREG · Bridge View: look-out only. The nav equipment is in the Full Bridge (Master). */
.dock{display:none!important}
#bv .hot,#bv canvas.rad,#bv canvas.enc,#bv .led,#bv .ohd,#bvRud,#bvGpsD{display:none!important}
#bvWheel{pointer-events:none}
#bvHelpBtn,#bv3dBtn,#vst,#cur,#bvBtn,#ship{display:none!important}
.stage iframe{visibility:hidden!important;pointer-events:none!important}
"""
rep('</style></head><body>', css + '</style></head><body>')
if os.environ.get("PLAIN_OUT"): open(os.environ["PLAIN_OUT"], "w", encoding="utf-8").write(s)
if os.environ.get("COLREGB_KEY"):
    iv = os.urandom(12)
    open(f"{repo}/apps/colregb.bin", "wb").write(iv + AESGCM(base64.b64decode(os.environ["COLREGB_KEY"])).encrypt(iv, s.encode("utf-8"), None))
    print("wrote apps/colregb.bin", len(s))
