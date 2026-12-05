"""One-time patch of the Full Bridge source: DAY / NIGHT button for the outside view and binoculars.
Usage: python3 day_patch.py in.html out.html"""
import sys
s = open(sys.argv[1]).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (a[:60], c)
    s = s.replace(a, b)
rep('<button class="bvbtn" id="bvMid">AHEAD</button>',
    '<button class="bvbtn" id="bvMid">AHEAD</button><button class="bvbtn" id="bvDayBtn" style="border-color:#ffd84d;color:#ffd84d" title="Change the outside view between day and night">DAY</button>')
rep('De("night"), Ke.setNightExposureScale(0.42)', 'De(window.__bDay ? "day" : "night"), Ke.setNightExposureScale(window.__bDay ? 1 : 0.42)', 2)
rep('const day = F === Pe ? bt : __svDay,', 'const day = window.__bDay || (F === Pe ? bt : __svDay),')
rep('function __sh(F, be) {', '''window.__bDay = !1; (() => { const b = n("bvDayBtn"); b && (b.onclick = () => { window.__bDay = !window.__bDay; b.textContent = window.__bDay ? "NIGHT" : "DAY"; document.body.classList.toggle("bday", window.__bDay); }); })();
    function __sh(F, be) {''')
open(sys.argv[2], 'w').write(s)
print('ok')
