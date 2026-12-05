"""One-time patch of the Full Bridge source: the officer looks out of the 2nd window (starboard by default), so a vessel
dead ahead is not hidden behind our own foremast. Button cycles STBD WINDOW / PORT WINDOW / CENTRE.
Usage: python3 eye_patch.py in.html out.html"""
import sys
s = open(sys.argv[1]).read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:60], s.count(a)); s = s.replace(a, b)
rep('I.set(Be - dt.z * Math.sin(he), dt.y, de + dt.z * Math.cos(he))',
    'I.set(Be - dt.z * Math.sin(he) + (window.__eyeX || 0) * Math.cos(he), dt.y, de + dt.z * Math.cos(he) + (window.__eyeX || 0) * Math.sin(he))')
rep('<button class="bvbtn" id="bvMid">AHEAD</button>',
    '<button class="bvbtn" id="bvMid">AHEAD</button><button class="bvbtn" id="bvEyeBtn" title="Where you stand at the forward windows: the 2nd window clears our own foremast so a vessel dead ahead can be seen">STBD WINDOW</button>')
rep('window.__bDay = !1;', '''window.__eyeX = 8; (() => { const b = n("bvEyeBtn"), L = [[8, "STBD WINDOW"], [-8, "PORT WINDOW"], [0, "CENTRE"]]; let k = 0; b && (b.onclick = () => { k = (k + 1) % L.length; window.__eyeX = L[k][0]; b.textContent = L[k][1]; }); })();
    window.__bDay = !1;''')
open(sys.argv[2], 'w').write(s); print('ok')
