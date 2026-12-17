/* addon.js — Wonderland upgrade. Load AFTER the main script (see README steps). */
(() => {
  const NEC = ["Bills", "Groceries", "Health", "Transport"], // not counted in the daily budget habit
    CAP = 900 * 1024, // Firestore doc limit is 1 MiB, so we keep a safety margin
    mk = (s) => s.split("|").map((t) => ({ id: id(), t }));

  /* ================= THEME + ATHITI FONT ================= */
  document.head.insertAdjacentHTML(
    "beforeend",
    `
<link href="https://fonts.googleapis.com/css2?family=Athiti:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<style>
/* Cursive headings keep Dancing Script; AthitiThai adds Thai glyphs to them only. */
@font-face{font-family:'AthitiThai';font-style:normal;font-weight:300;src:url(https://fonts.gstatic.com/s/athiti/v14/pe0sMISdLIZIv1wAoDBCEfe_O98.woff2) format('woff2');unicode-range:U+02D7,U+0303,U+0331,U+0E00-0E7F,U+200C-200D,U+25CC}
@font-face{font-family:'AthitiThai';font-style:normal;font-weight:400;src:url(https://fonts.gstatic.com/s/athiti/v14/pe0vMISdLIZIv1wIHxJXOtY.woff2) format('woff2');unicode-range:U+02D7,U+0303,U+0331,U+0E00-0E7F,U+200C-200D,U+25CC}
@font-face{font-family:'AthitiThai';font-style:normal;font-weight:500;src:url(https://fonts.gstatic.com/s/athiti/v14/pe0sMISdLIZIv1wA-DFCEfe_O98.woff2) format('woff2');unicode-range:U+02D7,U+0303,U+0331,U+0E00-0E7F,U+200C-200D,U+25CC}
@font-face{font-family:'AthitiThai';font-style:normal;font-weight:600;src:url(https://fonts.gstatic.com/s/athiti/v14/pe0sMISdLIZIv1wA1DZCEfe_O98.woff2) format('woff2');unicode-range:U+02D7,U+0303,U+0331,U+0E00-0E7F,U+200C-200D,U+25CC}
@font-face{font-family:'AthitiThai';font-style:normal;font-weight:700;src:url(https://fonts.gstatic.com/s/athiti/v14/pe0sMISdLIZIv1wAsDdCEfe_O98.woff2) format('woff2');unicode-range:U+02D7,U+0303,U+0331,U+0E00-0E7F,U+200C-200D,U+25CC}
/* Everything that is not cursive now uses Athiti for English and Thai. */
body{font-family:'Athiti',ui-rounded,sans-serif!important}
.f text{font-family:'Athiti',ui-rounded,sans-serif!important}
.page input,.page textarea,.page .fl,.page h4,.book,.book h4,.ed input,.ed textarea,.fl,.fl-edit,.fl-edit .fl,.fl-edit textarea{font-family:'Athiti',ui-rounded,sans-serif!important}
.pl h5{font-family:'Athiti',ui-rounded,sans-serif!important}
h1,h3,h4,details summary{font-family:'AthitiThai',"Dancing Script",Mali,"Brush Script MT",cursive!important}
.book h4,.page h4{font-family:'Athiti',ui-rounded,sans-serif!important;font-size:17px!important;font-weight:700}
.page textarea{font-size:15px!important;line-height:28px!important;font-weight:500}
.f text.lb{font-family:'AthitiThai',"Dancing Script",Mali,"Brush Script MT",cursive!important}
[style*="Dancing Script"]{font-family:'AthitiThai',"Dancing Script",Mali,cursive!important}
:root{--r:#8f6fe0;--c:#f6f1ff;--g:#ffc94d;--ok:#3f9c72;--k:#2f2a5a;--p:#ffd9ec}
body{background:#241d4f;font-size:15px}
h1{color:#ffe38f;font-size:34px!important}
h3{font-size:26px!important}h4{font-size:19px!important}details summary{font-size:16px!important}
.fl{font-size:13.5px!important;font-weight:700}
.tq-field-grid .fl,.fl-edit .fl{font-size:10.5px!important;font-weight:700}
.sheet{border-radius:22px;border-color:#d8ccfa;box-shadow:0 18px 46px #0003}
button{border-radius:999px}button.s{border-radius:12px}
input,select,textarea{border-color:#d9cff6}
header button,.lv{background:#352b72;color:#ffe38f;border-color:#ffd36b}.lv i{background:#ffc94d}
.card,.tc,.mc,.hc{border-color:#e2daf7;border-radius:14px}.card,.tc:not(.tq-card),.mc,.hc{padding:10px}.card,.mc{border-width:1px}.tq-card{border-radius:14px}
.ab{background:#faf5ff;border-color:#b3a5e0}
.f text.lb{fill:#3a2f7a!important}
.bar i,.chips button{background:#ffc94d}.chips button.on,button.on{background:var(--r);color:#fff;border-color:var(--r)}
.rt{display:grid;grid-template-columns:1fr 1fr;gap:8px}.rt .full{grid-column:1/-1}
.rt-item{display:grid;gap:4px;padding:5px 0;border-bottom:1px solid #ece4fb}
.rt-head,.rt-line{display:grid;grid-template-columns:72px minmax(0,1fr) 20px auto;gap:8px;align-items:center;min-width:0}
.rt-head{font-size:11px;color:#7a6a6f;padding:0 4px}
.rt-line input[type=checkbox]{width:18px;height:18px;margin:0;padding:0;cursor:pointer}
.rt-line .rt-name{min-width:0;margin:0;line-height:1.3;overflow-wrap:anywhere}
.rt-line input[type=time]{width:72px;min-width:0;margin:0;padding:2px 0;border:0;border-radius:0;background:transparent;color:inherit;font:inherit;font-size:13px}
.rt-note-preview{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;overflow:hidden;white-space:pre-wrap;overflow-wrap:anywhere;margin:3px 0 0 80px;font-size:12px;line-height:1.3;color:#7a6a6f}
.rt-note-preview[hidden]{display:none}
.rt-note-editor[open]+.rt-note-preview{display:none}
.rt-note-editor{margin-left:80px}
.rt-note-editor summary{font-size:12px!important;line-height:1.2;padding:2px 0}
.rt-note-editor textarea{margin:2px 0 0;min-height:42px;padding:4px 6px;font-size:13px}
.rt-add{margin-top:8px}
.rt-add input{flex:1}
.rt-add button{flex:none}
.guide-reminder{background:rgba(255,248,230,.85);color:#6b55b5}
.rem-toggle{display:flex;align-items:center;gap:8px;margin-bottom:6px;font-weight:700}
@media(max-width:700px){.rt{grid-template-columns:1fr}}
.pt{width:100%;border-collapse:collapse}.pt td,.pt th{border:1px solid var(--p);padding:4px 6px;text-align:left}
.star{color:#ffb400;letter-spacing:1px}
#sg{position:fixed;left:8px;right:8px;bottom:8px;z-index:20;background:#fff3c4;border:2px solid #ffc94d;border-radius:16px;padding:8px 12px;font-size:13px;color:#2f2a5a}
</style>`,
  );

  // recolour the drawn room to pastel blue / purple with pink, red, yellow accents
  const CM = {
    "#6b1c2e": "#cdbdfa",
    "#5a1627": "#bfacf5",
    "#22100f": "#8f7be0",
    "#d9a93b": "#ffd36b",
    "#8a1c33": "#ff9ec7",
    "#1b0d12": "#6a55b8",
    "#f3e6cf": "#fff6e6",
    "#b32642": "#ff7fae",
    "#c8102e": "#ff6f9c",
    "#7a1f2e": "#8a6fd1",
    "#4a1220": "#9a86e6",
    "#a8742f": "#d6a3f0",
    "#ecc98e": "#fff0c8",
    "#9a2f44": "#a58be6",
    "#2b1a22": "#4b3a8a",
    "#3a2a50": "#7a64c8",
    "#3a2a30": "#7a64c8",
    "#2b1218": "#4b3a8a",
    "#6b0f1e": "#b3345f",
    "#fff7ef": "#fff8ff",
    "#8a6a3a": "#b08fd0",
    "#f6d5d9": "#ffd9ec",
  };
  sv.querySelectorAll("*").forEach((e) =>
    ["fill", "stroke"].forEach((a) => {
      const c = (e.getAttribute(a) || "").toLowerCase();
      if (CM[c]) e.setAttribute(a, CM[c]);
    }),
  );
  $("#ck")
    ?.querySelectorAll("rect")
    .forEach((r, i) => r.setAttribute("fill", i ? "#d9ccff" : "#fff6e6"));
  $("[data-k=mani] text.lb").textContent = "Logs";

  /* ================= NEW FURNITURE: ROUTINE TREE + BROOM ================= */
  sv.querySelector("g[stroke-width='2.5']").insertAdjacentHTML(
    "beforeend",
    `
<g class="w" data-k="tree" data-b="0 0"><g class="f" onclick="A.open('tree')" role="button" tabindex="0" aria-label="Routine tree"><g class="fb" id="trb"></g><image href="assets/tree.png" x="304" y="368" width="68" height="104" preserveAspectRatio="xMidYMax meet" visibility="hidden" onload="this.setAttribute('visibility','visible');this.parentNode.querySelector('.fb').style.display='none'"/><text class="lb" x="338" y="488" text-anchor="middle">Routine</text></g></g>
<g class="w" data-k="trpct" data-n="Tree %" data-b="0 0"><g class="f" onclick="A.open('tree')" role="button" tabindex="0" aria-label="Tree growth percentage"><rect x="308" y="493" width="60" height="19" rx="6" fill="transparent" stroke="none"/><text id="trp" class="pc" x="338" y="506" text-anchor="middle" font-size="10" fill="#fff" stroke="none" opacity=".85"></text></g></g>
<g class="w" data-k="det" data-b="0 0"><g class="f" onclick="A.open('det')" role="button" tabindex="0" aria-label="Phone detox broom"><g class="fb"><path d="M72 390L58 448" stroke="#c9904f" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M46 446h24l10 26H38z" fill="#ffd36b"/><path d="M50 456l-4 16M58 456l-2 16M66 456v16M74 456l3 16" fill="none" stroke="#c9a03a" stroke-width="1.5"/><rect x="45" y="443" width="26" height="6" rx="3" fill="#ff7fae"/><use href="#h" x="52" y="406" fill="#ff7fae" stroke="none"/></g><image href="assets/broom.png" x="26" y="384" width="64" height="92" preserveAspectRatio="xMidYMax meet" visibility="hidden" onload="this.setAttribute('visibility','visible');this.parentNode.querySelector('.fb').style.display='none'"/><text class="lb" x="58" y="488" text-anchor="middle">Detox</text></g></g>`,
  );
  ["tree", "det", "trpct"].forEach((k) => {
    const g = sv.querySelector(`.w[data-k=${k}]`),
      b = g.getBBox();
    centers.set(k, [b.x + b.width / 2, b.y + b.height / 2]);
  });
  window.zReady = 1; // all furniture now exist, so layer order can be applied
  applyPos();
  document
    .querySelectorAll(".f")
    .forEach((g) => (g.onkeydown = (e) => e.key == "Enter" && g.onclick()));

  /* ================= DATA ================= */
  const AH = [
    ["h_morn", "🌅 Morning routine"],
    ["h_night", "🌙 Night routine"],
    ["h_money", "💸 Under daily budget"],
    ["h_study", "📖 Read & study (focus timer)"],
    ["h_meals", "🍽 3 meals logged"],
    ["h_cal", "🔥 Calorie goal reached"],
    ["h_macro", "💪 Protein/carb/fat goals"],
    ["h_water", "💧 Water goal reached"],
    ["h_jour", "✏️ Journal written"],
  ];
  const mig = () => {
    if (S.jmig) return;
    S.jmig = 1;
    (S.books?.j || []).forEach((p) => {
      const f = p.f || {},
        j = (S.jr[p.d] = S.jr[p.d] || {});
      j.wx = f.wx ?? j.wx;
      j.mood = f.mood ?? j.mood;
      j.temp = f.temp ?? j.temp;
      j.am = { gra: f.gra, goal: f.goal, ...j.am };
      j.pm = { ref: f.ref, ...j.pm };
    });
    Object.entries(S.mj || {}).forEach(([d, f]) => {
      const j = (S.jr[d] = S.jr[d] || {});
      j.am = { int: f.int, gra: f.gra, goal: f.goal, ...j.am };
      j.pm = { well: f.well, les: f.les, win: f.win, ...j.pm };
    });
  };
  const seed = () => {
    S.jr = S.jr || {};
    S.rtl = S.rtl || {};
    S.rules = S.rules || [];
    S.hmade = S.hmade || {};
    S.link = S.link || { bud: 0, focus: 2 };
    S.since = S.since || td();
    S.lg = S.lg || { books: [], lessons: [] };
    S.rt = S.rt || {
      m: [
        ["Wake up & make bed", "07:00"],
        ["Drink water", "07:10"],
        ["Skincare", "07:20"],
        ["Stretch 5 min", "07:35"],
        ["Plan the day", "08:00"],
      ].map(([t, time]) => ({ id: id(), t, time })),
      n: [
        ["Skincare", "21:00"],
        ["Tidy my desk", "21:20"],
        ["Write journal", "21:40"],
        ["Prepare tomorrow", "22:00"],
        ["Phone away, lights off", "22:30"],
      ].map(([t, time]) => ({ id: id(), t, time })),
      o: [
        ["Move my body", "09:30"],
        ["Eat real meals", "12:30"],
        ["Do focus sessions", "15:00"],
        ["Be kind to myself", "20:00"],
      ].map(([t, time]) => ({ id: id(), t, time })),
    };
    S.pri =
      S.pri ||
      [
        [5, "University GPA & coursework", "Must not fail"],
        [5, "Portfolio projects", "Biggest advantage"],
        [4, "Programming (Python/C++)", "Essential"],
        [4, "ROS2 + Linux + Git", "Essential"],
        [4, "English communication", "Very important"],
        [3, "Japanese (if aiming Japan)", "Nice bonus"],
        [3, "Gym & health", "Keeps performance high"],
        [2, "Business reading", "Hobby for now"],
      ].map(([s, f, i]) => ({ id: id(), s, f, i }));
    S.det =
      S.det ||
      [
        ["KPOP cover Dance", "Move,Learn", 20, 4],
        ["Study English / Japanese", "Learn", 30, 0],
        ["Listen to a self-care video", "Self-care,Learn", 20, 2],
        ["5-10 mins walk", "Rest,Move", 10, 2],
        ["NightSky Looking", "Learn,Rest", 10, 0],
        ["Draw / Sketch", "Learn,Create", 30, 1],
        ["Read a novel", "Rest", 20, 0],
        ["Clean smth", "Chores,Move", 20, 0],
      ].map(([n, t, m, c]) => ({
        id: id(),
        n,
        tg: t.split(","),
        m,
        c,
        l: c ? "2026-10-28" : "",
        img: "",
      }));
    mig();
    AH.forEach(([k, n]) => {
      if (!S.hmade[k]) {
        S.hmade[k] = 1;
        S.habits.push({ id: k, n });
      }
    });
  };

  /* ================= AUTO HABITS ================= */
  const rtOn = (k) => !!S.rtl[td() + k];
  const hasJ = (d) => {
    const j = S.jr[d];
    return (
      !!j &&
      (j.mood != null ||
        j.wx != null ||
        (j.sleep != null && j.sleep !== "") ||
        (j.energy != null && j.energy !== "") ||
        (j.stress != null && j.stress !== "") ||
        (j.pain != null && j.pain !== "") ||
        Object.values({ ...j.am, ...j.pm }).some((x) => String(x || "").trim() !== ""))
    );
  };
  const cond = (d) => {
    const fd = S.food.filter((x) => x.d == d),
      sm = (k) => fd.reduce((a, x) => a + (+x[k] || 0), 0),
      G = S.goals,
      ms = new Set(fd.map((x) => x.mt)),
      rt = (k) => !!S.rt[k].length && S.rt[k].every((x) => S.rtl[d + x.id]),
      spend = S.money
        .filter((x) => x.t == "out" && x.d == d && !NEC.includes(x.cat))
        .reduce((a, x) => a + x.a, 0);
    return {
      h_morn: rt("m"),
      h_night: rt("n"),
      h_money: spend <= S.link.bud && (d < td() || new Date().getHours() >= 20),
      h_study: (S.focus[d] || 0) >= S.link.focus,
      h_meals: ["Breakfast", "Lunch", "Dinner"].every((m) => ms.has(m)),
      h_cal: sm("k") >= G.k,
      h_macro: sm("p") >= G.p && sm("c") >= G.c && sm("f") >= G.f,
      h_water: (S.water[d] || 0) >= (G.w || 8),
      h_jour: hasJ(d),
    };
  };
  const syncH = () => {
    let ch = 0;
    [td(), ago(1)]
      .filter((d) => d >= S.since)
      .forEach((d) => {
        const c = cond(d);
        Object.keys(c).forEach((k) => {
          if (
            !S.habits.some((h) => h.id == k) ||
            (k == "h_money" && !S.link.bud)
          )
            return;
          const key = d + k;
          if (c[k] && !S.hl[key]) {
            S.hl[key] = true;
            ch = 1;
          } else if (!c[k] && S.hl[key]) {
            delete S.hl[key];
            ch = 1;
          }
        });
      });
    return ch;
  };

  /* ================= TREE ================= */
  const bItems = () =>
    (S.rb || []).filter((b) => b.c !== 0).flatMap((b) => b.it || []);
  const prog = () => {
    const a = [...S.rt.m, ...S.rt.n, ...S.rt.o, ...bItems()];
    return a.length ? a.filter((x) => rtOn(x.id)).length / a.length : 0;
  };
  const OFF = [
    [-14, -8],
    [12, -12],
    [0, -20],
    [-20, 4],
    [20, 2],
    [-6, 6],
    [8, 8],
    [0, -4],
  ];
  function drawTree() {
    const b = $("#trb");
    if (!b) return;
    const p = prog(),
      L = 20 + 18 * p,
      cy = 426 - 18 * p,
      r = 10 + 12 * p,
      n = Math.round(p * 8);
    b.innerHTML =
      `<path d="M338 450v-${L}" stroke="#9a6b50" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="326" cy="${cy + r * 0.4}" r="${r * 0.7}" fill="#8fdcb0"/><circle cx="350" cy="${cy + r * 0.4}" r="${r * 0.7}" fill="#8fdcb0"/><circle cx="338" cy="${cy}" r="${r}" fill="#a9ecc3"/>` +
      OFF.slice(0, n)
        .map(
          ([x, y]) =>
            `<use href="#h" x="${338 + x * (r / 22)}" y="${cy + y * (r / 22)}" fill="#ff7fae" stroke="none"/>`,
        )
        .join("") +
      `<path d="M320 450h36l-4 22h-28z" fill="#ffb3d1"/>` +
      (p >= 1
        ? `<text x="364" y="${cy - r}" stroke="none" fill="#ffc94d" font-size="16">✦</text>`
        : "");
    const tp = $("#trp");
    if (tp) tp.textContent = Math.round(p * 100) + "%";
  }

  /* ================= ROUTINE TIMELINE (LOCAL CLOCK) ================= */
  const parseTimeMin = (t) => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || "").trim());
    return m ? +m[1] * 60 + +m[2] : null;
  };
  const rtClockStates = (items, k) => {
    const now = new Date(),
      nowMin = now.getHours() * 60 + now.getMinutes();
    const withMin = items.map((x, idx) => ({ x, idx, min: parseTimeMin(x.time) }));
    const sorted = [...withMin].sort((a, b) => {
      if (a.min != null && b.min != null) return a.min - b.min || a.idx - b.idx;
      if (a.min != null) return -1;
      if (b.min != null) return 1;
      return a.idx - b.idx;
    });
    const timed = sorted.filter((entry) => entry.min != null);
    const allTimedPassed = timed.length > 0 && nowMin > timed[timed.length - 1].min + 45;
    const defWin = k === "m" ? [300, 720] : k === "n" ? [1080, 1440] : [480, 1290];
    return sorted.map((entry, sIdx) => {
      let state = "is-upcoming";
      if (allTimedPassed) {
        state = "is-passed";
      } else if (entry.min != null) {
        const nextTimed = sorted.slice(sIdx + 1).find((n) => n.min != null);
        const startMin = entry.min - 20;
        const endMin = nextTimed ? Math.min(nextTimed.min, entry.min + 75) : entry.min + 45;
        if (nowMin >= startMin && nowMin < endMin) state = "is-now";
        else if (nowMin >= endMin) state = "is-passed";
        else state = "is-upcoming";
      } else {
        if (nowMin >= defWin[0] && nowMin < defWin[1]) state = "is-now";
        else if (nowMin >= defWin[1]) state = "is-passed";
        else state = "is-upcoming";
      }
      return { x: entry.x, state };
    });
  };
  const rlist = (k, ti) => {
    const entries = rtClockStates(S.rt[k] || [], k);
    return (
      `<div class="card ${k == "o" ? "full" : ""}"><b>${ti}</b>` +
      `<div class=rt-head><span>Time</span><span>Task</span><span>Tick</span><span></span></div><div class="rt-timeline">` +
      entries
        .map(
          ({ x, state }) =>
            `<div class="rt-item rt-tl ${state}"><div class=rt-line><input class=rt-time type=time lang=en-GB value="${esc(x.time || "")}" onchange="RT.time('${k}','${x.id}',this.value)" aria-label="Time for ${esc(x.t)}"><span class=rt-name style="${rtOn(x.id) ? "text-decoration:line-through;opacity:.7" : ""}">${esc(x.t)}${state === "is-now" ? '<span class="rt-now-tag">● Now</span>' : ""}</span><input type=checkbox ${rtOn(x.id) ? "checked" : ""} onchange="RT.tk('${x.id}')" aria-label="Complete ${esc(x.t)}"><button class=s onclick="RT.del('${k}','${x.id}')" aria-label="Delete routine item">${dc == x.id ? "?" : "✕"}</button></div>${k == "o" ? `<details class=rt-note-editor><summary id=rs_${x.id}>${x.no ? "📝 Edit note" : "📝 Add note"}</summary><textarea rows=2 placeholder="Add a note" onchange="RT.note('${k}','${x.id}',this.value)">${esc(x.no || "")}</textarea></details><div id=rn_${x.id} class=rt-note-preview ${x.no ? "" : "hidden"}>${esc(x.no || "")}</div>` : ""}</div>`,
        )
        .join("") +
      `</div><div class="row rt-add"><input id=ra_${k} placeholder="Add routine task" onkeydown="event.key=='Enter'&&RT.add('${k}')"><button class=s onclick="RT.add('${k}')">＋</button></div></div>`
    );
  };
  const vMain = () => {
    const p = prog(),
      all = [...S.rt.m, ...S.rt.n, ...S.rt.o, ...bItems()],
      dn = all.filter((x) => rtOn(x.id)).length,
      nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    return (
      `<div class=sum><span>Tree growth<br><b>${Math.round(p * 100)}%</b></span><span>Routine done<br><b>${dn}/${all.length}</b></span></div><div class=bar><i style="width:${p * 100}%"></i></div><div class="rt-clock-bar"><span>🕒 Local clock <b>${esc(nowStr)}</b> · Synced timeline</span><small>Past items fade gently — still tickable anytime</small></div><div class=rt style="margin-top:8px">${rlist("m", "🌅 Morning routine")}${rlist("n", "🌙 Night routine")}${rlist("o", "🌸 Overall routine")}</div>`
    );
  };

  /* ================= TREE BRANCHES (extra routine lists) ================= */
  let tb = null; // null = main tree, "+" = new-branch form, otherwise a branch id
  const rbs = () => (S.rb = S.rb || []),
    bdone = (b) => (b.it || []).filter((x) => rtOn(x.id)).length,
    BPRE = ["💪 Workout", "🥗 Food", "🧴 Skincare", "🧹 Chores", "🧘 Wellness", "📚 Study"],
    btabs = () =>
      `<div class=wk style="flex-wrap:wrap"><a class="${!tb ? "on" : ""}" style="flex:1 1 auto;padding:6px 10px" onclick="RB.go(0)">🌳 Main</a>${rbs()
        .map(
          (b) =>
            `<a class="${tb == b.id ? "on" : ""}" style="flex:1 1 auto;padding:6px 10px" onclick="RB.go('${b.id}')">${esc(b.n)}<small>${bdone(b)}/${(b.it || []).length}</small></a>`,
        )
        .join("")}<a class="${tb == "+" ? "on" : ""}" style="flex:0 0 auto;padding:6px 10px" onclick="RB.newb()">＋ Branch</a></div>`,
    vNewB = () =>
      `<div class=card><b>🌿 New branch</b><small>A branch is its own little routine list, like a workout or food routine.</small><div class=row><input id=rbn placeholder="Branch name, e.g. 💪 Workout" onkeydown="event.key=='Enter'&&RB.mk()"><button class=s onclick="RB.mk()">Create</button></div><div class=chips>${BPRE.map((n) => `<button onclick="RB.mk('${n}')">${n}</button>`).join("")}</div></div>`,
    vBranch = (b) => {
      const it = b.it || [],
        n = it.length,
        dn = bdone(b),
        i0 = rbs().indexOf(b);
      return (
        `<div class=sum><span>${esc(b.n)}<br><b>${n ? Math.round((dn / n) * 100) : 0}%</b></span><span>Done today<br><b>${dn}/${n}</b></span></div><div class=bar><i style="width:${n ? (dn / n) * 100 : 0}%"></i></div><small>Ticks reset every day. Edit any item by typing in it.</small><div class=card>` +
        (it
          .map(
            (x, j) =>
            `<div class=rt-item><div class=rt-line><input type=checkbox ${rtOn(x.id) ? "checked" : ""} onchange="RT.tk('${x.id}')" aria-label="Complete ${esc(x.t)}"><input class=rt-name style="${rtOn(x.id) ? "text-decoration:line-through;opacity:.6" : ""}" value="${esc(x.t)}" onchange="RB.set('${b.id}','${x.id}',this.value)"><span><button class=s ${j ? "" : "disabled"} onclick="RB.imv('${b.id}','${x.id}',-1)" aria-label="Move up">↑</button><button class=s ${j < n - 1 ? "" : "disabled"} onclick="RB.imv('${b.id}','${x.id}',1)" aria-label="Move down">↓</button><button class=s onclick="RB.idel('${b.id}','${x.id}')">${dc == x.id ? "?" : "✕"}</button></span></div></div>`,
          )
          .join("") || "<p>Nothing here yet. Add your first item below.</p>") +
        `<div class=row><input id=rbi_${b.id} placeholder="Add an item…" onkeydown="event.key=='Enter'&&RB.add('${b.id}')"><button class=s onclick="RB.add('${b.id}')">＋</button></div></div>` +
        `<div class=card><b>⚙ Branch settings</b><div class=row><input value="${esc(b.n)}" onchange="RB.ren('${b.id}',this.value)"></div><label class=row style="justify-content:flex-start;gap:6px"><input type=checkbox style="width:auto" ${b.c !== 0 ? "checked" : ""} onchange="RB.cnt('${b.id}')"> Counts toward tree growth</label><div class=row><span><button class=s ${i0 ? "" : "disabled"} onclick="RB.mv('${b.id}',-1)">◀ Move left</button> <button class=s ${i0 < rbs().length - 1 ? "" : "disabled"} onclick="RB.mv('${b.id}',1)">Move right ▶</button></span><button class=s onclick="RB.del('${b.id}')">${dc == b.id ? "Delete branch?" : "🗑 Delete branch"}</button></div></div>`
      );
    },
    vTree = () => {
      const b = tb && tb != "+" ? rbs().find((x) => x.id == tb) : null;
      if (tb && tb != "+" && !b) tb = null; // branch was deleted (maybe on another device)
      return btabs() + (tb == "+" ? vNewB() : b ? vBranch(b) : vMain());
    };
  const mvIn = (arr, i, d) => {
    const j = i + d;
    if (i < 0 || j < 0 || j >= arr.length) return;
    arr.splice(j, 0, arr.splice(i, 1)[0]);
  };
  window.RB = {
    go: (k) => {
      tb = k || null;
      dc = null;
      R();
    },
    newb: () => {
      tb = "+";
      R();
    },
    mk: (name) => {
      const n = (name || (document.getElementById("rbn") || {}).value || "").trim();
      if (!n) return;
      const b = { id: id(), n, c: 1, it: [] };
      rbs().push(b);
      tb = b.id;
      save();
      R();
    },
    ren: (bi, x) => {
      const b = rbs().find((y) => y.id == bi);
      if (b && x.trim()) {
        b.n = x.trim();
        save();
        R();
      }
    },
    cnt: (bi) => {
      const b = rbs().find((y) => y.id == bi);
      if (!b) return;
      b.c = b.c === 0 ? 1 : 0;
      save();
      R();
      drawTree();
    },
    mv: (bi, d) => {
      mvIn(rbs(), rbs().findIndex((y) => y.id == bi), d);
      save();
      R();
    },
    del: (bi) => {
      if (sure(bi)) {
        S.rb = rbs().filter((y) => y.id != bi);
        tb = null;
        save();
        R();
        drawTree();
      }
    },
    add: (bi) => {
      const b = rbs().find((y) => y.id == bi),
        e = document.getElementById("rbi_" + bi),
        t = e && e.value.trim();
      if (!b || !t) return;
      (b.it = b.it || []).push({ id: id(), t });
      save();
      R();
      drawTree();
    },
    set: (bi, ii, x) => {
      const b = rbs().find((y) => y.id == bi),
        o = b && (b.it || []).find((y) => y.id == ii);
      if (o && x.trim()) {
        o.t = x.trim();
        save();
      }
    },
    imv: (bi, ii, d) => {
      const b = rbs().find((y) => y.id == bi);
      if (!b) return;
      mvIn(b.it, b.it.findIndex((y) => y.id == ii), d);
      save();
      R();
    },
    idel: (bi, ii) => {
      const b = rbs().find((y) => y.id == bi);
      if (b && sure(ii)) {
        b.it = b.it.filter((y) => y.id != ii);
        save();
        R();
        drawTree();
      }
    },
  };

  window.RT = {
    tk: (i) => {
      S.rtl[td() + i] = !S.rtl[td() + i];
      if (S.rtl[td() + i]) xp(2);
      save();
      R();
      drawTree();
    },
    add: (k) => {
      const t = $("#ra_" + k).value.trim();
      if (t) {
        S.rt[k].push({ id: id(), t });
        save();
        R();
        drawTree();
      }
    },
    time: (k, i, time) => {
      const item = S.rt[k].find((x) => x.id == i);
      if (item) {
        item.time = time;
        save();
        R();
      }
    },
    note: (k, i, note) => {
      const item = S.rt[k].find((x) => x.id == i);
      if (item) {
        item.no = note;
        save();
        const preview = document.getElementById("rn_" + i),
          summary = document.getElementById("rs_" + i);
        if (preview) {
          preview.textContent = note;
          preview.hidden = !note;
        }
        if (summary) summary.textContent = note ? "📝 Edit note" : "📝 Add note";
      }
    },
    del: (k, i) => {
      if (sure(i)) {
        S.rt[k] = S.rt[k].filter((x) => x.id != i);
        save();
        R();
        drawTree();
      }
    },
  };

  /* ================= PHONE DETOX (BROOM) ================= */
  let pe = 0,
    prioritySort = "high",
    de = null;
  const tcol = (t) =>
    ({
      Move: "#e0607e",
      Learn: "#d9a021",
      "Self-care": "#3f9c72",
      Rest: "#4b8bb3",
      Create: "#8f6fe0",
      Chores: "#8a8a99",
    })[t] || HC[[...t].reduce((a, c) => a + c.charCodeAt(0), 0) % 7];
  const fdate = (d) =>
    new Date(d + "T12:00:00").toLocaleDateString("en", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  const dcard = (x) => {
    const ed = de == x.id,
      ago2 = -dd(x.l);
    return (
      `<div class="tc ${ed ? "wide" : ""}" style="border-top-color:var(--r)">${x.img ? `<img src="${esc(x.img)}" alt="" style="width:100%;height:110px;border-radius:12px;object-fit:cover">` : ""}<b>${esc(x.n)}</b><div class=tags>${x.tg.map((t) => `<em style="background:${tcol(t)}33;color:${tcol(t)}">${esc(t)}</em>`).join("")}</div><small style="color:#d9801f">${x.m} minutes</small><small style="color:var(--ok)">Have done ${x.c} time${x.c == 1 ? "" : "s"}</small><small><i>${x.l ? `Last done ${ago2 ? ago2 + " days ago" : "today"} (${fdate(x.l)})` : "Never done yet"}</i></small><div class=row><button onclick="DX.done('${x.id}')">Done</button><span><button class=s onclick="DX.ed('${x.id}')" aria-label="Edit">${ed ? "✔" : "✎"}</button><button class=s onclick="DX.del('${x.id}')" aria-label="Delete">${dc == x.id ? "Delete?" : "✕"}</button></span></div>` +
      (ed
        ? `<div class=ed><label class=fl>Name<input value="${esc(x.n)}" onchange="DX.set('${x.id}','n',this.value)"></label><label class=fl>Tags (comma separated)<input value="${esc(x.tg.join(", "))}" onchange="DX.set('${x.id}','tg',this.value)"></label><div class=row><label class=fl style="flex:1">Minutes<input type=number value="${x.m}" onchange="DX.set('${x.id}','m',this.value)"></label><label class=fl style="flex:1">Times done<input type=number value="${x.c}" onchange="DX.set('${x.id}','c',this.value)"></label></div><label class=fl>Image link (optional)<input value="${esc(x.img)}" onchange="DX.set('${x.id}','img',this.value)"></label></div>`
        : "") +
      `</div>`
    );
  };
  const vDet = () => {
    const priorities = [...S.pri].sort((a, b) => {
      const manualOrder = S.pri.indexOf(a) - S.pri.indexOf(b);
      if (prioritySort == "low") return a.s - b.s || manualOrder;
      if (prioritySort == "high") return b.s - a.s || manualOrder;
      return manualOrder;
    });
    return (
      `<div class=row style="flex-wrap:wrap"><h4 style="margin:0">⭐ Priorities</h4><label class=fl style="display:flex;align-items:center;gap:6px">Sort<select style="width:auto;flex:none;margin:0;padding:5px" onchange="DX.psort(this.value)"><option value=high ${prioritySort == "high" ? "selected" : ""}>High to low</option><option value=low ${prioritySort == "low" ? "selected" : ""}>Low to high</option><option value=manual ${prioritySort == "manual" ? "selected" : ""}>Manual order</option></select></label><button class=s onclick="DX.pe()">${pe ? "✔ Done" : "✎ Edit"}</button></div><div class=sc><table class=pt><tr><th>Priority</th><th>Focus</th><th>Importance</th>${pe ? `${prioritySort == "manual" ? "<th>Order</th>" : ""}<th></th>` : ""}</tr>` +
      priorities
        .map((p) => {
          const i = S.pri.indexOf(p);
          return pe
            ? `<tr><td><select onchange="DX.ps('${p.id}','s',+this.value)">${[1, 2, 3, 4, 5].map((n) => `<option ${n == p.s ? "selected" : ""}>${n}</option>`).join("")}</select></td><td><input value="${esc(p.f)}" onchange="DX.ps('${p.id}','f',this.value)"></td><td><input value="${esc(p.i)}" onchange="DX.ps('${p.id}','i',this.value)"></td>${prioritySort == "manual" ? `<td><button class=s ${i ? "" : "disabled"} onclick="DX.pmove('${p.id}',-1)" aria-label="Move priority up">↑</button><button class=s ${i < S.pri.length - 1 ? "" : "disabled"} onclick="DX.pmove('${p.id}',1)" aria-label="Move priority down">↓</button></td>` : ""}<td><button class=s onclick="DX.pdel('${p.id}')">${dc == p.id ? "?" : "✕"}</button></td></tr>`
            : `<tr><td class=star>${"★".repeat(p.s)}</td><td>${esc(p.f)}</td><td>${esc(p.i)}</td></tr>`;
        })
        .join("") +
      `</table></div>` +
      (pe
        ? `<div class=row><button class=s onclick="DX.padd()">＋ Add priority</button></div>`
        : "") +
      `<div class=row><h4 style="margin:10px 0 0">🧹 Phone detox activities</h4><button onclick="DX.add()">＋ New</button></div><div class=gal>${S.det.map(dcard).join("")}</div>` +
      (S.det.length ? "" : "<p>Tap ＋ New to add an activity.</p>")
    );
  };
  window.DX = {
    pe: () => {
      pe = !pe;
      R();
    },
    ps: (i, f, x) => {
      S.pri.find((p) => p.id == i)[f] = x;
      save();
      R();
    },
    psort: (x) => {
      if (!["manual", "low", "high"].includes(x)) return;
      prioritySort = x;
      R();
    },
    pmove: (i, d) => {
      if (prioritySort != "manual") return;
      const from = S.pri.findIndex((p) => p.id == i),
        to = from + d;
      if (from < 0 || to < 0 || to >= S.pri.length) return;
      S.pri.splice(to, 0, S.pri.splice(from, 1)[0]);
      save();
      R();
    },
    padd: () => {
      S.pri.push({ id: id(), s: 3, f: "New focus", i: "" });
      save();
      R();
    },
    pdel: (i) => {
      if (sure(i)) {
        S.pri = S.pri.filter((p) => p.id != i);
        save();
        R();
      }
    },
    done: (i) => {
      const x = S.det.find((d) => d.id == i);
      x.c++;
      x.l = td();
      xp(5);
      save();
      R();
    },
    ed: (i) => {
      de = de == i ? null : i;
      R();
    },
    set: (i, f, x) => {
      const d = S.det.find((y) => y.id == i);
      d[f] =
        f == "tg"
          ? x
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
          : f == "m" || f == "c"
            ? Math.max(0, +x || 0)
            : x;
      save();
      R();
    },
    add: () => {
      const d = {
        id: id(),
        n: "New activity",
        tg: [],
        m: 15,
        c: 0,
        l: "",
        img: "",
      };
      S.det.unshift(d);
      de = d.id;
      save();
      R();
    },
    del: (i) => {
      if (sure(i)) {
        S.det = S.det.filter((d) => d.id != i);
        save();
        R();
      }
    },
  };

  /* ================= JOURNAL (journal + manifest merged) ================= */
  let jd = td(),
    jt = "am";
  const FEELS = [
    "Calm",
    "Focused",
    "Hopeful",
    "Tired",
    "Anxious",
    "Irritable",
    "Overwhelmed",
    "Grateful",
  ];
  const ENERGY_NUM = { low: 1, okay: 2, good: 3, high: 4 },
    ENERGY_LBL = ["", "Low", "Steady", "Good", "High"];
  const jCheckVal = (d, slot, key) => {
    const j = (S.jr || {})[d] || {};
    if (slot === "pm") {
      const v = (j.pm || {})[key];
      return v == null ? "" : v;
    }
    const amV = (j.am || {})[key];
    if (amV != null && amV !== "") return amV;
    return j[key] == null ? "" : j[key];
  };
  const jCheckNum = (d, slot, key) => {
    const raw = jCheckVal(d, slot, key);
    if (raw === "" || raw == null) return null;
    if (key === "energy") return ENERGY_NUM[raw] || null;
    const n = +raw;
    return Number.isFinite(n) ? n : null;
  };
  const jWeekDays = (d) => {
    if (typeof wk === "function") return wk(d);
    const x = new Date(d + "T12:00:00"),
      s = +x - x.getDay() * 864e5;
    return [...Array(7)].map((_, i) => td(new Date(s + i * 864e5)));
  };
  const jCheckCard = (d, slot, feels) => {
    const en = jCheckVal(d, slot, "energy"),
      st = jCheckVal(d, slot, "stress"),
      pn = jCheckVal(d, slot, "pain"),
      title = slot === "am" ? "🩺 Morning Check-up" : "🩺 Night Check-up";
    return `<div class="q-card" style="--qc:${slot === "am" ? "#3f9c72" : "#7d63d8"};display:block;cursor:default;margin-bottom:7px"><div class=q-title>${title}</div><div class=row style="gap:6px"><label class=fl style="flex:1">Energy<select onchange="JN.chk('${slot}','energy',this.value)"><option value="">-</option>${[["low", "😴 Low"], ["okay", "🙂 Steady"], ["good", "✨ Good"], ["high", "⚡ High"]].map(([val, lbl]) => `<option value="${val}" ${en === val ? "selected" : ""}>${lbl}</option>`).join("")}</select></label><label class=fl style="flex:1">Stress (0–10)<select onchange="JN.chk('${slot}','stress',this.value)"><option value="">-</option>${[...Array(11)].map((_, i) => `<option value="${i}" ${String(st) === String(i) ? "selected" : ""}>${i}</option>`).join("")}</select></label><label class=fl style="flex:1">Pain (0–10)<select onchange="JN.chk('${slot}','pain',this.value)"><option value="">-</option>${[...Array(11)].map((_, i) => `<option value="${i}" ${String(pn) === String(i) ? "selected" : ""}>${i}</option>`).join("")}</select></label></div>${slot === "am" ? `<div class="g-chips" style="margin-top:6px">${FEELS.map((f) => `<button class="g-btn sm ${feels.includes(f) ? "pri" : ""}" onclick="JN.feel('${f}')">${f}</button>`).join("")}</div>` : ""}</div>`;
  };
  const jLineSvg = (days, activeDay, key, minV, maxV, ticks, fmtVal) => {
    const W = 280,
      H = 98,
      padL = 26,
      padR = 10,
      padT = 10,
      padB = 20,
      iw = W - padL - padR,
      ih = H - padT - padB,
      xAt = (i) => padL + (days.length > 1 ? (i / (days.length - 1)) * iw : iw / 2),
      yAt = (val) => padT + ih - ((val - minV) / Math.max(1, maxV - minV)) * ih;
    const amPts = days.map((d, i) => ({ d, i, v: jCheckNum(d, "am", key) })),
      pmPts = days.map((d, i) => ({ d, i, v: jCheckNum(d, "pm", key) }));
    const avg = (pts) => {
      const valid = pts.filter((p) => p.v != null);
      if (!valid.length) return null;
      return valid.reduce((a, p) => a + p.v, 0) / valid.length;
    };
    const amAvg = avg(amPts),
      pmAvg = avg(pmPts);
    const poly = (pts, color, dashed) => {
      const valid = pts.filter((p) => p.v != null);
      if (!valid.length) return "";
      const path = valid
        .map((p, idx) => `${idx === 0 ? "M" : "L"}${xAt(p.i).toFixed(1)},${yAt(p.v).toFixed(1)}`)
        .join(" ");
      const dots = valid
        .map((p) => {
          const cx = xAt(p.i).toFixed(1),
            cy = yAt(p.v).toFixed(1),
            lbl = fmtVal ? fmtVal(p.v) : p.v;
          return `<circle cx="${cx}" cy="${cy}" r="2.4" fill="${dashed ? "#fff" : color}" stroke="${color}" stroke-width="1.6"><title>${p.d} · ${dashed ? "Night" : "Morning"}: ${lbl}</title></circle>`;
        })
        .join("");
      return `<path d="${path}" fill="none" stroke="${color}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"${dashed ? ' stroke-dasharray="4 3"' : ""}/>${dots}`;
    };
    const grid = ticks
      .map(
        ([val, lbl]) =>
          `<line x1="${padL}" y1="${yAt(val).toFixed(1)}" x2="${W - padR}" y2="${yAt(val).toFixed(1)}" stroke="#f3eef9" stroke-width="1"/><text x="${padL - 5}" y="${(yAt(val) + 3).toFixed(1)}" text-anchor="end" font-size="8" fill="#a295ad">${lbl}</text>`,
      )
      .join("");
    const xLbls = days
      .map((d, i) => {
        const wday = new Date(d + "T12:00:00").toLocaleString("en", { weekday: "narrow" });
        const on = d === activeDay;
        return `<text x="${xAt(i).toFixed(1)}" y="${H - 5}" text-anchor="middle" font-size="8.5" font-weight="${on ? "700" : "500"}" fill="${on ? "#8f6fe0" : "#9b8ea6"}">${wday}</text>`;
      })
      .join("");
    const fmtAvg = (v) =>
      v == null ? "—" : key === "energy" ? `${v.toFixed(1)}/4` : v.toFixed(1);
    return {
      amAvg: fmtAvg(amAvg),
      pmAvg: fmtAvg(pmAvg),
      svg: `<svg viewBox="0 0 ${W} ${H}" class="jt-svg">${grid}${xLbls}${poly(amPts, "#e5962c", false)}${poly(pmPts, "#7d63d8", true)}</svg>`,
    };
  };
  const SLEEP_Q = [
    { lbl: "Poor", range: [0, 3], color: "#e06b82", a0: Math.PI, a1: (3 * Math.PI) / 4, mid: 1.5, preset: 2.5 },
    { lbl: "Fair", range: [3, 6], color: "#e6a645", a0: (3 * Math.PI) / 4, a1: Math.PI / 2, mid: 4.5, preset: 5 },
    { lbl: "Good", range: [6, 9], color: "#5aa882", a0: Math.PI / 2, a1: Math.PI / 4, mid: 7.5, preset: 7.5 },
    { lbl: "Well done", range: [9, 12], color: "#6e7de6", a0: Math.PI / 4, a1: 0, mid: 10.5, preset: 9.5 },
  ];
  const sleepQuality = (h) => {
    if (h == null || h === "") return null;
    const n = +h;
    if (n <= 3) return SLEEP_Q[0];
    if (n <= 6) return SLEEP_Q[1];
    if (n <= 9) return SLEEP_Q[2];
    return SLEEP_Q[3];
  };
  const nowHHMM = () => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  };
  const parseHHMM = (s) => {
    const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(s || "").trim());
    return m ? +m[1] * 60 + +m[2] : null;
  };
  const calcSleepHrs = (bedTime, wakeTime) => {
    const b = parseHHMM(bedTime),
      w = parseHHMM(wakeTime);
    if (b == null || w == null) return null;
    const mins = (w - b + 1440) % 1440;
    if (mins < 15) return null;
    return Math.max(0.5, Math.min(12, Math.round((mins / 60) * 2) / 2));
  };
  const jSleepWeekChart = (days, activeDay) => {
    const W = 280,
      H = 92,
      padL = 24,
      padR = 8,
      padT = 10,
      padB = 22,
      iw = W - padL - padR,
      ih = H - padT - padB,
      colW = iw / days.length,
      barW = Math.min(20, colW * 0.56),
      yAt = (h) => padT + ih - (Math.max(0, Math.min(12, h)) / 12) * ih;
    const grid = [0, 4, 8, 12]
      .map((h) => {
        const y = yAt(h).toFixed(1);
        return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#f2ecf9" stroke-width="1"/><text x="${padL - 4}" y="${(+y + 3).toFixed(1)}" text-anchor="end" font-size="8" fill="#a295ad">${h}h</text>`;
      })
      .join("");
    const bars = days
      .map((d, i) => {
        const jr = (S.jr || {})[d] || {},
          hrs = jr.sleep != null && jr.sleep !== "" ? Math.max(0, Math.min(12, +jr.sleep)) : null,
          q = sleepQuality(hrs),
          cx = padL + i * colW + colW / 2,
          x = cx - barW / 2,
          wday = new Date(d + "T12:00:00").toLocaleString("en", { weekday: "narrow" }),
          on = d === activeDay;
        const bar =
          hrs != null
            ? `<rect x="${x.toFixed(1)}" y="${yAt(hrs).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(3, padT + ih - yAt(hrs)).toFixed(1)}" rx="4" fill="${q ? q.color : "#6e7de6"}" opacity="${on ? "1" : "0.78"}"><title>${d}: ${hrs}h${jr.wakeTime ? ` · Up ${jr.wakeTime}` : ""}${jr.bedTime ? ` · Bed ${jr.bedTime}` : ""}</title></rect>
               <text x="${cx.toFixed(1)}" y="${Math.max(9, yAt(hrs) - 3).toFixed(1)}" text-anchor="middle" font-size="7.5" font-weight="700" fill="#4f4276">${hrs}</text>`
            : `<rect x="${x.toFixed(1)}" y="${(padT + ih - 4).toFixed(1)}" width="${barW.toFixed(1)}" height="4" rx="2" fill="rgba(168,144,232,0.18)"/>`;
        const lbl = `<text x="${cx.toFixed(1)}" y="${H - 5}" text-anchor="middle" font-size="8.5" font-weight="${on ? "800" : "600"}" fill="${on ? "#8f6fe0" : "#9b8ea6"}">${wday}</text>`;
        return bar + lbl;
      })
      .join("");
    const loggedDays = days.filter((d) => {
      const r = (S.jr || {})[d];
      return r && ((r.sleep != null && r.sleep !== "") || r.wakeTime || r.bedTime);
    });
    const hrsArr = loggedDays
      .map((d) => (S.jr || {})[d]?.sleep)
      .filter((x) => x != null && x !== "")
      .map(Number);
    const avgH = hrsArr.length ? (hrsArr.reduce((a, b) => a + b, 0) / hrsArr.length).toFixed(1) + "h avg" : "Blank days carry no penalty";
    const timeChips = days
      .map((d) => {
        const r = (S.jr || {})[d] || {},
          wday = new Date(d + "T12:00:00").toLocaleString("en", { weekday: "short" });
        if (!r.wakeTime && !r.bedTime && (r.sleep == null || r.sleep === "")) return "";
        return `<span class="slp-wchip${d === activeDay ? " on" : ""}"><b>${wday}</b>${r.wakeTime ? ` ☀️${esc(r.wakeTime)}` : ""}${r.bedTime ? ` 🌙${esc(r.bedTime)}` : ""}</span>`;
      })
      .filter(Boolean)
      .join("");
    return `<div class="slp-week">
      <div class="slp-week-head"><b>📊 Weekly Wake &amp; Sleep</b><small>${esc(avgH)}</small></div>
      <svg viewBox="0 0 ${W} ${H}" class="slp-week-svg" role="img" aria-label="Weekly sleep hours chart">${grid}${bars}</svg>
      ${timeChips ? `<div class="slp-wchips">${timeChips}</div>` : ""}
    </div>`;
  };
  const jSleepGauge = (j) => {
    const val = j.sleep != null && j.sleep !== "" ? Math.max(0, Math.min(12, +j.sleep)) : null,
      q = sleepQuality(val),
      cx = 140,
      cy = 132,
      R = 84,
      ptAt = (rad, radius = R) => [cx + radius * Math.cos(rad), cy - radius * Math.sin(rad)];
    const arcs = SLEEP_Q.map((seg) => {
      const [x0, y0] = ptAt(seg.a0),
        [x1, y1] = ptAt(seg.a1),
        active = q && q.lbl === seg.lbl;
      const midA = (seg.a0 + seg.a1) / 2,
        [lx, ly] = ptAt(midA, R + 27);
      return `<path class="slp-arc-seg" d="M${x0.toFixed(1)},${y0.toFixed(1)} A${R},${R} 0 0 1 ${x1.toFixed(1)},${y1.toFixed(1)}" fill="none" stroke="${seg.color}" stroke-width="${active ? 22 : 17}" stroke-linecap="butt" opacity="${q && !active ? 0.38 : 0.92}" onclick="event.stopPropagation();JN.sleepSet(${seg.preset})"/>
        <text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="${active ? "800" : "700"}" fill="${active ? seg.color : "#6a5c7a"}" style="cursor:pointer" onclick="event.stopPropagation();JN.sleepSet(${seg.preset})">${seg.lbl}</text>`;
    }).join("");
    const ticks = [0, 3, 6, 9, 12].map((h) => {
      const a = Math.PI - (h / 12) * Math.PI,
        [tx, ty] = ptAt(a, R - 18),
        [bx0, by0] = ptAt(a, R - 10),
        [bx1, by1] = ptAt(a, R + 10);
      return `<line x1="${bx0.toFixed(1)}" y1="${by0.toFixed(1)}" x2="${bx1.toFixed(1)}" y2="${by1.toFixed(1)}" stroke="rgba(255,255,255,0.85)" stroke-width="1.6"/>
        <text x="${tx.toFixed(1)}" y="${(ty + 3).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#847594">${h}h</text>`;
    }).join("");
    const shownVal = val ?? 0,
      theta = Math.PI - (shownVal / 12) * Math.PI,
      [kx, ky] = ptAt(theta, R),
      [nx, ny] = ptAt(theta, R - 14);
    const weekDays = jWeekDays(jd);
    return `<div class="q-card" style="--qc:${q ? q.color : "#6e7de6"};display:block;cursor:default;margin-bottom:7px">
      <div class="q-title">🌙 Wake &amp; Sleep Log <span style="margin-left:auto;font-size:12px;color:${q ? q.color : "#7c6d84"}">${val != null ? `${val}h · ${q.lbl}` : "Tap arc or log time"}</span></div>
      <div class="slp-wake-bar">
        <button type="button" class="g-btn sm slp-btn-up" onclick="JN.markUp()">☀️ I'm up${j.wakeTime ? ` · ${esc(j.wakeTime)}` : ""}</button>
        <button type="button" class="g-btn sm slp-btn-bed" onclick="JN.markBed()">🌙 Going to bed${j.bedTime ? ` · ${esc(j.bedTime)}` : ""}</button>
      </div>
      <div class="slp-time-inputs">
        <label><span>Wake time</span><input type="time" value="${esc(j.wakeTime || "")}" onchange="JN.setSleepTime('wakeTime',this.value)"></label>
        <label><span>Bedtime</span><input type="time" value="${esc(j.bedTime || "")}" onchange="JN.setSleepTime('bedTime',this.value)"></label>
        ${j.wakeTime || j.bedTime ? `<button type="button" class="s" onclick="JN.clearSleepTimes()" title="Clear recorded times">Clear</button>` : ""}
      </div>
      <div class="slp-wrap">
        <svg id="slp-gauge" class="slp-svg" viewBox="0 0 280 154" role="slider" aria-label="Sleep hours" aria-valuemin="0" aria-valuemax="12" aria-valuenow="${val ?? 0}"
             onpointerdown="JN.sleepPtr(event)" onpointermove="if(event.buttons===1)JN.sleepPtr(event)">
          ${arcs}
          ${ticks}
          ${val != null ? `<line x1="${cx}" y1="${cy}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="${q.color}" stroke-width="3" stroke-linecap="round"/><circle cx="${kx.toFixed(1)}" cy="${ky.toFixed(1)}" r="7.5" fill="#fff" stroke="${q.color}" stroke-width="3"/>` : ""}
          <circle cx="${cx}" cy="${cy}" r="5.5" fill="#fff" stroke="#8f6fe0" stroke-width="2.5"/>
          <text id="slp-readout" x="${cx}" y="${cy - 18}" text-anchor="middle" font-size="22" font-weight="800" fill="#2f2a5a" style="font-variant-numeric:tabular-nums">${val != null ? `${val}h` : "—"}</text>
          <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${q ? q.color : "#847594"}">${q ? q.lbl : "Drag or tap arc"}</text>
        </svg>
        <div class="slp-ctrl">
          <button type="button" class="g-btn sm" onclick="JN.sleepStep(-0.5)">−0.5h</button>
          <div class="slp-qchips">${SLEEP_Q.map((seg) => `<button type="button" class="g-btn sm ${q && q.lbl === seg.lbl ? "pri" : ""}" onclick="JN.sleepSet(${seg.preset})">${seg.lbl}</button>`).join("")}</div>
          <button type="button" class="g-btn sm" onclick="JN.sleepStep(0.5)">+0.5h</button>
        </div>
      </div>
      ${jSleepWeekChart(weekDays, jd)}
    </div>`;
  };
  const vJrnWeekGraph = (d) => {
    const days = jWeekDays(d),
      en = jLineSvg(days, d, "energy", 1, 4, [[1, "Lo"], [2, "St"], [3, "Gd"], [4, "Hi"]], (v) => ENERGY_LBL[v] || v),
      st = jLineSvg(days, d, "stress", 0, 10, [[0, "0"], [5, "5"], [10, "10"]]),
      pn = jLineSvg(days, d, "pain", 0, 10, [[0, "0"], [5, "5"], [10, "10"]]);
    return `<div class="q-card jt-week-card" style="--qc:#8f6fe0;display:block;cursor:default"><div class="jt-head"><b>📊 Weekly Morning vs Night</b><small>${days[0].slice(5)} → ${days[6].slice(5)}</small></div><div class="jt-legend"><span><i style="background:#e5962c"></i>☀️ Morning</span><span><i class="dash" style="border-color:#7d63d8"></i>🌙 Night</span></div><div class="jt-grid"><div class="jt-mini"><div class="jt-mini-h"><b>⚡ Energy</b><small>☀️ ${en.amAvg} · 🌙 ${en.pmAvg}</small></div>${en.svg}</div><div class="jt-mini"><div class="jt-mini-h"><b>😰 Stress</b><small>☀️ ${st.amAvg} · 🌙 ${st.pmAvg}</small></div>${st.svg}</div><div class="jt-mini"><div class="jt-mini-h"><b>🩹 Pain</b><small>☀️ ${pn.amAvg} · 🌙 ${pn.pmAvg}</small></div>${pn.svg}</div></div></div>`;
  };
  const jf = (j, s, k, l, r, fbKey) =>
    `<div class="q-card" style="--qc:#8f6fe0;display:block;cursor:default;margin-bottom:7px"><div class=q-title>${l}</div><textarea rows=${r || 2} oninput="JN.t('${s}','${k}',this.value)">${esc((j[s] || {})[k] ?? (fbKey ? (j[s] || {})[fbKey] : ""))}</textarea></div>`;
  const vJrn = () => {
    const j = S.jr[jd] || {},
      af = pick([...S.affs, ...AF], jd, j.ao),
      feels = Array.isArray(j.feel) ? j.feel : [];
    return (
      `<div class="q-top" style="border-color:#ff9ec7"><div class=q-top-row><b style="font-family:inherit">📓 Journal</b><small>${jd}</small></div><div class=row style="margin-top:6px"><button class="g-btn sm" onclick="JN.day(-1)">◀</button><input type=date value="${jd}" onchange="JN.set(this.value)" style="flex:1;max-width:170px"><button class="g-btn sm" onclick="JN.day(1)">▶</button></div></div>` +
      `<div class="g-seg"><button class="${jt == "am" ? "on" : ""}" onclick="JN.tab('am')">☀️ Morning</button><button class="${jt == "pm" ? "on" : ""}" onclick="JN.tab('pm')">🌙 Night</button></div>` +
      `<div class="q-card" style="--qc:#4b8bb3;display:block;cursor:default"><div class=q-title>🌤 Weather &amp; 🐈 Mood</div><div class="g-chips">${WX.map((w, i) => `<button class="g-btn sm ${j.wx === i ? "gold" : ""}" onclick="JN.wx(${i})">${w}</button>`).join("")}</div><div class=row style="margin-top:6px"><label class=g-sub>🌡 Temp (°C)<input type=number value="${j.temp ?? ""}" onchange="JN.f('temp',this.value)" style="max-width:90px"></label><div class=cats>${[0, 1, 2, 3, 4].map((m) => `<button class="cat ${j.mood === m ? "on" : ""}" onclick="JN.mood(${m})" aria-label="${MN[m]}">${cat(m)}</button>`).join("")}</div></div></div>` +
      jSleepGauge(j) +
      (jt == "am"
        ? `<div class="q-card" style="--qc:#ff9ec7;display:block;cursor:default;text-align:center"><div class=q-title>Affirmation of the day</div><div style="font-size:22px;font-weight:700;color:var(--r)">${esc(af)}</div><button class="g-btn sm" onclick="JN.shuf()">🔀 Another</button></div><details class="g-more"><summary>My affirmations</summary>${S.affs.map((a, i) => `<div class=row><span>${esc(a)}</span><button class="q-ico del" onclick="JN.adel(${i})">✕</button></div>`).join("")}<div class=row><input id=afn placeholder="Write your own affirmation"><button class="g-btn sm" onclick="JN.aadd()">Add</button></div></details>` +
          jCheckCard(jd, "am", feels) +
          jf(j, "am", "int", "Today's intention") +
          jf(j, "am", "goal", "Top goal today")
        : jCheckCard(jd, "pm", feels) +
          jf(j, "pm", "day", "How's your day?", 3, "well") +
          jf(j, "pm", "win", "A win I'm celebrating") +
          jf(j, "pm", "les", "A lesson I learned") +
          `<button class="g-btn sm" onclick="JN.tolog()" style="margin-bottom:7px">📚 Add lesson to my Logs</button>` +
          jf(j, "pm", "ref", "Reflection", 3)) +
      vJrnWeekGraph(jd)
    );
  };
  window.JN = {
    day: (n) => {
      jd = dayoff(jd, n);
      R();
    },
    set: (x) => {
      jd = x || td();
      R();
    },
    tab: (k) => {
      jt = k;
      R();
    },
    f: (k, x) => {
      (S.jr[jd] = S.jr[jd] || {})[k] = x;
      save();
    },
    chk: (slot, k, x) => {
      const j = (S.jr[jd] = S.jr[jd] || {});
      j[slot] = j[slot] || {};
      j[slot][k] = x;
      if (slot === "am") j[k] = x;
      save();
      R();
    },
    sleepSet: (h) => {
      const j = (S.jr[jd] = S.jr[jd] || {});
      const vNum = Math.max(0, Math.min(12, Math.round(+h * 2) / 2));
      j.sleep = vNum;
      save();
      R();
    },
    sleepStep: (dh) => {
      const cur = (S.jr[jd] || {}).sleep;
      const base = cur != null && cur !== "" ? +cur : 7;
      JN.sleepSet(base + dh);
    },
    sleepPtr: (e) => {
      const svg = document.getElementById("slp-gauge");
      if (!svg) return;
      const r = svg.getBoundingClientRect();
      const sx = ((e.clientX - r.left) / r.width) * 280;
      const sy = ((e.clientY - r.top) / r.height) * 154;
      const dx = sx - 140;
      const dy = 132 - sy;
      if (dy < -18) return;
      let a = Math.atan2(Math.max(0, dy), dx);
      a = Math.max(0, Math.min(Math.PI, a));
      const hrs = Math.round(((Math.PI - a) / Math.PI) * 12 * 2) / 2;
      JN.sleepSet(hrs);
    },
    markUp: () => {
      const j = (S.jr[jd] = S.jr[jd] || {});
      j.wakeTime = nowHHMM();
      const prevBed = (S.jr[dayoff(jd, -1)] || {}).bedTime;
      const sameDayBed = j.bedTime && parseHHMM(j.bedTime) < parseHHMM(j.wakeTime) ? j.bedTime : "";
      const bed = sameDayBed || prevBed;
      if (bed) {
        const hrs = calcSleepHrs(bed, j.wakeTime);
        if (hrs != null) j.sleep = hrs;
      }
      save();
      R();
    },
    markBed: () => {
      const j = (S.jr[jd] = S.jr[jd] || {});
      j.bedTime = nowHHMM();
      const nextDay = dayoff(jd, 1);
      const nextJ = (S.jr || {})[nextDay];
      if (nextJ && nextJ.wakeTime && (nextJ.sleep == null || nextJ.sleep === "")) {
        const hrs = calcSleepHrs(j.bedTime, nextJ.wakeTime);
        if (hrs != null) nextJ.sleep = hrs;
      }
      save();
      R();
    },
    setSleepTime: (field, val) => {
      const j = (S.jr[jd] = S.jr[jd] || {});
      j[field] = val || "";
      if (field === "wakeTime" && j.wakeTime) {
        const prevBed = (S.jr[dayoff(jd, -1)] || {}).bedTime;
        const sameDayBed = j.bedTime && parseHHMM(j.bedTime) < parseHHMM(j.wakeTime) ? j.bedTime : "";
        const bed = sameDayBed || prevBed;
        if (bed) {
          const hrs = calcSleepHrs(bed, j.wakeTime);
          if (hrs != null) j.sleep = hrs;
        }
      } else if (field === "bedTime" && j.bedTime) {
        const nextDay = dayoff(jd, 1);
        const nextJ = (S.jr || {})[nextDay];
        if (nextJ && nextJ.wakeTime) {
          const hrs = calcSleepHrs(j.bedTime, nextJ.wakeTime);
          if (hrs != null) nextJ.sleep = hrs;
        } else if (j.wakeTime && parseHHMM(j.bedTime) < parseHHMM(j.wakeTime)) {
          const hrs = calcSleepHrs(j.bedTime, j.wakeTime);
          if (hrs != null) j.sleep = hrs;
        }
      }
      save();
      R();
    },
    clearSleepTimes: () => {
      const j = (S.jr[jd] = S.jr[jd] || {});
      delete j.wakeTime;
      delete j.bedTime;
      save();
      R();
    },
    feel: (tag) => {
      const j = (S.jr[jd] = S.jr[jd] || {});
      j.feel = Array.isArray(j.feel) ? j.feel : [];
      const idx = j.feel.indexOf(tag);
      if (idx >= 0) j.feel.splice(idx, 1);
      else j.feel.push(tag);
      save();
      R();
    },
    wx: (i) => {
      const j = (S.jr[jd] = S.jr[jd] || {});
      j.wx = j.wx === i ? null : i;
      save();
      R();
    },
    mood: (m) => {
      const j = (S.jr[jd] = S.jr[jd] || {});
      j.mood = j.mood === m ? null : m;
      save();
      R();
    },
    t: (s, k, x) => {
      const j = (S.jr[jd] = S.jr[jd] || {});
      (j[s] = j[s] || {})[k] = x;
      save();
    },
    shuf: () => {
      const j = (S.jr[jd] = S.jr[jd] || {});
      j.ao = (j.ao || 0) + 1;
      save();
      R();
    },
    aadd: () => {
      const a = v("afn").trim();
      if (a) {
        S.affs.push(a);
        save();
        R();
      }
    },
    adel: (i) => {
      S.affs.splice(i, 1);
      save();
      R();
    },
    tolog: () => {
      const t = ((S.jr[jd] || {}).pm || {}).les?.trim();
      if (t && !S.lg.lessons.some((l) => l.t == t && l.d == jd)) {
        S.lg.lessons.push({ id: id(), d: jd, t });
        xp(3);
        save();
        R();
      }
    },
  };

  /* ================= LOGS (books + lessons) ================= */
  let lt = "b";
  const BS = ["📖 Reading", "✅ Finished", "🔖 Want to read"];
  const vLog = () =>
    `<div class=tabs><button class="${lt == "b" ? "on" : ""}" onclick="LG.tab('b')">📚 Book logs</button><button class="${lt == "l" ? "on" : ""}" onclick="LG.tab('l')">💡 Lessons learnt</button></div>` +
    (lt == "b"
      ? `<input id=lbt placeholder="Book title"><div class=row><input id=lba placeholder="Author"><select id=lbs style="max-width:140px">${BS.map((s, i) => `<option value=${i}>${s}</option>`).join("")}</select></div><button style="width:100%" onclick="LG.badd()">Add book</button>` +
        [...S.lg.books]
          .reverse()
          .map(
            (b) =>
              `<div class=card><div class=row><b>${esc(b.t)}</b><button class=s onclick="LG.bdel('${b.id}')">${dc == b.id ? "Delete?" : "✕"}</button></div><small>${esc(b.a)} · added ${b.d}</small><div class=row><button class=s onclick="LG.bnext('${b.id}')">${BS[b.s]}</button><select onchange="LG.bset('${b.id}','r',+this.value)">${[0, 1, 2, 3, 4, 5].map((n) => `<option value=${n} ${n == b.r ? "selected" : ""}>${n ? "★".repeat(n) : "No rating"}</option>`).join("")}</select></div><textarea rows=2 placeholder="Notes…" onchange="LG.bset('${b.id}','n',this.value)">${esc(b.n)}</textarea></div>`,
          )
          .join("")
      : `<textarea id=llt rows=3 placeholder="What did I learn?"></textarea><button style="width:100%" onclick="LG.ladd()">Add lesson</button>` +
        [...S.lg.lessons]
          .reverse()
          .map(
            (l) =>
              `<div class=card><div class=row><small>${l.d}</small><button class=s onclick="LG.ldel('${l.id}')">${dc == l.id ? "Delete?" : "✕"}</button></div>${esc(l.t)}</div>`,
          )
          .join(""));
  window.LG = {
    tab: (k) => {
      lt = k;
      R();
    },
    badd: () => {
      const t = v("lbt").trim();
      if (t) {
        S.lg.books.push({
          id: id(),
          t,
          a: v("lba"),
          s: +v("lbs"),
          r: 0,
          n: "",
          d: td(),
        });
        xp(3);
        save();
        R();
      }
    },
    bset: (i, f, x) => {
      S.lg.books.find((b) => b.id == i)[f] = x;
      save();
      if (f == "r") R();
    },
    bnext: (i) => {
      const b = S.lg.books.find((y) => y.id == i);
      b.s = (b.s + 1) % 3;
      if (b.s == 1) xp(10);
      save();
      R();
    },
    bdel: (i) => {
      if (sure(i)) {
        S.lg.books = S.lg.books.filter((b) => b.id != i);
        save();
        R();
      }
    },
    ladd: () => {
      const t = v("llt").trim();
      if (t) {
        S.lg.lessons.push({ id: id(), d: td(), t });
        xp(3);
        save();
        R();
      }
    },
    ldel: (i) => {
      if (sure(i)) {
        S.lg.lessons = S.lg.lessons.filter((l) => l.id != i);
        save();
        R();
      }
    },
  };

  /* ================= SETTINGS EXTRAS, EXPORT, CLEAN ================= */
  const vLinks = () =>
    `<h4>🔗 Habit links</h4><div class=card><label class=fl>Daily spending budget (skips Bills, Groceries, Health, Transport). 0 = off<input id=lkb type=number min=0 value="${S.link.bud}"></label><label class=fl>Focus sessions needed for “Read & study”<input id=lkf type=number min=1 value="${S.link.focus}"></label><button style="width:100%;margin-top:6px" onclick="LK.save()">Save links</button><small>Linked habits tick themselves from your meals, food goals, water, focus timer, money, journal and routines. Today's “under budget” habit ticks after 8 PM.</small></div><button style="width:100%" onclick="LK.export()">⬇ Export all data to Excel</button><button class=s style="margin-top:6px" onclick="LK.export(1)">Export, then clean old data</button><button class=s style="margin-top:6px" onclick="LK.arch()">🗄 Download archived history (.json)</button><small>When your data gets too big, the oldest days are saved to a private archive in your account (sign-in needed) before they are removed from the app.</small><h4>🧹 Data cleanup</h4><div class=card><b>Remove old completed history</b><div class=g-sub>Delete completed tasks and habit check-ins older than six months. Active tasks and habit setup stay.</div><button style="width:100%;margin-top:6px" onclick="LK.cleanSixMonths()">Delete old history</button></div><div class=card><b>Reset trackers</b><div class=g-sub>Download an Excel workbook with a separate tab for each tracker, then clear tracker entries and custom tracker setup. Profile, settings, and vision boards stay.</div><button style="width:100%;margin-top:6px" onclick="LK.resetTrackers()">⬇ Export, then reset trackers</button></div><div class=card><b>Delete everything</b><div class=g-sub>Clear all app data, including vision-board pictures, from this device and Firebase. This cannot be undone.</div><button class=s style="width:100%;margin-top:6px" onclick="LK.deleteAll()">Delete all app data</button></div>`;
  const flat = (o, p) =>
    Object.fromEntries(Object.entries(o || {}).map(([k, x]) => [p + k, x]));
  const lib = () =>
    window.XLSX
      ? Promise.resolve()
      : new Promise((ok, no) => {
          const s = document.createElement("script");
          s.src =
            "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
          s.onload = ok;
          s.onerror = no;
          document.head.append(s);
        });
  const cut = (keep) => {
    const lim = ago(keep);
    let n = 0;
    ["hl", "jr", "plan", "notes", "mj", "water", "focus", "tdn", "rtl"].forEach(
      (k) => {
        const o = S[k];
        if (o)
          Object.keys(o).forEach((x) => {
            if (x.slice(0, 10) < lim) {
              delete o[x];
              n++;
            }
          });
      },
    );
    [
      ["food", "d"],
      ["money", "d"],
      ["doneTasks", "completedDate"],
      ["rules", "d"],
    ].forEach(([k, f]) => {
      const a = S[k] || [],
        b = a.filter((x) => (x[f] || "9") >= lim);
      n += a.length - b.length;
      S[k] = b;
    });
    ["j", "m"].forEach((k) => {
      const a = S.books[k] || [],
        b = a.filter((x) => (x.d || "9") >= lim);
      n += a.length - b.length;
      S.books[k] = b;
    });
    S.food.forEach((x) => {
      if (x.img && x.d < ago(14)) x.img = "";
    });
    return n;
  };
  const trimLogs = () =>
    ["books", "lessons"].forEach((k) => {
      const a = S.lg[k].sort((p, q) => ((p.d || "") < (q.d || "") ? -1 : 1));
      a.splice(0, Math.ceil(a.length * 0.25));
    });
  const cleanup = () => {
    const tgt = CAP * 0.6;
    let n = cut(90); // 1) keep 3 months of journal/schedule/habits
    for (let i = 0; i < 4 && bytes() > tgt; i++) trimLogs(); // 2) logs only if 3 months still doesn't fit
    for (const k of [60, 30, 14, 7]) if (bytes() > tgt) n += cut(k); // 3) last resort
    S.lastClean = Date.now();
    return n;
  };
  async function exportX(clean) {
    try {
      await lib();
      const W = XLSX.utils.book_new(),
        add = (n, r) =>
          XLSX.utils.book_append_sheet(
            W,
            r.length
              ? XLSX.utils.json_to_sheet(r)
              : XLSX.utils.aoa_to_sheet([["No entries"]]),
            n,
          ),
        hn = Object.fromEntries((S.habits || []).map((h) => [h.id, h.n]));
      add(
        "Habits",
        Object.keys(S.hl || {})
          .filter((k) => S.hl[k])
          .sort()
          .map((k) => ({
            date: k.slice(0, 10),
            habit: hn[k.slice(10)] || k.slice(10),
          })),
      );
      add(
        "Journal",
        Object.entries(S.jr)
          .sort()
          .map(([d, j]) => ({
            date: d,
            weather: j.wx != null ? WX[j.wx] : "",
            temp: j.temp ?? "",
            mood: j.mood != null ? MN[j.mood] : "",
            energy: j.energy ?? "",
            stress: j.stress ?? "",
            pain: j.pain ?? "",
            feelings: Array.isArray(j.feel) ? j.feel.join(", ") : "",
            ...flat(j.am, "am_"),
            ...flat(j.pm, "pm_"),
          })),
      );
      add(
        "Schedule",
        Object.entries(S.plan)
          .sort()
          .map(([d, p]) => ({
            date: d,
            schedule: Object.entries(p.s || {})
              .filter((x) => x[1])
              .map(([h, t]) => h + ":00 " + t)
              .join("; "),
            priorities: (p.pri || [])
              .map((x) => x.t)
              .filter(Boolean)
              .join("; "),
            goal: p.g || "",
            notes: p.n || "",
          })),
      );
      add(
        "Food",
        (S.food || []).map(({ img, ...x }) => x),
      );
      add("Money", S.money || []);
      add(
        "Bills & Payoff",
        (S.bills || []).map(({ history, ...b }) => ({
          ...b,
          payments: (history || []).length,
        })),
      );
      add(
        "Tasks",
        (S.tasks || []).map((task) => ({
          id: task.id,
          name: task.n,
          category: task.cat,
          notes: task.no,
          planned: task.pl,
          deadline: task.dl,
          start: task.tstart,
          end: task.tend,
          repeat: task.rp,
          effort: task.ef,
          importance: task.im,
        })),
      );
      add(
        "Done tasks",
        (S.doneTasks || []).map((x) => ({
          date: x.completedDate,
          task: x.task?.n || "",
          points: x.points,
          details: JSON.stringify(x.task || {}),
        })),
      );
      add(
        "Brain dump",
        Object.entries(S.brainDump?.days || {})
          .sort()
          .map(([date, day]) => ({
            date,
            notes: day?.notes || "",
            bullets: (day?.bullets || [])
              .map((b) => `${b.done ? "[x]" : "[ ]"} ${b.text}`)
              .join("\n"),
          })),
      );
      add(
        "Brain dump post-its",
        Object.entries(S.brainDump?.postits || {}).flatMap(([bucket, items]) =>
          (items || []).map((item) => ({
            postit: bucket,
            date: item.d || "",
            text: item.text || "",
            done: !!item.done,
            taskId: item.taskId || "",
          })),
        ),
      );
      add(
        "Habit setup",
        (S.habits || []).map((habit) => ({ id: habit.id, name: habit.n })),
      );
      add(
        "Gym quests",
        (S.gym?.quests || []).map((quest) => ({
          id: quest.id,
          title: quest.title,
          detail: quest.detail,
          doneDates: JSON.stringify(quest.doneDates || {}),
          skippedDates: JSON.stringify(quest.skippedDates || {}),
        })),
      );
      add("Gym logs", S.gym?.recentLogs || []);
      add(
        "Water",
        Object.entries(S.water || {})
          .sort()
          .map(([date, glasses]) => ({ date, glasses })),
      );
      add(
        "Focus",
        Object.entries(S.focus || {})
          .sort()
          .map(([date, sessions]) => ({ date, sessions })),
      );
      add("Book logs", S.lg.books);
      add("Lessons", S.lg.lessons);
      add(
        "Detox",
        (S.det || []).map(({ img, tg = [], ...x }) => ({ ...x, tags: tg.join(", ") })),
      );
      add(
        "Routines",
        ["m", "n", "o"].flatMap((key) =>
          (S.rt?.[key] || []).map((item) => ({
            section: key,
            id: item.id,
            text: item.t,
          })),
        ),
      );
      add(
        "Routine ticks",
        Object.entries(S.rtl || {}).map(([key, checked]) => ({
          date: key.slice(0, 10),
          routine: key.slice(10),
          checked: !!checked,
        })),
      );
      add("Rewards", S.rewards || []);
      add("Reward claims", S.claimedRewards || []);
      add(
        "TV",
        (S.tv || []).map(({ img, ...item }) => item),
      );
      add("Music", S.radio || []);
      add("Calendar repeats", S.calRep || []);
      add("Period cycles", S.period?.cycles || []);
      add(
        "Period daily",
        Object.entries(S.period?.daily || {}).map(([date, info]) => ({
          date,
          details: JSON.stringify(info),
        })),
      );
      const visionRows = (mode) =>
        Object.entries(S.visionBoards?.[mode] || {}).flatMap(
          ([period, pictures]) =>
            (pictures || []).map((picture, index) => ({
              period,
              slot: index + 1,
              label: picture.label,
              hasPicture: !!picture.src,
            })),
        );
      add("Vision monthly", visionRows("monthly"));
      add("Vision yearly", visionRows("yearly"));
      XLSX.writeFile(W, `wonderland-${td()}.xlsx`);
    } catch (error) {
      console.error("Excel export failed:", error);
      alert(`Could not create the Excel export: ${error.message}`);
      return false;
    }
    if (clean) {
      const before = bytes(),
        n = cleanup();
      save();
      R();
      alert(
        `Exported, then removed ${n} old entries.\nData size: ${(before / 1024).toFixed(0)} KB → ${(bytes() / 1024).toFixed(0)} KB.`,
      );
    }
    return true;
  }
  const monthsBefore = (months) => {
    const date = new Date(),
      day = date.getDate();
    date.setDate(1);
    date.setMonth(date.getMonth() - months);
    date.setDate(
      Math.min(day, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()),
    );
    return td(date);
  };
  const filterArchivedHistory = (data, cutoff) => {
    let removed = 0;
    if (data.hl && !Array.isArray(data.hl)) {
      Object.keys(data.hl).forEach((key) => {
        if (key.slice(0, 10) < cutoff) {
          delete data.hl[key];
          removed++;
        }
      });
      if (!Object.keys(data.hl).length) delete data.hl;
    }
    if (Array.isArray(data.doneTasks)) {
      const before = data.doneTasks.length;
      data.doneTasks = data.doneTasks.filter(
        (task) => !task.completedDate || task.completedDate >= cutoff,
      );
      removed += before - data.doneTasks.length;
      if (!data.doneTasks.length) delete data.doneTasks;
    }
    if (data.tdn && !Array.isArray(data.tdn)) {
      Object.keys(data.tdn).forEach((date) => {
        if (date < cutoff) delete data.tdn[date];
      });
      if (!Object.keys(data.tdn).length) delete data.tdn;
    }
    return removed;
  };
  const clearPendingArchive = (targetUid, cutoff = null) => {
    if (!targetUid) return;
    const queueKey = KEY + "_arch",
      queue = JSON.parse(localStorage[queueKey] || "[]");
    if (!Array.isArray(queue))
      throw new Error("The pending archive queue is not valid.");
    const kept = [];
    queue.forEach((item) => {
      if (item.uid !== targetUid) {
        kept.push(item);
        return;
      }
      if (cutoff) {
        filterArchivedHistory(item.a || {}, cutoff);
        if (Object.keys(item.a || {}).length) kept.push(item);
      }
    });
    localStorage[queueKey] = JSON.stringify(kept);
  };
  const clearCloudArchive = async (targetUid) => {
    if (!targetUid || !fb) return;
    const snapshot = await fb.s.getDocs(
      fb.s.collection(fb.db, "users", targetUid, "archive"),
    );
    for (let i = 0; i < snapshot.docs.length; i += 400) {
      const batch = fb.s.writeBatch(fb.db);
      snapshot.docs
        .slice(i, i + 400)
        .forEach((document) => batch.delete(document.ref));
      await batch.commit();
    }
  };
  const cleanCloudArchiveHistory = async (targetUid, cutoff) => {
    if (!targetUid || !fb) return 0;
    const snapshot = await fb.s.getDocs(
      fb.s.collection(fb.db, "users", targetUid, "archive"),
    );
    let removed = 0;
    for (const document of snapshot.docs) {
      const record = document.data();
      let data;
      try {
        data = JSON.parse(record.json || "{}");
      } catch (error) {
        throw new Error(`Could not read archived data ${document.id}: ${error.message}`);
      }
      const count = filterArchivedHistory(data, cutoff);
      if (!count) continue;
      removed += count;
      if (Object.keys(data).length)
        await fb.s.setDoc(document.ref, {
          ...record,
          json: JSON.stringify(data),
        });
      else await fb.s.deleteDoc(document.ref);
    }
    return removed;
  };
  const saveReset = async () => {
    save();
    R();
    if (!persistLocal()) return false;
    if (!uid || !fb) return true;
    clearTimeout(tm);
    return push();
  };
  const blankState = () => JSON.parse(JSON.stringify(D));
  const accountArchiveUid = () => uid || S.uid || null;
  let dis = 0;
  window.LK = {
    arch: async () => {
      if (!uid || !fb) return alert("Sign in first to download your archive.");
      try {
        await flushArchive();
        const snap = await fb.s.getDocs(
            fb.s.collection(fb.db, "users", uid, "archive"),
          ),
          chunks = snap.docs
            .map((d) => ({ saved: new Date(d.data().t).toISOString(), data: JSON.parse(d.data().json || "{}") }))
            .sort((p, q) => (p.saved < q.saved ? -1 : 1));
        if (!chunks.length) return alert("Nothing has been archived yet.");
        const u = URL.createObjectURL(
            new Blob([JSON.stringify({ account: acct, chunks }, null, 1)], { type: "application/json" }),
          ),
          l = document.createElement("a");
        l.href = u;
        l.download = "wonderland-archive-" + td() + ".json";
        l.click();
        setTimeout(() => URL.revokeObjectURL(u), 3000);
      } catch (e) {
        alert("Could not read the archive: " + e.message);
      }
    },
    save: () => {
      S.link = { bud: +v("lkb") || 0, focus: Math.max(1, +v("lkf") || 2) };
      save();
      R();
    },
    export: exportX,
    cleanSixMonths: async () => {
      const cutoff = monthsBefore(6);
      if (
        !confirm(
          `Delete completed-task records and habit check-ins before ${cutoff}? Active tasks and habit setup will stay.`,
        )
      )
        return;
      const targetUid = uid,
        ownerUid = accountArchiveUid();
      try {
        clearPendingArchive(ownerUid, cutoff);
        const archivedRemoved = await cleanCloudArchiveHistory(
          targetUid,
          cutoff,
        );
        const oldTasks = (S.doneTasks || []).filter(
            (task) =>
              task.completedDate && task.completedDate < cutoff,
          ).length,
          oldHabits = Object.keys(S.hl || {}).filter(
            (key) => key.slice(0, 10) < cutoff,
          );
        S.doneTasks = (S.doneTasks || []).filter(
          (task) =>
            !task.completedDate || task.completedDate >= cutoff,
        );
        oldHabits.forEach((key) => delete S.hl[key]);
        Object.keys(S.tdn || {}).forEach((date) => {
          if (date < cutoff) delete S.tdn[date];
        });
        save();
        R();
        if (targetUid && fb) {
          clearTimeout(tm);
          if (!(await push()))
            throw new Error("The changes could not be synced to Firebase.");
        }
        alert(
          `Removed ${oldTasks} completed task records and ${oldHabits.length} habit check-ins older than six months.${archivedRemoved ? ` Also removed ${archivedRemoved} archived copies.` : ""}`,
        );
      } catch (error) {
        console.error("Old history cleanup failed:", error);
        alert(`Could not finish deleting old history: ${error.message}`);
      }
    },
    resetTrackers: async () => {
      if (
        !confirm(
          "Export all tracker data to Excel, then reset trackers and their history? Profile, settings, and all vision boards will be kept.",
        )
      )
        return;
      if (!(await exportX(false))) return;
      const targetUid = uid,
        ownerUid = accountArchiveUid();
      try {
        clearPendingArchive(ownerUid);
        await clearCloudArchive(targetUid);
        ensureVisionBoards();
        const settings = JSON.parse(
          JSON.stringify({
            prof: S.prof,
            pos: S.pos,
            size: S.size,
            labelPos: S.labelPos,
            labelFont: S.labelFont,
            labelHide: S.labelHide,
            guide: S.guide,
            reminder: S.reminder,
            goals: S.goals,
            timer: S.timer,
            storeLimit: S.storeLimit,
            link: S.link,
            period: {
              len: S.period?.len || 28,
              plen: S.period?.plen || 5,
              cycles: [],
              daily: {},
            },
            visionBoards: S.visionBoards,
          }),
        );
        S = { ...blankState(), ...settings };
        if (ownerUid) S.uid = ownerUid;
        S.t = Date.now();
        window.guard();
        if (!(await saveReset()) && targetUid && fb)
          throw new Error("The reset could not be synced to Firebase.");
        alert(
          ownerUid && !targetUid
            ? "Tracker data was exported and reset locally. Sign in to remove any archived cloud copies. Vision boards were kept."
            : "Tracker data was exported and reset. Vision boards were kept.",
        );
      } catch (error) {
        console.error("Tracker reset failed:", error);
        alert(
          `Tracker reset could not be completed: ${error.message}. Your Excel export was already created.`,
        );
      }
    },
    deleteAll: async () => {
      if (
        !confirm(
          "Permanently delete all app data, including vision-board pictures, from this device and Firebase? This cannot be undone.",
        )
      )
        return;
      const targetUid = uid;
      try {
        clearPendingArchive(targetUid || S.uid || null);
        S = blankState();
        if (targetUid) S.uid = targetUid;
        S.t = Date.now();
        visionBoardsDirty = true;
        S.visionBoardsPending = true;
        window.guard();
        if (!(await saveReset()) && targetUid && fb)
          throw new Error("The cleared data could not be synced to Firebase.");
        await clearCloudArchive(targetUid);
        localStorage.removeItem(KEY + "_guest");
        alert(
          targetUid && fb
            ? "All app data and archived records were deleted from this device and Firebase."
            : "All app data was deleted from this device. Sign in and repeat this action to delete any Firebase data.",
        );
      } catch (error) {
        console.error("Full data deletion failed:", error);
        alert(
          `Local app data was cleared, but cloud deletion may be incomplete: ${error.message}`,
        );
      }
    },
    dis: () => {
      dis = 1;
      banner();
    },
  };
  A.clean = () => exportX(1);
  function banner() {
    const pc = bytes() / CAP;
    let b = $("#sg");
    if (pc < 0.7 || (dis && pc < 0.95)) {
      b?.remove();
      return;
    }
    if (!b) {
      b = document.createElement("div");
      b.id = "sg";
      document.body.append(b);
    }
    b.innerHTML = `⚠ Storage is ${Math.round(pc * 100)}% full (${(bytes() / 1024).toFixed(0)} of ~${(CAP / 1024) | 0} KB). Export your data to Excel, then clean old entries to free space. <button class=s onclick="LK.export(1)">Export & clean</button> <button class=s onclick="LK.dis()">Later</button>`;
  }

  /* ================= WIRING ================= */
  const oo = A.open,
    V = {
      tree: ["🌳 Routine tree", vTree],
      det: ["🧹 Phone Detox Zone", vDet],
      book: ["📓 Journal", vJrn],
      mani: ["📚 Logs", vLog],
      set: ["⚙ Settings", () => vSet() + vLinks()],
    };
  A.open = (k) => {
    if (arr) return 0;
    const x = V[k];
    if (!x) return oo(k);
    if (k == "book") jd = td();
    return show(...x);
  };
  const pctMig = () => {
    if (S.pctm) return;
    S.pctm = 1;
    if (S.pos?.tree && !S.pos.trpct) S.pos.trpct = [...S.pos.tree];
  };
  window.guard = () => {
    try {
      pctMig();
      seed();
      syncH();
      drawTree();
      banner();
      applyPos();
    } catch (e) {
      console.log(e);
    }
  };
  guard();
  save(false); // do not stamp a new timestamp on page load, or local data overwrites the cloud
  setInterval(() => {
    seed();
    if (syncH()) save();
    drawTree();
  }, 60000);
})();