"""One-time patch of the Full Bridge source: COLREG day shapes (Rules 24, 26, 27, 28, 30; Annex I 6) on the target vessels.
Shown by day only (DAY in the COLREG panel preview and in SHIP VIEW). Shapes are drawn about three times real size so they can be read on screen.
Usage: python3 shapes_patch.py plain_bridge.html   (edits the file in place)"""
import sys
f = sys.argv[1]; s = open(f, encoding="utf-8").read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:80], s.count(a)); s = s.replace(a, b)
JS = r'''
    /* ---- day shapes: black ball / cone / diamond / cylinder on the hoists, by day ---- */
    let __svDay = !1;
    const __shG = (() => { const ball = new la(1, 20, 14), dia = new la(1, 20, 2), cone = new la(1, 20, 2), cyl = new la(1, 20, 3);
      let p = cone.attributes.position; for (let i = 0; i < p.count; i++) p.getY(i) < -0.5 && p.setY(i, 0);
      p = cyl.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); r > 0.01 && p.setXYZ(i, x / r, y > 0 ? 1 : -1, z / r); }
      return { b: [ball, 1], d: [dia, 2], u: [cone, 2], n: [cone, 2], c: [cyl, 2], m: new Yn({ color: 657930 }) }; })();
    const __shL = (t) => { const X0 = 3.5, F0 = -72.5, col = (...a) => a.map(([k, y]) => [k, X0, y, F0]);
      switch (t) {
        case "nuc": return col(["b", 47], ["b", 44.3]);
        case "ram": return col(["b", 47], ["d", 43.3], ["b", 39.6]);
        case "dredge": return col(["b", 47], ["d", 43.3], ["b", 39.6]).concat([["b", -12, 42.7, -73.8], ["b", -12, 40, -73.8], ["d", 12, 41.7, -73.8], ["d", 12, 37.2, -73.8]]);
        case "cbd": return col(["c", 45]);
        case "fish": case "trawl": return col(["n", 48], ["u", 44]);
        case "fishgear": return col(["n", 48], ["u", 44]).concat([["u", -14, 21, -60]]);
        case "tow200": case "towed": return col(["d", 45]);
        case "aground": return col(["b", 47], ["b", 44.3], ["b", 41.6]);
        case "mine": return [["b", 0, 33.4, 85.1], ["b", -8, 43.4, -73.8], ["b", 8, 43.4, -73.8]];
        case "anchor": case "anchor50": return [["b", 0, 23.6, 88.4]];
      } return null; };
    window.__shName = { nuc: "two balls in a vertical line (Rule 27(a))", ram: "ball, diamond, ball in a vertical line (Rule 27(b))", dredge: "ball, diamond, ball; two balls on the side of the obstruction and two diamonds on the side to pass (Rule 27(d))", cbd: "a cylinder (Rule 28)", fish: "two cones with their points together (Rule 26)", trawl: "two cones with their points together (Rule 26)", fishgear: "two cones with their points together, and a cone point up towards the gear (Rule 26(c))", tow200: "a diamond: the tow is longer than 200 m (Rule 24(a))", towed: "a diamond (Rule 24(e))", aground: "three balls in a vertical line (Rule 30(d))", mine: "three balls: one at the foremast head and one at each end of the fore yard (Rule 27(f))", anchor: "one ball in the fore part (Rule 30(a))", anchor50: "one ball in the fore part (Rule 30(a))" };
    function __sh(F, be) {
      const day = F === Pe ? bt : __svDay, t = be ? (be.lt || (be.anch ? "anchor" : "")) : "";
      if (!F.__sg) { if (!day) return; F.__sg = {}; }
      for (const k in F.__sg) F.__sg[k].visible = !1;
      if (!day || !F[0] || !F[0].s.parent) return;
      let g = F.__sg[t];
      if (g === void 0) { const L = __shL(t); if (!L) { F.__sg[t] = { visible: !1 }; return; }
        g = new pn(); for (const [k, x, y, fw] of L) { const G = __shG[k], m = new Pt(G[0], __shG.m); m.scale.set(1, G[1], 1); k === "n" && (m.rotation.x = Math.PI); m.position.set(x, y - u, -fw); m.frustumCulled = !1; g.add(m); }
        F[0].s.parent.add(g); F.__sg[t] = g; }
      g.visible = !0;
    }
'''
A = '    function k() {\n      if (requestAnimationFrame(k), !n("bvCol")'
rep(A, JS + A)
# every light update also updates the shapes of that vessel
rep('Ne.s.visible = gt, gt && (Ne.s.material.color.setHex(ht), Ne.s.scale.set(te * Ne.sz * he, te * Ne.sz, 1), Be && Be.push(ce[ht] + " " + le[Ne.id]));\n      }\n    };',
    'Ne.s.visible = gt, gt && (Ne.s.material.color.setHex(ht), Ne.s.scale.set(te * Ne.sz * he, te * Ne.sz, 1), Be && Be.push(ce[ht] + " " + le[Ne.id]));\n      }\n      __sh(F, be);\n    };')
# ship view: tell the shapes whether it is day before the vessels are placed
rep('const ht = Wt(Y, be, F);\n      De(je.day ? "day" : "night")', '__svDay = !!je.day;\n      const ht = Wt(Y, be, F);\n      __svDay = !1;\n      De(je.day ? "day" : "night")')
# the model view names what is shown: lights by night, shapes by day
rep('n("colSee").textContent = te ? v(he) + ". Lights you can see from here: " + (gt.join(", ") || "none") + "." : ""',
    'n("colSee").textContent = te ? v(he) + (bt ? ". By day she shows: " + (window.__shName[F.lt || (F.anch ? "anchor" : "")] || "no day shape") + "." : ". Lights you can see from here: " + (gt.join(", ") || "none") + ".") : ""')
rep('COLREG · NAVIGATION LIGHTS', 'COLREG · LIGHTS AND SHAPES')
A2 = '      const ht = 2 * Math.tan(W.fov * l / 2) * (bt ? 0.05 : 0.105), gt = [];\n      qe(Pe, he, F, ht, 1, gt)'
B2 = '      if (te && bt) { const sg = Pe.__sg && Pe.__sg[F.lt || (F.anch ? "anchor" : "")];   // by day the model view goes close to the hoist, so the shapes can be read\n        if (sg && sg.children && sg.children.length) { let cx = 0, cy = 0, cz = 0; for (const m of sg.children) cx += m.position.x, cy += m.position.y, cz += m.position.z; const cnt = sg.children.length; cx /= cnt, cy /= cnt, cz /= cnt; const dd = 120 / we;\n          W.position.set(cx + dd * Math.sin(he * l) * Math.cos(de), cy + dd * Math.sin(de) + 1, cz - dd * Math.cos(he * l) * Math.cos(de)), W.lookAt(cx, cy, cz), W.near = 2, W.updateProjectionMatrix(); } }\n'
rep(A2, B2 + A2)
open(f, "w", encoding="utf-8").write(s); print("patched", len(s))
