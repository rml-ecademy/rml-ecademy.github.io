"""Radar look: bold yellow echoes and a white comet-tail trail. Usage: python3 radar_look.py file.html (in place)."""
import sys
p = sys.argv[1]; s = open(p).read()
# bold echo
a = 'const bloom = Math.max(0, lv - 1) * 1.6, along = pl + 1.2 + Math.min(4, lv * 2) + bloom * 0.5, across = bw + dist * 0.012 + Math.min(1.2, lv) + bloom;'
if a in s:
    s = s.replace(a, 'const bloom = Math.max(0, lv - 1) * 1.6, along = (pl + 1.2 + Math.min(4, lv * 2) + bloom * 0.5) * 1.35, across = (bw + dist * 0.012 + Math.min(1.2, lv) + bloom) * 1.35;')
    b = 'x.beginPath(); x.ellipse(0, 0, along, across, 0, 0, 7); x.fill(); x.globalAlpha *= 0.45;'
    assert s.count(b) == 1
    s = s.replace(b, 'x.beginPath(); x.ellipse(0, 0, along, across, 0, 0, 7); x.fill(); x.shadowBlur = 0; x.fillStyle = "#ffe800"; x.beginPath(); x.ellipse(0, 0, along * 0.5, across * 0.45, 0, 0, 7); x.fill(); x.fillStyle = "#ffe14a"; x.globalAlpha *= 0.45;')
    s = s.replace('x.fillStyle = "#ffe14a"; x.shadowColor = "#ffcf2a"; x.shadowBlur = 2 + 6 * al;', 'x.fillStyle = "#ffd000"; x.shadowColor = "#ffb800"; x.shadowBlur = 4 + 10 * al;')
# comet tail
i = s.index('            // ', s.index('if (seg.length < 2) return;'))
j = s.index("          });\n          x.restore();\n        x.restore();\n      }\n      function draw()")
s = s[:i] + '''            // comet tail: as wide as the echo at the head, a soft white glow round a bright white core, tapering to a fine point
            const hd = seg[seg.length - 1], headW = 4.6 + Math.min(1.2, hd.lv) * 1.4 + hd.dist * 0.01;
            for (let pass = 0; pass < 2; pass++) {
              for (let i = 0; i < seg.length - 1; i++) {
                const a = seg[i], b = seg[i + 1], k = (a.k + b.k) / 2, lv = (a.lv + b.lv) / 2;
                const al = (pass ? 0.85 : 0.2) * Math.pow(k, 1.1) * (0.6 + 0.4 * lv);
                if (al < 0.01) continue;
                x.lineWidth = Math.max(1.6, headW * (0.35 + 0.65 * Math.pow(k, 0.8))) * (pass ? 1 : 2.1);
                x.strokeStyle = "rgba(255,255,255," + al.toFixed(3) + ")";
                x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke();
              }
            }
''' + s[j:]
open(p, 'w').write(s); print('ok', p)
