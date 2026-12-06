"""One-time patch of the Full Bridge source: score for the COLREG lights exercise (first answer counts), with
student name, PRINT, SAVE AS and RESET. Usage: python3 score_patch.py in.html out.html"""
import sys
s = open(sys.argv[1]).read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:70], s.count(a)); s = s.replace(a, b)
rep('<div class="colsc" id="colSc"></div>', '<div class="colsc" id="colSc"></div><div id="colScore" style="font:700 11px monospace;color:#ffe0a3;margin:6px 0 2px;letter-spacing:.04em"></div>'
    '<div id="colScoreBar" style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;margin-bottom:6px"><input id="colName" type="text" maxlength="60" placeholder="Student name" style="flex:1;min-width:120px;font:12px Arial,sans-serif;padding:4px 6px;background:#0b1410;color:#e6f0ec;border:1px solid #345448">'
    '<button class="bvbtn" id="colPrint" type="button">PRINT</button><button class="bvbtn" id="colSave" type="button">SAVE AS</button><button class="bvbtn" id="colReset" type="button" title="Start a new record">RESET</button></div>')
rep('''      el.onclick = e => { const b = e.target.closest("button"); if (!b || el.dataset.done) return; if (+b.dataset.i === 0) {''',
    '''      delete el.dataset.tried; el.onclick = e => { const b = e.target.closest("button"); if (!b || el.dataset.done) return; if (!el.dataset.tried) { el.dataset.tried = "1"; __colMark(elId, +b.dataset.i === 0); } if (+b.dataset.i === 0) {''')
rep('    function ask(elId, title, opts, onOk) {', '''    /* score: the first answer to each question counts; kept on this device until RESET */
    const RK = "ecademy.colregb.score.v1", NK = "ecademy.student.name"; let REC = {}; try { REC = JSON.parse(localStorage.getItem(RK) || "{}"); } catch (_) {}
    const tally = () => { let a = 0, g = 0; for (const k in REC) for (const q of ["colQ1", "colQ2"]) if (REC[k][q] != null) { a++; if (REC[k][q]) g++; } return { a, g, tot: SC.length * 2, pct: a ? Math.round(g / a * 100) : 0 }; };
    const showScore = () => { const T = tally(); $("colScore").textContent = T.a ? "SCORE " + T.g + " / " + T.a + " · " + T.pct + "% · " + Object.keys(REC).length + " of " + SC.length + " situations" : "SCORE · answer the questions: your first answer counts"; };
    function __colMark(q, ok) { if (!cur) return; const k = cur.t; REC[k] = REC[k] || {}; if (REC[k][q] == null) REC[k][q] = ok; try { localStorage.setItem(RK, JSON.stringify(REC)); } catch (_) {} showScore(); }
    try { $("colName").value = localStorage.getItem(NK) || ""; } catch (_) {}
    $("colName").oninput = () => { try { localStorage.setItem(NK, $("colName").value.trim()); } catch (_) {} };
    const escH = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const recHtml = () => { const T = tally(), nm = $("colName").value.trim(), when = new Date();
      const rows = SC.map(c => { const r = REC[c.t] || {}, m = v => v == null ? '<td class="n">–</td>' : v ? '<td class="ok">✓</td>' : '<td class="no">✗</td>'; return "<tr><td>" + c.t + "</td><td>" + escH(c.q1[0]) + "</td>" + m(r.colQ1) + m(r.colQ2) + "</tr>"; }).join("");
      return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>ECADEMY COLREG Lights and Shapes · ' + escH(nm || "Student") + '</title><style>body{font:13px/1.45 Arial,sans-serif;color:#111;max-width:820px;margin:24px auto;padding:0 16px}h1{font-size:18px;margin:0 0 4px}h2{font-size:13px;font-weight:400;color:#555;margin:0 0 12px}' +
        '.meta{display:grid;grid-template-columns:1fr 1fr;gap:4px 18px;border:1px solid #bbb;padding:10px 12px;margin-bottom:12px}.meta b{display:inline-block;min-width:150px;color:#444}.score{font-size:22px;font-weight:700;margin:6px 0 10px}' +
        'table{width:100%;border-collapse:collapse}td,th{border:1px solid #bbb;padding:5px 6px;text-align:left;vertical-align:top}th{background:#eee;font-size:12px}td.ok,td.no,td.n{text-align:center;font-weight:700;width:70px}td.ok{color:#0a7a3a}td.no{color:#b3261e}td.n{color:#999}' +
        '.sig{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:36px}.sig div{border-top:1px solid #333;padding-top:4px;font-size:12px;color:#444}p.note{font-size:11.5px;color:#555;margin-top:14px}</style></he' + 'ad><body>' +
        '<h1>ECADEMY · COLREG LIGHTS AND SHAPES · BRIDGE VIEW</h1><h2>Lights and shapes recognition from the bridge, with the action to take</h2>' +
        '<div class="meta"><div><b>Student</b>' + escH(nm || "________________") + '</div><div><b>Date</b>' + when.toLocaleString() + '</div><div><b>Questions answered</b>' + T.a + ' of ' + T.tot + '</div><div><b>Correct first time</b>' + T.g + ' of ' + T.a + '</div></div>' +
        '<div class="score">SCORE ' + T.pct + '%<span style="font-size:14px;font-weight:400;color:#444;margin-left:10px">' + T.g + ' correct of ' + T.a + ' answered · ' + Math.round(T.a / T.tot * 100) + '% of the exercise done</span></div>' +
        '<table><tr><th>#</th><th>Situation (what she is)</th><th>1. What is it?</th><th>2. What do we do?</th></tr>' + rows + '</table>' +
        '<div class="sig"><div>Student signature</div><div>Instructor signature and date</div></div><p class="note">Training record from the ECADEMY COLREG Bridge View. The first answer to each question counts. It is a training record only and is not a certificate of competency.</p></body></html>'; };
    const fname = () => { const T = tally(); return ("ECADEMY COLREG Lights " + ($("colName").value.trim() || "Student") + " " + new Date().toISOString().slice(0, 10) + " " + T.pct + " percent").replace(/[^A-Za-z0-9 ._-]/g, "").replace(/\\s+/g, " ").trim() + ".html"; };
    $("colPrint").onclick = () => { const f = document.createElement("iframe"); f.style.cssText = "position:fixed;width:0;height:0;border:0;left:-9999px"; document.body.appendChild(f); f.onload = () => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (_) {} setTimeout(() => f.remove(), 60000); }; f.srcdoc = recHtml(); };
    $("colSave").onclick = async () => { const blob = new Blob([recHtml()], { type: "text/html" });
      if (window.showSaveFilePicker) { try { const h = await window.showSaveFilePicker({ suggestedName: fname(), types: [{ description: "Exercise record (web page)", accept: { "text/html": [".html"] } }] }); const w = await h.createWritable(); await w.write(blob); await w.close(); say("Record saved."); return; } catch (e) { if (e && e.name === "AbortError") return; } }
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fname(); document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); say("Record downloaded."); };
    $("colReset").onclick = () => { if (!confirm("Start a new record? The current score is cleared.")) return; REC = {}; try { localStorage.removeItem(RK); } catch (_) {} showScore(); };
    showScore();
    function ask(elId, title, opts, onOk) {''')
open(sys.argv[2], 'w').write(s); print('ok')
