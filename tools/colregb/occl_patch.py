"""One-time patch of the Full Bridge source:
 - own ship structure (masts, cranes) now hides the other vessels' lights behind it (drawn after the light sprites);
 - binoculars: step to port / starboard across the wheelhouse (+/- 16 m) to look past the foremast.
Usage: python3 occl_patch.py in.html out.html"""
import sys
s = open(sys.argv[1]).read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:70], s.count(a)); s = s.replace(a, b)
rep('''    ue.updateMatrixWorld(!0), ue.traverse((F) => {
      F.isMesh && j(F);
    }), re.add(ue);''', '''    const __occ = (o) => o.traverse((F) => {      // our own masts and cranes are drawn after the light sprites, so a light behind them is hidden as it would be at sea
      if (!F.isMesh) return; const cl = (m) => { const c = m.clone(); return c.transparent = !0, c.opacity = 1, c; };
      F.material = Array.isArray(F.material) ? F.material.map(cl) : cl(F.material), F.renderOrder = 10;
    });
    ue.updateMatrixWorld(!0), ue.traverse((F) => {
      F.isMesh && j(F);
    }), __occ(ue), re.add(ue);''')
rep('''          it.isMesh && j(it);
        }), re.remove(ue), re.add(gt), ue = gt,''', '''          it.isMesh && j(it);
        }), __occ(gt), re.remove(ue), re.add(gt), ue = gt,''')
rep('vn.position.copy(I), vn.rotation.set(', 'vn.position.copy(I), window.__binX && (vn.position.x += window.__binX * Math.cos(be.hdg * l), vn.position.z += window.__binX * Math.sin(be.hdg * l)), vn.rotation.set(')
rep('<button class="bvbtn" id="bnAhead">AHEAD</button>',
    '<button class="bvbtn" id="bnPort" title="Step to port across the wheelhouse">&#9664; PORT</button><span id="bnPos" style="min-width:7.5em;text-align:center;font-size:12px;letter-spacing:.06em">CENTRE</span><button class="bvbtn" id="bnStbd" title="Step to starboard across the wheelhouse">STBD &#9654;</button><button class="bvbtn" id="bnAhead">AHEAD</button>')
rep('n("bnFocus").oninput = y, y();', '''n("bnFocus").oninput = y, y();
    window.__binX = 0; { const step = (d) => { window.__binX = Math.max(-16, Math.min(16, (window.__binX || 0) + d)); const x = window.__binX; n("bnPos").textContent = x === 0 ? "CENTRE" : Math.abs(x) + " m TO " + (x < 0 ? "PORT" : "STBD"); }; n("bnPort").onclick = () => step(-4); n("bnStbd").onclick = () => step(4); }''')
open(sys.argv[2], 'w').write(s); print('ok')
