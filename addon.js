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
<g class="w" data-k="tree" data-b="0 0"><g class="f" onclick="A.open('tree')" role="button" tabindex="0" aria-label="Routine tree"><image href="assets/tree.png" x="304" y="368" width="68" height="104" preserveAspectRatio="xMidYMax meet"/><text class="lb" x="338" y="488" text-anchor="middle">Routine</text></g></g>
<g class="w" data-k="trpct" data-n="Tree %" data-b="0 0"><g class="f" onclick="A.open('tree')" role="button" tabindex="0" aria-label="Tree growth percentage"><rect x="308" y="493" width="60" height="19" rx="6" fill="transparent" stroke="none"/><text id="trp" class="pc" x="338" y="506" text-anchor="middle" font-size="10" fill="#fff" stroke="none" opacity=".85"></text></g></g>
<g class="w" data-k="det" data-b="0 0"><g class="f" onclick="A.open('det')" role="button" tabindex="0" aria-label="Phone detox zone"><image href="assets/broom.png" x="26" y="384" width="64" height="92" preserveAspectRatio="xMidYMax meet"/><text class="lb" x="58" y="488" text-anchor="middle">Detox</text></g></g>`,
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
          ({ x, state }) => {
            const doneToday = rtOn(x.id);
            const actual = (S.rtlTime && S.rtlTime[td() + x.id]) || "";
            return `<div class="rt-item rt-tl ${state}"><div class=rt-line><input class=rt-time type=time lang=en-GB value="${esc(x.time || "")}" onchange="RT.time('${k}','${x.id}',this.value)" aria-label="Target time for ${esc(x.t)}"><span class=rt-name style="${doneToday ? "text-decoration:line-through;opacity:.7" : ""}">${esc(x.t)}${state === "is-now" && !doneToday ? '<span class="rt-now-tag">● Now</span>' : ""}${doneToday && actual ? `<small class="rt-actual">✓ ${esc(actual)}</small>` : ""}</span><input type=checkbox ${doneToday ? "checked" : ""} onchange="RT.tk('${x.id}')" aria-label="Complete ${esc(x.t)}"><button class=s onclick="RT.del('${k}','${x.id}')" aria-label="Delete routine item">${dc == x.id ? "?" : "✕"}</button></div>${k == "o" ? `<details class=rt-note-editor><summary id=rs_${x.id}>${x.no ? "📝 Edit note" : "📝 Add note"}</summary><textarea rows=2 placeholder="Add a note" onchange="RT.note('${k}','${x.id}',this.value)">${esc(x.no || "")}</textarea></details><div id=rn_${x.id} class=rt-note-preview ${x.no ? "" : "hidden"}>${esc(x.no || "")}</div>` : ""}</div>`;
          },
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
      const key = td() + i;
      S.rtl[key] = !S.rtl[key];
      S.rtlTime = S.rtlTime || {};
      if (S.rtl[key]) {
        const now = new Date();
        S.rtlTime[key] = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
        xp(2);
      } else {
        delete S.rtlTime[key];
      }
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
      ago2 = -dd(x.l),
      lastShort = x.l ? (ago2 === 0 ? "Today" : `${ago2}d ago`) : "Not yet",
      lastTitle = x.l ? `Last done ${ago2 ? ago2 + " days ago" : "today"} (${fdate(x.l)})` : "Never done yet";
    return (
      `<div class="tc dx-card ${ed ? "wide" : ""}" style="border-top-color:var(--r)">` +
      `${x.img ? `<img class="dx-card-img" src="${esc(x.img)}" alt="">` : ""}` +
      `<div class="dx-card-top"><b class="dx-card-title">${esc(x.n)}</b><span class="dx-card-min">${x.m}m</span></div>` +
      (x.tg.length ? `<div class="tags dx-tags">${x.tg.map((t) => `<em style="background:${tcol(t)}26;color:${tcol(t)}">${esc(t)}</em>`).join("")}</div>` : "") +
      `<div class="dx-card-meta" title="${esc(lastTitle)}"><span class="dx-cnt">✓ ${x.c}×</span><span class="dx-last">${esc(lastShort)}</span></div>` +
      `<div class="row dx-card-acts"><button type="button" class="dx-done-btn" onclick="DX.done('${x.id}')">✓ Done</button><span class="dx-ico-grp"><button type="button" class="s" onclick="DX.ed('${x.id}')" aria-label="Edit">${ed ? "✔" : "✎"}</button><button type="button" class="s" onclick="DX.del('${x.id}')" aria-label="Delete">${dc == x.id ? "?" : "✕"}</button></span></div>` +
      (ed
        ? `<div class=ed><label class=fl>Name<input value="${esc(x.n)}" onchange="DX.set('${x.id}','n',this.value)"></label><label class=fl>Tags (comma separated)<input value="${esc(x.tg.join(", "))}" onchange="DX.set('${x.id}','tg',this.value)"></label><div class=row><label class=fl style="flex:1">Minutes<input type=number value="${x.m}" onchange="DX.set('${x.id}','m',this.value)"></label><label class=fl style="flex:1">Times done<input type=number value="${x.c}" onchange="DX.set('${x.id}','c',this.value)"></label></div><label class=fl>Image link (optional)<input value="${esc(x.img)}" onchange="DX.set('${x.id}','img',this.value)"></label></div>`
        : "") +
      `</div>`
    );
  };
  let dtTrackOpen = false;
  let dtRange = "w";
  let dtAnchor = td();
  const dtPeriod = (range, anchor) => {
    const a = new Date((anchor || td()) + "T12:00:00");
    const y = a.getFullYear(), m = a.getMonth();
    const pad2 = (n) => String(n).padStart(2, "0");
    const iso = (dt) => `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
    if (range === "y") {
      const buckets = Array.from({ length: 12 }, (_, mi) => {
        const dim = new Date(y, mi + 1, 0).getDate();
        const dates = Array.from({ length: dim }, (_, d) => `${y}-${pad2(mi + 1)}-${pad2(d + 1)}`);
        const mn = new Date(y, mi, 1).toLocaleString("en", { month: "short" });
        return { key: `${y}-${pad2(mi + 1)}`, short: mn, label: `${mn} ${y}`, dates };
      });
      return { range, title: String(y), buckets };
    }
    if (range === "m") {
      const dim = new Date(y, m + 1, 0).getDate();
      const buckets = Array.from({ length: dim }, (_, d) => {
        const dk = `${y}-${pad2(m + 1)}-${pad2(d + 1)}`;
        return { key: dk, short: String(d + 1), label: dk, dates: [dk] };
      });
      return { range, title: new Date(y, m, 1).toLocaleString("en", { month: "long", year: "numeric" }), buckets };
    }
    const sun = new Date(a);
    sun.setDate(a.getDate() - a.getDay());
    const DOW = ["S", "M", "T", "W", "T", "F", "S"];
    const buckets = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(sun.getTime() + i * 864e5);
      const dk = iso(d);
      return { key: dk, short: DOW[d.getDay()], label: dk, dates: [dk] };
    });
    return { range, title: `${iso(sun).slice(5)} → ${buckets[6].key.slice(5)}`, buckets };
  };
  const vDetTracker = () => {
    const P = dtPeriod(dtRange, dtAnchor);
    const events = [];
    (S.det || []).forEach((x) => {
      const hist = Array.isArray(x.hist) && x.hist.length ? x.hist : x.l ? [x.l] : [];
      hist.forEach((d) => events.push({ d: String(d).slice(0, 10), m: +x.m || 0, id: x.id, n: x.n }));
    });
    const inPeriod = (dk) => P.buckets.some((b) => b.dates.includes(dk));
    const pEvents = events.filter((e) => inPeriod(e.d));
    const totalDone = pEvents.length;
    const totalMins = pEvents.reduce((s, e) => s + e.m, 0);
    const bucketVals = P.buckets.map((b, bi) => {
      const cnt = pEvents.filter((e) => b.dates.includes(e.d)).length;
      const mins = pEvents.filter((e) => b.dates.includes(e.d)).reduce((s, e) => s + e.m, 0);
      return { b, bi, cnt, mins };
    });
    const maxC = Math.max(1, ...bucketVals.map((x) => x.cnt));
    const showEvery = P.range === "m" ? 5 : 1;
    const barsHtml = bucketVals
      .map((x) => {
        const hp = x.cnt ? Math.max(12, Math.round((x.cnt / maxC) * 100)) : 4;
        const showLbl = P.range !== "m" || x.bi === 0 || x.bi === bucketVals.length - 1 || (x.bi + 1) % showEvery === 0;
        const lbl = P.range === "y" ? x.b.short.slice(0, 1) : x.b.short;
        return `<div class="dx-bar-col" title="${esc(x.b.label)}: ${x.cnt} done (${x.mins} min)"><span class="dx-bar-track"><i style="height:${hp}%;background:${x.cnt ? "#7d63d8" : "rgba(168,144,232,0.18)"}"></i></span><em>${showLbl ? esc(lbl) : ""}</em></div>`;
      })
      .join("");
    const actBreakdown = (S.det || [])
      .map((x) => {
        const cnt = pEvents.filter((e) => e.id === x.id).length;
        return { n: x.n, cnt, mins: cnt * (+x.m || 0) };
      })
      .sort((a, b) => b.cnt - a.cnt);
    return `<div class="dx-tracker">
      <div class="dx-trk-head">
        <b>📊 Phone Detox Tracker</b>
        <div class="hb-seg-mini">
          <button type="button" class="${dtRange === "w" ? "on" : ""}" onclick="DX.trkRange('w')">W</button>
          <button type="button" class="${dtRange === "m" ? "on" : ""}" onclick="DX.trkRange('m')">M</button>
          <button type="button" class="${dtRange === "y" ? "on" : ""}" onclick="DX.trkRange('y')">Y</button>
        </div>
      </div>
      <div class="dx-trk-nav">
        <button type="button" class="hb-nav-btn" onclick="DX.trkNav(-1)">◀</button>
        <b>${esc(P.title)}</b>
        <button type="button" class="hb-nav-btn" onclick="DX.trkNav(1)">▶</button>
      </div>
      <div class="dx-trk-stats">
        <div><b>${totalDone}</b><span>sessions</span></div>
        <div><b>${totalMins}</b><span>minutes offline</span></div>
      </div>
      <div class="dx-bars${P.range === "m" ? " is-month" : ""}">${barsHtml}</div>
      ${actBreakdown.length ? `<div class="dx-act-list">${actBreakdown.map((a) => `<div class="dx-act-row"><span>${esc(a.n)}</span><b>${a.cnt}× · ${a.mins}m</b></div>`).join("")}</div>` : ""}
    </div>`;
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
      `<div class=row style="flex-wrap:wrap;gap:6px"><h4 style="margin:10px 0 0">🧹 Phone detox activities</h4><span style="display:flex;gap:6px;margin-top:8px"><button type="button" class="s" onclick="DX.trkTog()">${dtTrackOpen ? "🙈 Hide tracker" : "📊 Show tracker"}</button><button onclick="DX.add()">＋ New</button></span></div>` +
      (dtTrackOpen ? vDetTracker() : "") +
      `<div class="gal dx-gal">${S.det.map(dcard).join("")}</div>` +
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
    trkTog: () => {
      dtTrackOpen = !dtTrackOpen;
      R();
    },
    trkRange: (r) => {
      dtRange = ["w", "m", "y"].includes(r) ? r : "w";
      R();
    },
    trkNav: (delta) => {
      const a = new Date((dtAnchor || td()) + "T12:00:00");
      if (dtRange === "y") a.setFullYear(a.getFullYear() + delta);
      else if (dtRange === "m") {
        a.setDate(1);
        a.setMonth(a.getMonth() + delta);
      } else a.setDate(a.getDate() + 7 * delta);
      dtAnchor = td(a);
      R();
    },
    done: (i) => {
      const x = S.det.find((d) => d.id == i);
      x.c++;
      x.l = td();
      if (!Array.isArray(x.hist)) x.hist = [];
      x.hist.push(td());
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
  const MOOD_CATS = [
    { k: "Positive", e: "😊", c: "#3ea46c" },
    { k: "Neutral", e: "😐", c: "#c99a3f" },
    { k: "Negative", e: "😔", c: "#d95d6c" },
  ];
  const DEFAULT_FEEL_TAGS = [
    { name: "Calm", cat: "Positive" },
    { name: "Focused", cat: "Positive" },
    { name: "Hopeful", cat: "Positive" },
    { name: "Grateful", cat: "Positive" },
    { name: "Reflective", cat: "Neutral" },
    { name: "Tired", cat: "Neutral" },
    { name: "Anxious", cat: "Negative" },
    { name: "Irritable", cat: "Negative" },
    { name: "Overwhelmed", cat: "Negative" },
  ];
  let feelMgrOpen = false,
    feelEditId = null,
    feelDelId = null,
    feelErr = "";
  const normFeelCat = (c) =>
    MOOD_CATS.some((x) => x.k === c) ? c : "Neutral";
  const ensureFeelTags = () => {
    if (!Array.isArray(S.feelTags)) {
      const seen = new Set();
      const seeded = [];
      const push = (name, cat) => {
        const clean = String(name || "").trim();
        if (!clean || seen.has(clean.toLowerCase())) return;
        seen.add(clean.toLowerCase());
        seeded.push({ id: id(), name: clean, cat: normFeelCat(cat) });
      };
      DEFAULT_FEEL_TAGS.forEach((t) => push(t.name, t.cat));
      Object.values(S.jr || {}).forEach((entry) => {
        if (entry && Array.isArray(entry.feel)) {
          entry.feel.forEach((n) => push(n, "Neutral"));
        }
      });
      S.feelTags = seeded;
    } else {
      S.feelTags.forEach((t) => {
        if (!t.id) t.id = id();
        t.name = String(t.name || "").trim();
        t.cat = normFeelCat(t.cat);
      });
    }
    return S.feelTags;
  };
  const ENERGY_NUM = { low: 2, okay: 5, good: 8, high: 10 },
    ENERGY_LBL = { 1: "1", 2: "Low (2)", 3: "3", 4: "4", 5: "Steady (5)", 6: "6", 7: "7", 8: "Good (8)", 9: "9", 10: "High (10)" };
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
    if (key === "energy") {
      if (ENERGY_NUM[raw]) return ENERGY_NUM[raw];
      const n = +raw;
      return Number.isFinite(n) && n >= 1 && n <= 10 ? n : null;
    }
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
    let moodHtml = "";
    if (slot === "am") {
      const tags = ensureFeelTags();
      const groupsHtml = MOOD_CATS.map((mc) => {
        const list = tags.filter((t) => t.cat === mc.k);
        return `<div class="jt-feel-grp is-${mc.k.toLowerCase()}" style="--fc:${mc.c}">
          <span class="jt-feel-lbl">${mc.e} ${mc.k}</span>
          <div class="jt-feel-chips">${
            list.length
              ? list
                  .map(
                    (t) =>
                      `<button type="button" class="jt-feel-chip${feels.includes(t.name) ? " on" : ""}" onclick="JN.feelTog('${t.id}')">${esc(t.name)}</button>`,
                  )
                  .join("")
              : `<small class="jt-feel-empty">None</small>`
          }</div>
        </div>`;
      }).join("");
      const mgrHtml = feelMgrOpen
        ? `<div class="jt-feel-mgr">
            <div class="jt-feel-add">
              <input id="jt_fn" placeholder="Add mood tag…" onkeydown="if(event.key==='Enter'){event.preventDefault();JN.feelAdd();}">
              <select id="jt_fc">${MOOD_CATS.map((mc) => `<option value="${mc.k}">${mc.e} ${mc.k}</option>`).join("")}</select>
              <button type="button" class="g-btn sm pri" onclick="JN.feelAdd()">＋ Add</button>
            </div>
            ${feelErr ? `<small class="jt-feel-err">${esc(feelErr)}</small>` : ""}
            <div class="jt-feel-mgr-groups">${MOOD_CATS.map((mc) => {
              const list = tags.filter((t) => t.cat === mc.k);
              return `<div class="jt-feel-mgr-grp" style="--fc:${mc.c}">
                <b class="jt-feel-mgr-title">${mc.e} ${mc.k} (${list.length})</b>
                <div class="jt-feel-mgr-list">${
                  list.length
                    ? list
                        .map((t) =>
                          feelEditId === t.id
                            ? `<div class="jt-feel-mgr-item is-edit">
                                <input id="jt_en" value="${esc(t.name)}" onkeydown="if(event.key==='Enter'){event.preventDefault();JN.feelSave('${t.id}');}">
                                <select id="jt_ec">${MOOD_CATS.map((opt) => `<option value="${opt.k}" ${t.cat === opt.k ? "selected" : ""}>${opt.e} ${opt.k}</option>`).join("")}</select>
                                <button type="button" class="g-btn sm pri" onclick="JN.feelSave('${t.id}')">Save</button>
                                <button type="button" class="g-btn sm" onclick="JN.feelEdit(null)">Cancel</button>
                              </div>`
                            : `<div class="jt-feel-mgr-item">
                                <span>${esc(t.name)}</span>
                                <div class="jt-feel-acts">
                                  <button type="button" class="g-btn sm" onclick="JN.feelEdit('${t.id}')" aria-label="Edit mood">✎</button>
                                  <button type="button" class="g-btn sm${feelDelId === t.id ? " is-sure" : ""}" onclick="JN.feelDel('${t.id}')" aria-label="Delete mood">${feelDelId === t.id ? "?" : "✕"}</button>
                                </div>
                              </div>`,
                        )
                        .join("")
                    : `<small class="jt-feel-empty">No moods yet</small>`
                }</div>
              </div>`;
            }).join("")}</div>
          </div>`
        : "";
      moodHtml = `<div class="jt-feel-box">
        <div class="jt-feel-head">
          <b>Mood tags</b>
          <button type="button" class="g-btn sm jt-feel-tog" onclick="JN.feelMgr()">${feelMgrOpen ? "Hide edit" : "⚙ Edit moods"}</button>
        </div>
        ${mgrHtml}
        <div class="jt-feel-groups">${groupsHtml}</div>
      </div>`;
    }
    return `<div class="q-card jrn-card" style="--qc:${slot === "am" ? "#3f9c72" : "#7d63d8"};display:block;cursor:default"><div class=q-title>${title}</div><div class="jrn-chk-grid"><label class=fl>Energy<select onchange="JN.chk('${slot}','energy',this.value)"><option value="">-</option>${[["low", "😴 Low"], ["okay", "🙂 Steady"], ["good", "✨ Good"], ["high", "⚡ High"]].map(([val, lbl]) => `<option value="${val}" ${en === val ? "selected" : ""}>${lbl}</option>`).join("")}</select></label><label class=fl>Stress (0–10)<select onchange="JN.chk('${slot}','stress',this.value)"><option value="">-</option>${[...Array(11)].map((_, i) => `<option value="${i}" ${String(st) === String(i) ? "selected" : ""}>${i}</option>`).join("")}</select></label><label class=fl>Pain (0–10)<select onchange="JN.chk('${slot}','pain',this.value)"><option value="">-</option>${[...Array(11)].map((_, i) => `<option value="${i}" ${String(pn) === String(i) ? "selected" : ""}>${i}</option>`).join("")}</select></label></div>${moodHtml}</div>`;
  };
  const jZoneColor = (key, v) => {
    if (v == null) return "#a295ad";
    if (key === "energy") return v >= 7 ? "#3ea46c" : v >= 4 ? "#e5b832" : "#e05a68";
    if (key === "sleep") return v >= 7 ? "#3ea46c" : v >= 6 ? "#e5b832" : "#e05a68";
    // stress & pain: >= 7 red, 3-6 yellow, < 3 green
    return v >= 7 ? "#e05a68" : v >= 3 ? "#e5b832" : "#3ea46c";
  };
  const jLineSvg = (days, activeDay, key, minV, maxV, ticks, fmtVal) => {
    const W = 280,
      H = 104,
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
    // Subtle traffic-light background bands
    const band = (v0, v1, col) => {
      const yTop = yAt(Math.min(maxV, v1)),
        yBot = yAt(Math.max(minV, v0));
      return `<rect x="${padL}" y="${yTop.toFixed(1)}" width="${iw}" height="${Math.max(0, yBot - yTop).toFixed(1)}" fill="${col}" opacity="0.09"/>`;
    };
    const bands =
      key === "energy"
        ? band(1, 3.5, "#e05a68") + band(3.5, 6.5, "#e5b832") + band(6.5, 10, "#3ea46c")
        : band(0, 2.5, "#3ea46c") + band(2.5, 6.5, "#e5b832") + band(6.5, 10, "#e05a68");
    const poly = (pts, dashed) => {
      const valid = pts.filter((p) => p.v != null);
      if (!valid.length) return "";
      const path = valid
        .map((p, idx) => `${idx === 0 ? "M" : "L"}${xAt(p.i).toFixed(1)},${yAt(p.v).toFixed(1)}`)
        .join(" ");
      const dots = valid
        .map((p) => {
          const cx = xAt(p.i).toFixed(1),
            cy = yAt(p.v).toFixed(1),
            lbl = fmtVal ? fmtVal(p.v) : p.v,
            zc = jZoneColor(key, p.v);
          return `<circle cx="${cx}" cy="${cy}" r="3.4" fill="${dashed ? "#fff" : zc}" stroke="${zc}" stroke-width="2"><title>${p.d} · ${dashed ? "Night" : "Morning"}: ${lbl}</title></circle>`;
        })
        .join("");
      return `<path d="${path}" fill="none" stroke="${dashed ? "#7d63d8" : "#6c6391"}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"${dashed ? ' stroke-dasharray="4 3"' : ""}/>${dots}`;
    };
    const grid = ticks
      .map(
        ([val, lbl]) =>
          `<line x1="${padL}" y1="${yAt(val).toFixed(1)}" x2="${W - padR}" y2="${yAt(val).toFixed(1)}" stroke="#ece4f5" stroke-width="1"/><text x="${padL - 5}" y="${(yAt(val) + 3).toFixed(1)}" text-anchor="end" font-size="8" fill="#a295ad">${lbl}</text>`,
      )
      .join("");
    const xLbls = days
      .map((d, i) => {
        const wday = new Date(d + "T12:00:00").toLocaleString("en", { weekday: "narrow" });
        const on = d === activeDay;
        return `<text x="${xAt(i).toFixed(1)}" y="${H - 5}" text-anchor="middle" font-size="8.5" font-weight="${on ? "700" : "500"}" fill="${on ? "#8f6fe0" : "#9b8ea6"}">${wday}</text>`;
      })
      .join("");
    const fmtAvg = (v) => (v == null ? "—" : v.toFixed(1));
    return {
      amAvg: fmtAvg(amAvg),
      pmAvg: fmtAvg(pmAvg),
      svg: `<svg viewBox="0 0 ${W} ${H}" class="jt-svg">${bands}${grid}${xLbls}${poly(amPts, false)}${poly(pmPts, true)}</svg>`,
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
          cx = padL + i * colW + colW / 2,
          x = cx - barW / 2,
          wday = new Date(d + "T12:00:00").toLocaleString("en", { weekday: "narrow" }),
          on = d === activeDay;
        const bar =
          hrs != null
            ? `<rect x="${x.toFixed(1)}" y="${yAt(hrs).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(3, padT + ih - yAt(hrs)).toFixed(1)}" rx="4" fill="${jZoneColor("sleep", hrs)}" opacity="${on ? "1" : "0.84"}"><title>${d}: ${hrs}h${jr.wakeTime ? ` · Up ${jr.wakeTime}` : ""}${jr.bedTime ? ` · Bed ${jr.bedTime}` : ""}</title></rect>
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
    const avgH = hrsArr.length ? (hrsArr.reduce((a, b) => a + b, 0) / hrsArr.length).toFixed(1) + "h avg" : "—";
    const timeChips = days
      .map((d) => {
        const r = (S.jr || {})[d] || {},
          wday = new Date(d + "T12:00:00").toLocaleString("en", { weekday: "short" });
        if (!r.wakeTime && !r.bedTime && (r.sleep == null || r.sleep === "")) return "";
        return `<span class="slp-wchip${d === activeDay ? " on" : ""}"><b>${wday}</b>${r.wakeTime ? ` ☀️${esc(r.wakeTime)}` : ""}${r.bedTime ? ` 🌙${esc(r.bedTime)}` : ""}</span>`;
      })
      .filter(Boolean)
      .join("");
    return {
      avgH,
      html: `<svg viewBox="0 0 ${W} ${H}" class="slp-week-svg" role="img" aria-label="Weekly sleep hours chart">${grid}${bars}</svg>${timeChips ? `<div class="slp-wchips">${timeChips}</div>` : ""}`,
    };
  };
  const jSleepGauge = (j) => {
    const val = j.sleep != null && j.sleep !== "" ? Math.max(0, Math.min(12, +j.sleep)) : null,
      q = sleepQuality(val);
    return `<div class="q-card jrn-card j-slp-inputs" style="--qc:${val != null ? jZoneColor("sleep", val) : "#6e7de6"};display:block;cursor:default">
      <div class="q-title jrn-slp-head"><span>🌙 Wake up &amp; Sleep time</span><b style="color:${val != null ? jZoneColor("sleep", val) : "#7c6d84"}">${val != null ? `${val}h · ${q ? q.lbl : ""}` : "Log sleep or times"}</b></div>
      <div class="slp-wake-bar">
        <button type="button" class="g-btn sm slp-btn-up" onclick="JN.markUp()">☀️ I'm up${j.wakeTime ? ` · ${esc(j.wakeTime)}` : ""}</button>
        <button type="button" class="g-btn sm slp-btn-bed" onclick="JN.markBed()">🌙 Going to bed${j.bedTime ? ` · ${esc(j.bedTime)}` : ""}</button>
      </div>
      <div class="slp-time-inputs">
        <label><span>Wake time</span><input type="time" value="${esc(j.wakeTime || "")}" onchange="JN.setSleepTime('wakeTime',this.value)"></label>
        <label><span>Sleep / Bedtime</span><input type="time" value="${esc(j.bedTime || "")}" onchange="JN.setSleepTime('bedTime',this.value)"></label>
        <label><span>Sleep (hrs)</span><input type="number" min="0" max="12" step="0.5" placeholder="hrs" value="${val != null ? val : ""}" onchange="JN.sleepSet(this.value)"></label>
      </div>
      <div class="slp-ctrl">
        <button type="button" class="g-btn sm" onclick="JN.sleepStep(-0.5)">−0.5h</button>
        <button type="button" class="g-btn sm" onclick="JN.sleepStep(0.5)">+0.5h</button>
        ${j.wakeTime || j.bedTime || val != null ? `<button type="button" class="s slp-clear-btn" onclick="JN.clearSleepTimes()" title="Clear recorded sleep &amp; times">Clear</button>` : ""}
      </div>
    </div>`;
  };
  const vJrnWeekGraph = (d) => {
    const days = jWeekDays(d),
      slp = jSleepWeekChart(days, d),
      en = jLineSvg(days, d, "energy", 1, 10, [[1, "1"], [4, "4"], [7, "7"], [10, "10"]], (v) => ENERGY_LBL[v] || v),
      st = jLineSvg(days, d, "stress", 0, 10, [[0, "0"], [3, "3"], [7, "7"], [10, "10"]]),
      pn = jLineSvg(days, d, "pain", 0, 10, [[0, "0"], [3, "3"], [7, "7"], [10, "10"]]);
    return `<div class="q-card jrn-card jt-week-card" style="--qc:#8f6fe0;display:block;cursor:default">
      <div class="jt-head"><b>📊 Weekly Health Graphs (4)</b><small>${days[0].slice(5)} → ${days[6].slice(5)}</small></div>
      <div class="jt-legend">
        <span><i style="background:#3ea46c"></i>Good</span>
        <span><i style="background:#e5b832"></i>Mid</span>
        <span><i style="background:#e05a68"></i>Alert</span>
        <span><i style="background:#6c6391"></i>AM</span>
        <span><i class="dash" style="border-color:#7d63d8"></i>PM</span>
      </div>
      <div class="jt-grid jt-grid-4">
        <div class="jt-mini" title="Sleep: <6h red, 6-7h yellow, 7h+ green"><div class="jt-mini-h"><b>🌙 Sleep</b><small>${esc(slp.avgH)}</small></div>${slp.html}</div>
        <div class="jt-mini" title="Energy: 1-3 red, 4-6 yellow, 7-10 green"><div class="jt-mini-h"><b>⚡ Energy</b><small>☀️ ${en.amAvg} · 🌙 ${en.pmAvg}</small></div>${en.svg}</div>
        <div class="jt-mini" title="Stress: <3 green, 3-6 yellow, 7+ red"><div class="jt-mini-h"><b>😰 Stress</b><small>☀️ ${st.amAvg} · 🌙 ${st.pmAvg}</small></div>${st.svg}</div>
        <div class="jt-mini" title="Pain: <3 green, 3-6 yellow, 7+ red"><div class="jt-mini-h"><b>🩹 Pain</b><small>☀️ ${pn.amAvg} · 🌙 ${pn.pmAvg}</small></div>${pn.svg}</div>
      </div>
    </div>`;
  };
  const jf = (j, s, k, l, r, fbKey) =>
    `<div class="q-card jrn-card" style="--qc:#8f6fe0;display:block;cursor:default"><div class=q-title>${l}</div><textarea rows=${r || 2} oninput="JN.t('${s}','${k}',this.value)">${esc((j[s] || {})[k] ?? (fbKey ? (j[s] || {})[fbKey] : ""))}</textarea></div>`;
  const jManifestFocusCard = (j) => {
    const W = window.WLV;
    if (!W) return "";
    const cats = W.cats();
    if (!cats.length) return "";
    const rawSel = Array.isArray(j.mnCats) ? j.mnCats : [];
    const selKeys = new Set(rawSel.map((c) => W.normCat(c).toLowerCase()));
    const selLabels = cats.filter((c) => selKeys.has(c.k.toLowerCase())).map((c) => c.k);
    const items = W.listForCats(selLabels);
    const chips = cats
      .map((c) => {
        const on = selKeys.has(c.k.toLowerCase());
        return `<button type="button" class="jmn-chip${on ? " on" : ""}" style="--qc:${c.c}" aria-pressed="${on}" onclick="JN.mnCat(${JSON.stringify(c.k).replace(/"/g, "&quot;")})">${c.e} ${esc(c.k)}</button>`;
      })
      .join("");
    const itemsHtml = selLabels.length
      ? items.length
        ? `<div class="jmn-items">${items
            .map((m) => {
              const p = W.style(m.cat);
              const done = !!(m.on && m.on[jd]);
              return `<div class="jmn-item${done ? " is-done" : ""}" style="--qc:${p.c}"><div class="jmn-item-main"><span class="jmn-item-cat">${p.e} ${esc(p.k)}</span><span class="jmn-item-txt">${esc(m.desire || "Untitled manifestation")}</span></div><button type="button" class="g-btn sm ${done ? "" : "pri"}" onclick="A.mntick('${jd}','${m.id}')">${done ? "✓ Practiced" : "○ Check in"}</button></div>`;
            })
            .join("")}</div>`
        : `<small class="g-sub" style="display:block;margin-top:6px">No active manifestations in ${selLabels.map((l) => `“${esc(l)}”`).join(", ")} yet. <button type="button" class="s" onclick="JN.mnOpen()">＋ Add one</button></small>`
      : `<small class="g-sub" style="display:block;margin-top:4px">Pick one or more categories to focus your manifestation energy today.</small>`;
    return `<div class="q-card jrn-card jmn-focus" style="--qc:#8f6fe0;display:block;cursor:default">
      <div class="jmn-head">
        <div class="q-title" style="margin:0">🌟 Manifestation Focus${selLabels.length ? ` <small>(${selLabels.length})</small>` : ""}</div>
        <div class="jmn-acts">
          ${selLabels.length ? `<button type="button" class="s" onclick="JN.mnCatClear()">Clear</button>` : ""}
          <button type="button" class="s" onclick="JN.mnOpen()">Open →</button>
        </div>
      </div>
      <div class="jmn-chips">${chips}</div>
      ${itemsHtml}
    </div>`;
  };
  const vJrn = () => {
    const j = S.jr[jd] || {},
      af = pick([...S.affs, ...AF], jd, j.ao),
      feels = Array.isArray(j.feel) ? j.feel : [];
    return (
      `<div class="jrn-wrap">` +
      `<div class="q-top jrn-top" style="border-color:#ff9ec7"><div class=q-top-row><b style="font-family:inherit">📓 Journal</b><small>${jd}</small></div><div class="jrn-date-row"><button class="g-btn sm" onclick="JN.day(-1)">◀</button><input type=date value="${jd}" onchange="JN.set(this.value)"><button class="g-btn sm" onclick="JN.day(1)">▶</button><button type="button" class="g-btn sm jrn-mn-btn" onclick="JN.mnOpen()">🌟 Manifestation</button></div></div>` +
      `<div class="g-seg jrn-seg"><button class="${jt == "am" ? "on" : ""}" onclick="JN.tab('am')">☀️ Morning</button><button class="${jt == "pm" ? "on" : ""}" onclick="JN.tab('pm')">🌙 Night</button></div>` +
      jManifestFocusCard(j) +
      `<div class="q-card jrn-card" style="--qc:#4b8bb3;display:block;cursor:default"><div class=q-title>🌤 Weather &amp; 🐈 Mood</div><div class="g-chips">${WX.map((w, i) => `<button class="g-btn sm ${j.wx === i ? "gold" : ""}" onclick="JN.wx(${i})">${w}</button>`).join("")}</div><div class="jrn-wx-row"><label class="jrn-temp-in"><span>🌡 Temp (°C)</span><input type=number value="${j.temp ?? ""}" onchange="JN.f('temp',this.value)"></label><div class="cats jrn-cats">${[0, 1, 2, 3, 4].map((m) => `<button class="cat ${j.mood === m ? "on" : ""}" onclick="JN.mood(${m})" aria-label="${MN[m]}">${cat(m)}</button>`).join("")}</div></div></div>` +
      (jt == "am"
        ? `<div class="q-card jrn-card jrn-aff-card" style="--qc:#ff9ec7;display:block;cursor:default;text-align:center"><div class=q-title>Affirmation of the day</div><div class="jrn-aff-txt">${esc(af)}</div><button class="g-btn sm" onclick="JN.shuf()">🔀 Another</button></div><details class="g-more jrn-more"><summary>My affirmations</summary>${S.affs.map((a, i) => `<div class=row><span>${esc(a)}</span><button class="q-ico del" onclick="JN.adel(${i})">✕</button></div>`).join("")}<div class=row><input id=afn placeholder="Write your own affirmation"><button class="g-btn sm" onclick="JN.aadd()">Add</button></div></details>` +
          jCheckCard(jd, "am", feels) +
          (window.WL_PLAN
            ? `<div class="q-card jrn-card j-plan-link" style="--qc:#d9a93b;display:block;cursor:default"><div class="j-plan-head"><div class="q-title" style="margin:0">🎯 Top Priorities &amp; Today's Goal</div><button type="button" class="g-btn sm" onclick="WL_PLAN.openCal('${jd}')">⇄ Calendar</button></div><small class="g-sub j-plan-sub">Synced with Calendar for ${esc(jd)}</small><div class="j-pri-list">${[0, 1, 2, 3].map((i) => window.WL_PLAN.priHtml(jd, i)).join("")}</div><label class="fl j-plan-goal">Today's goal<textarea rows="2" oninput="WL_PLAN.goalSet('${jd}',this.value)" placeholder="Main focus for ${esc(jd)}…">${esc(window.WL_PLAN.goalGet(jd))}</textarea></label></div>`
            : jf(j, "am", "goal", "Top goal today")) +
          jf(j, "am", "int", "Today's intention")
        : jCheckCard(jd, "pm", feels) +
          jf(j, "pm", "day", "How's your day?", 3, "well") +
          jf(j, "pm", "win", "A win I'm celebrating") +
          jf(j, "pm", "les", "A lesson I learned") +
          `<div class="jrn-log-act"><button class="g-btn sm" onclick="JN.tolog()">📚 Add lesson to my Logs</button></div>` +
          jf(j, "pm", "ref", "Reflection", 3)) +
      jSleepGauge(j) +
      vJrnWeekGraph(jd) +
      `</div>`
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
    mnCat: (cat) => {
      const W = window.WLV;
      const norm = W ? W.normCat(cat) : cat;
      const j = (S.jr[jd] = S.jr[jd] || {});
      const list = Array.isArray(j.mnCats) ? [...j.mnCats] : [];
      const idx = list.findIndex((c) => (W ? W.normCat(c) : c).toLowerCase() === norm.toLowerCase());
      if (idx >= 0) list.splice(idx, 1);
      else list.push(norm);
      j.mnCats = list;
      save();
      R();
    },
    mnCatClear: () => {
      const j = (S.jr[jd] = S.jr[jd] || {});
      j.mnCats = [];
      save();
      R();
    },
    mnOpen: () => {
      const j = S.jr[jd] || {};
      const sel = Array.isArray(j.mnCats) ? j.mnCats : [];
      if (window.WLV) {
        window.WLV.openCat(sel.length === 1 ? sel[0] : "all");
      } else {
        A.open("cal");
        A.calTab("manifest");
      }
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
      if (h === "" || h == null || Number.isNaN(+h)) {
        delete j.sleep;
      } else {
        j.sleep = Math.max(0, Math.min(12, Math.round(+h * 2) / 2));
      }
      save();
      R();
    },
    sleepStep: (dh) => {
      const cur = (S.jr[jd] || {}).sleep;
      const base = cur != null && cur !== "" ? +cur : 7;
      JN.sleepSet(base + dh);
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
      delete j.sleep;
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
    feelTog: (tagId) => {
      const hit = ensureFeelTags().find((t) => t.id === tagId);
      if (!hit) return;
      JN.feel(hit.name);
    },
    feelMgr: () => {
      feelMgrOpen = !feelMgrOpen;
      if (!feelMgrOpen) {
        feelEditId = null;
        feelDelId = null;
        feelErr = "";
      }
      R();
    },
    feelAdd: () => {
      const name = (v("jt_fn") || "").trim();
      const cat = normFeelCat(v("jt_fc") || "Positive");
      if (!name) {
        feelErr = "Enter a mood name first.";
        R();
        return;
      }
      const list = ensureFeelTags();
      if (list.some((t) => t.name.toLowerCase() === name.toLowerCase())) {
        feelErr = `“${name}” is already in your moods.`;
        R();
        return;
      }
      list.push({ id: id(), name, cat });
      feelErr = "";
      save();
      R();
    },
    feelEdit: (tagId) => {
      feelEditId = tagId || null;
      feelDelId = null;
      feelErr = "";
      R();
    },
    feelSave: (tagId) => {
      const list = ensureFeelTags();
      const item = list.find((t) => t.id === tagId);
      if (!item) return;
      const nextName = (v("jt_en") || "").trim();
      const nextCat = normFeelCat(v("jt_ec") || item.cat);
      if (!nextName) {
        feelErr = "Mood name cannot be empty.";
        R();
        return;
      }
      if (
        list.some(
          (t) =>
            t.id !== tagId && t.name.toLowerCase() === nextName.toLowerCase(),
        )
      ) {
        feelErr = `Another mood is already named “${nextName}”.`;
        R();
        return;
      }
      const oldName = item.name;
      item.name = nextName;
      item.cat = nextCat;
      if (oldName !== nextName) {
        Object.values(S.jr || {}).forEach((entry) => {
          if (entry && Array.isArray(entry.feel)) {
            entry.feel = entry.feel.map((n) => (n === oldName ? nextName : n));
          }
        });
      }
      feelEditId = null;
      feelErr = "";
      save();
      R();
    },
    feelDel: (tagId) => {
      const list = ensureFeelTags();
      if (feelDelId !== tagId) {
        feelDelId = tagId;
        R();
        return;
      }
      S.feelTags = list.filter((t) => t.id !== tagId);
      feelDelId = null;
      if (feelEditId === tagId) feelEditId = null;
      feelErr = "";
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
  let btSelId = null;
  let btShelf = "genre";
  let btFilterGenre = "";
  let btFilterFmt = "";
  let btFilterRating = 0;
  let btAddOpen = false;
  let btTaxOpen = false;
  let btTaxEdit = null;
  let btTaxDel = null;
  let btTaxErr = "";
  let btYear = new Date().getFullYear();
  const BS = ["📖 Reading", "✅ Finished", "🔖 Want to read", "🛍 Wishlist"];
  const BT_GENRES = ["Fiction", "Romance", "Thriller", "Fantasy", "Self-Help", "Finance", "Business", "Mystery", "Biography", "Sci-Fi", "Non-Fiction", "Other"];
  const BT_FMTS = ["Paperback", "Hardcover", "E-Book", "Audiobook"];
  const ensureBtList = (key, defaults, bookField) => {
    if (!Array.isArray(S[key])) {
      const seen = new Set();
      const out = [];
      const push = (val) => {
        const clean = String(val || "").trim();
        if (!clean || seen.has(clean.toLowerCase())) return;
        seen.add(clean.toLowerCase());
        out.push(clean);
      };
      defaults.forEach(push);
      (Array.isArray(S.lg?.books) ? S.lg.books : []).forEach((b) => push(b[bookField]));
      S[key] = out;
    }
    return S[key];
  };
  const ensureBtGenres = () => ensureBtList("btGenres", BT_GENRES, "g");
  const ensureBtFmts = () => ensureBtList("btFmts", BT_FMTS, "fmt");
  const BT_SPINES = [
    { bg: "#b5d8fa", ink: "#1b2840" }, // sky blue
    { bg: "#f7b7d2", ink: "#3c1c2c" }, // pastel pink
    { bg: "#c6bdf9", ink: "#251f47" }, // lavender
    { bg: "#a9e5d1", ink: "#16382d" }, // mint
    { bg: "#fce6a2", ink: "#3c3012" }, // butter yellow
    { bg: "#f9c9b6", ink: "#412115" }, // peach
  ];
  const BT_CHART_COLORS = ["#9ec5fe", "#f7b7d2", "#c6bdf9", "#a9e5d1", "#fce6a2", "#f9c9b6", "#b2e2f2", "#e2c2ff", "#ffd6a5", "#caffbf"];
  const btColorFor = (str) => {
    const s = String(str || "");
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return BT_SPINES[h % BT_SPINES.length];
  };
  const btNormBook = (b) => {
    const col = b.col || btColorFor((b.t || "") + (b.g || "")).bg;
    const sp = BT_SPINES.find((x) => x.bg === col) || btColorFor(b.t || "");
    return {
      ...b,
      t: b.t || "Untitled",
      a: b.a || "",
      g: b.g || "Fiction",
      fmt: b.fmt || "Paperback",
      s: typeof b.s === "number" ? b.s : 0,
      r: +b.r || 0,
      pages: +b.pages || 0,
      sd: b.sd || b.d || "",
      fd: b.fd || "",
      q: b.q || "",
      n: b.n || "",
      fav: !!b.fav,
      col: sp.bg,
      ink: sp.ink,
    };
  };
  const btDonutSvg = (title, items) => {
    const total = items.reduce((s, x) => s + x.v, 0);
    if (!total) {
      return `<div class="bt-donut-card"><div class="bt-card-lbl">${esc(title)}</div><div class="bt-donut-empty">No data yet</div></div>`;
    }
    const R = 36, C = 2 * Math.PI * R;
    let acc = 0;
    const slices = items.map((it, idx) => {
      const frac = it.v / total;
      const len = frac * C;
      const col = BT_CHART_COLORS[idx % BT_CHART_COLORS.length];
      const seg = `<circle cx="50" cy="50" r="${R}" fill="none" stroke="${col}" stroke-width="15" stroke-dasharray="${len.toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-acc).toFixed(2)}" transform="rotate(-90 50 50)"><title>${esc(it.k)}: ${it.v} (${Math.round(frac * 100)}%)</title></circle>`;
      acc += len;
      return { seg, col, k: it.k, v: it.v, pct: Math.round(frac * 1000) / 10 };
    });
    const legend = slices
      .slice(0, 6)
      .map(
        (sl) =>
          `<div class="bt-dleg-row"><i style="background:${sl.col}"></i><span>${esc(sl.k)}</span><b>${sl.pct}%</b></div>`,
      )
      .join("");
    return `<div class="bt-donut-card">
      <div class="bt-card-lbl">${esc(title)}</div>
      <div class="bt-donut-body">
        <svg viewBox="0 0 100 100" class="bt-donut-svg">
          <circle cx="50" cy="50" r="${R}" fill="none" class="bt-donut-track" stroke-width="15"/>
          ${slices.map((x) => x.seg).join("")}
          <text x="50" y="54" text-anchor="middle" font-size="14" font-weight="800" class="bt-donut-num">${total}</text>
        </svg>
        <div class="bt-dleg">${legend}</div>
      </div>
    </div>`;
  };
  const btShelfHtml = (books, label, filterHtml) => {
    const decors = ["🪴", "🕯️", "💐", "🐱", "🌿", "🧸"];
    const rows = [];
    const perRow = 7;
    for (let i = 0; i < books.length; i += perRow) rows.push(books.slice(i, i + perRow));
    while (rows.length < 3) rows.push([]);
    const shelves = rows
      .map((row, ri) => {
        if (!row.length) {
          return `<div class="bt-shelf-row"><span class="bt-decor">${decors[ri % decors.length]}</span><span class="bt-shelf-hint">${ri === 0 ? "Add a book to fill this shelf" : ""}</span><span class="bt-decor">${decors[(ri + 2) % decors.length]}</span></div>`;
        }
        const vert = row.slice(0, Math.min(row.length, 5));
        const stacked = row.slice(5);
        const vertHtml = vert
          .map((b, bi) => {
            const h = 68 + ((b.t.length * 7 + bi * 11) % 24);
            const active = btSelId === b.id;
            return `<button type="button" class="bt-spine${active ? " on" : ""}" style="background:${b.col};color:${b.ink};height:${h}px" onclick="LG.pick('${b.id}')" title="${esc(b.t)}${b.a ? " — " + esc(b.a) : ""}"><span>${esc(b.t.length > 22 ? b.t.slice(0, 21) + "…" : b.t)}</span></button>`;
          })
          .join("");
        const stackHtml = stacked.length
          ? `<div class="bt-stack">${stacked
              .map(
                (b) =>
                  `<button type="button" class="bt-flat${btSelId === b.id ? " on" : ""}" style="background:${b.col};color:${b.ink}" onclick="LG.pick('${b.id}')" title="${esc(b.t)}">${esc(b.t.length > 20 ? b.t.slice(0, 19) + "…" : b.t)}</button>`,
              )
              .join("")}</div>`
          : "";
        return `<div class="bt-shelf-row">${ri % 2 === 0 ? `<span class="bt-decor">${decors[ri % decors.length]}</span>` : ""}${vertHtml}${stackHtml}${ri % 2 === 1 ? `<span class="bt-decor">${decors[(ri + 1) % decors.length]}</span>` : ""}</div>`;
      })
      .join("");
    return `<div class="bt-shelf-card">
      <div class="bt-shelf-head"><b>${esc(label)}</b>${filterHtml}</div>
      <div class="bt-bookcase">${shelves}</div>
    </div>`;
  };
  const vBooksDashboard = () => {
    const rawBooks = Array.isArray(S.lg?.books) ? S.lg.books : [];
    const books = rawBooks.map(btNormBook);
    const total = books.length;
    const completed = books.filter((b) => b.s === 1);
    const reading = books.filter((b) => b.s === 0);
    const tbr = books.filter((b) => b.s === 2);
    const wishlist = books.filter((b) => b.s === 3);
    const favs = books.filter((b) => b.fav || b.r === 5);
    const compPct = total ? ((completed.length / total) * 100).toFixed(1) : "0.0";

    const countBy = (fn) => {
      const m = new Map();
      books.forEach((b) => {
        const k = fn(b);
        if (!k) return;
        m.set(k, (m.get(k) || 0) + 1);
      });
      return [...m.entries()].map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v);
    };
    const genreCounts = countBy((b) => b.g);
    const fmtCounts = countBy((b) => b.fmt);
    const authorCounts = countBy((b) => b.a.trim());
    const ratingCounts = [5, 4, 3, 2, 1]
      .map((r) => ({ k: "★".repeat(r), v: books.filter((b) => b.r === r).length }))
      .filter((x) => x.v > 0);
    const topGenre = genreCounts[0]?.k || "—";
    const topFmt = fmtCounts[0]?.k || "—";
    const topAuthor = authorCounts[0]?.k || "—";

    // Monthly bar chart (Jan-Dec)
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const mDone = Array(12).fill(0);
    const mStart = Array(12).fill(0);
    books.forEach((b) => {
      if (b.fd && b.fd.startsWith(String(btYear) + "-")) {
        const mi = +b.fd.slice(5, 7) - 1;
        if (mi >= 0 && mi < 12) mDone[mi]++;
      } else if (b.s === 1 && b.d && b.d.startsWith(String(btYear) + "-")) {
        const mi = +b.d.slice(5, 7) - 1;
        if (mi >= 0 && mi < 12) mDone[mi]++;
      }
      if (b.sd && b.sd.startsWith(String(btYear) + "-")) {
        const mi = +b.sd.slice(5, 7) - 1;
        if (mi >= 0 && mi < 12) mStart[mi]++;
      }
    });
    const mMax = Math.max(1, ...mDone, ...mStart);
    const barSvg = `<svg viewBox="0 0 360 112" class="bt-bar-svg" role="img" aria-label="Monthly reading chart">
      ${[0, 0.5, 1]
        .map((r) => {
          const y = 14 + (1 - r) * 74;
          return `<line x1="22" y1="${y.toFixed(1)}" x2="352" y2="${y.toFixed(1)}" class="bt-bar-grid" stroke-width="1"/><text x="18" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="8" class="bt-bar-lbl">${Math.round(mMax * r)}</text>`;
        })
        .join("")}
      ${months
        .map((mn, i) => {
          const cw = 330 / 12;
          const x = 22 + i * cw;
          const h1 = (mStart[i] / mMax) * 74;
          const h2 = (mDone[i] / mMax) * 74;
          return `<rect x="${(x + 4).toFixed(1)}" y="${(88 - h1).toFixed(1)}" width="${Math.max(5, cw * 0.32).toFixed(1)}" height="${Math.max(2, h1).toFixed(1)}" rx="2" fill="#c6bdf9"><title>${mn} ${btYear} · Started/Added: ${mStart[i]}</title></rect>
            <rect x="${(x + 4 + Math.max(6, cw * 0.36)).toFixed(1)}" y="${(88 - h2).toFixed(1)}" width="${Math.max(5, cw * 0.32).toFixed(1)}" height="${Math.max(2, h2).toFixed(1)}" rx="2" fill="#f7b7d2"><title>${mn} ${btYear} · Completed: ${mDone[i]}</title></rect>
            <text x="${(x + cw / 2).toFixed(1)}" y="103" text-anchor="middle" font-size="7.5" class="bt-bar-lbl">${mn}</text>`;
        })
        .join("")}
    </svg>`;

    // Active quote
    const quoteBook = books.find((b) => b.id === btSelId && b.q) || books.find((b) => b.q);
    const quoteText = quoteBook
      ? quoteBook.q
      : "“A reader lives a thousand lives before he dies. Add a favourite quote to any book to feature it here.”";

    // Bookshelf filters
    const genreBooks = btFilterGenre ? books.filter((b) => b.g === btFilterGenre) : books;
    const fmtBooks = btFilterFmt ? books.filter((b) => b.fmt === btFilterFmt) : books;
    const ratingBooks = btFilterRating ? books.filter((b) => b.r === btFilterRating) : books.filter((b) => b.r > 0);
    const savedGenres = ensureBtGenres();
    const savedFmts = ensureBtFmts();
    const genreOpts = [...new Set([...savedGenres, ...books.map((b) => b.g)])];
    const fmtOpts = [...new Set([...savedFmts, ...books.map((b) => b.fmt)])];

    const shelfTabs = `<div class="bt-shelf-tabs">
      <button type="button" class="${btShelf === "genre" ? "on" : ""}" onclick="LG.shelf('genre')">Genre Shelf</button>
      <button type="button" class="${btShelf === "format" ? "on" : ""}" onclick="LG.shelf('format')">Format Shelf</button>
      <button type="button" class="${btShelf === "rating" ? "on" : ""}" onclick="LG.shelf('rating')">Rating Shelf</button>
    </div>`;
    const activeShelf =
      btShelf === "format"
        ? btShelfHtml(
            fmtBooks,
            "FORMAT BOOKSHELF",
            `<select onchange="LG.fFmt(this.value)"><option value="">All formats</option>${fmtOpts.map((f) => `<option value="${esc(f)}" ${btFilterFmt === f ? "selected" : ""}>${esc(f)}</option>`).join("")}</select>`,
          )
        : btShelf === "rating"
          ? btShelfHtml(
              ratingBooks,
              "RATING BOOKSHELF",
              `<select onchange="LG.fRat(+this.value)"><option value="0">All rated</option>${[5, 4, 3, 2, 1].map((r) => `<option value="${r}" ${btFilterRating === r ? "selected" : ""}>${"★".repeat(r)}</option>`).join("")}</select>`,
            )
          : btShelfHtml(
              genreBooks,
              "GENRE BOOKSHELF",
              `<select onchange="LG.fGenre(this.value)"><option value="">All genres</option>${genreOpts.map((g) => `<option value="${esc(g)}" ${btFilterGenre === g ? "selected" : ""}>${esc(g)}</option>`).join("")}</select>`,
            );

    // Book finder / review card
    const selBook = books.find((b) => b.id === btSelId) || books[books.length - 1] || null;
    if (selBook && btSelId !== selBook.id) btSelId = selBook.id;
    const finderHtml = selBook
      ? `<div class="bt-finder-card">
          <div class="bt-finder-head"><b>🔎 BOOK FINDER &amp; REVIEW</b><select onchange="LG.pick(this.value)">${books.map((b) => `<option value="${b.id}" ${b.id === selBook.id ? "selected" : ""}>${esc(b.t)}</option>`).join("")}</select></div>
          <div class="bt-finder-body">
            <div class="bt-cover-lg" style="background:${selBook.col};color:${selBook.ink}">
              <span>${esc(selBook.t)}</span>
              <small>${esc(selBook.a || "Unknown author")}</small>
              <em>${selBook.r ? "★".repeat(selBook.r) : "Unrated"}</em>
            </div>
            <div class="bt-finder-fields">
              <label>Title<input value="${esc(selBook.t)}" onchange="LG.bset('${selBook.id}','t',this.value)"></label>
              <label>Author<input value="${esc(selBook.a)}" onchange="LG.bset('${selBook.id}','a',this.value)"></label>
              <label>Genre<select onchange="LG.bset('${selBook.id}','g',this.value)">${genreOpts.map((g) => `<option value="${esc(g)}" ${selBook.g === g ? "selected" : ""}>${esc(g)}</option>`).join("")}</select></label>
              <label>Format<select onchange="LG.bset('${selBook.id}','fmt',this.value)">${fmtOpts.map((f) => `<option value="${esc(f)}" ${selBook.fmt === f ? "selected" : ""}>${esc(f)}</option>`).join("")}</select></label>
              <label>Status<select onchange="LG.bset('${selBook.id}','s',+this.value)">${BS.map((lbl, i) => `<option value="${i}" ${selBook.s === i ? "selected" : ""}>${lbl}</option>`).join("")}</select></label>
              <label>Rating<select onchange="LG.bset('${selBook.id}','r',+this.value)">${[0, 1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${n === selBook.r ? "selected" : ""}>${n ? "★".repeat(n) : "No rating"}</option>`).join("")}</select></label>
              <label>Start<input type="date" value="${esc(selBook.sd)}" onchange="LG.bset('${selBook.id}','sd',this.value)"></label>
              <label>Finish<input type="date" value="${esc(selBook.fd)}" onchange="LG.bset('${selBook.id}','fd',this.value)"></label>
              <label>Pages<input type="number" min="0" value="${selBook.pages || ""}" onchange="LG.bset('${selBook.id}','pages',+this.value||0)"></label>
              <label class="bt-fav-tog"><button type="button" class="bt-pill-btn${selBook.fav ? " on" : ""}" onclick="LG.bset('${selBook.id}','fav',${!selBook.fav})">${selBook.fav ? "💖 Favourite" : "🤍 Mark fav"}</button><button type="button" class="bt-pill-btn del" onclick="LG.bdel('${selBook.id}')">${dc === selBook.id ? "Confirm?" : "🗑 Delete"}</button></label>
            </div>
          </div>
          <label class="bt-ta">Book Review / Notes<textarea rows="3" placeholder="Write your thoughts & review…" onchange="LG.bset('${selBook.id}','n',this.value)">${esc(selBook.n)}</textarea></label>
          <label class="bt-ta">Favourite Quote<textarea rows="2" placeholder="Save a favourite line from this book…" onchange="LG.bset('${selBook.id}','q',this.value)">${esc(selBook.q)}</textarea></label>
        </div>`
      : `<div class="bt-finder-card"><div class="bt-donut-empty">Add your first book to unlock your pastel bookshelf &amp; review card.</div></div>`;

    const miniStrip = (title, arr, emptyMsg) => `<div class="bt-mini-section">
      <div class="bt-card-lbl">${esc(title)} <span>(${arr.length})</span></div>
      ${
        arr.length
          ? `<div class="bt-mini-grid">${arr
              .map(
                (b) =>
                  `<button type="button" class="bt-mini-book${btSelId === b.id ? " on" : ""}" onclick="LG.pick('${b.id}')"><div class="bt-mini-cover" style="background:${b.col};color:${b.ink}"><b>${esc(b.t.length > 26 ? b.t.slice(0, 25) + "…" : b.t)}</b></div><small>${esc(b.a || b.g)}</small><em>${b.r ? "★".repeat(b.r) : BS[b.s].split(" ")[0]}</em></button>`,
              )
              .join("")}</div>`
          : `<div class="bt-mini-empty">${esc(emptyMsg)}</div>`
      }
    </div>`;

    const addForm = btAddOpen
      ? `<div class="bt-add-form">
          <div class="bt-add-grid">
            <label>Book Title<input id="lbt" placeholder="Title"></label>
            <label>Author<input id="lba" placeholder="Author"></label>
            <label>Genre<select id="lbg">${genreOpts.map((g) => `<option value="${esc(g)}">${esc(g)}</option>`).join("")}</select></label>
            <label>Format<select id="lbf">${fmtOpts.map((f) => `<option value="${esc(f)}">${esc(f)}</option>`).join("")}</select></label>
            <label>Status<select id="lbs">${BS.map((s, i) => `<option value="${i}">${s}</option>`).join("")}</select></label>
            <label>Pages<input id="lbp" type="number" min="0" placeholder="320"></label>
          </div>
          <div class="bt-add-acts">
            <button type="button" class="bt-pill-btn" onclick="LG.toggleAdd()">Cancel</button>
            <button type="button" class="bt-pill-btn pri" onclick="LG.badd()">＋ Add to Shelf</button>
          </div>
        </div>`
      : "";

    const renderTaxCol = (kind, label, list, bookField) => {
      const counts = {};
      books.forEach((b) => {
        counts[b[bookField]] = (counts[b[bookField]] || 0) + 1;
      });
      return `<div class="bt-tax-col">
        <div class="bt-card-lbl">${label} <span>(${list.length})</span></div>
        <div class="bt-tax-add">
          <input id="bt_new_${kind}" placeholder="New ${kind === "g" ? "genre" : "format"}…" onkeydown="if(event.key==='Enter'){event.preventDefault();LG.taxAdd('${kind}');}">
          <button type="button" class="bt-pill-btn pri" onclick="LG.taxAdd('${kind}')">＋ Add</button>
        </div>
        <div class="bt-tax-list">${list
          .map((item, idx) => {
            const isEdit = btTaxEdit && btTaxEdit.kind === kind && btTaxEdit.idx === idx;
            const isDel = btTaxDel === `${kind}:${idx}`;
            const cnt = counts[item] || 0;
            if (isEdit) {
              return `<div class="bt-tax-item is-edit">
                <input id="bt_ed_${kind}_${idx}" value="${esc(item)}" onkeydown="if(event.key==='Enter'){event.preventDefault();LG.taxSave('${kind}',${idx});}">
                <button type="button" class="bt-pill-btn pri" onclick="LG.taxSave('${kind}',${idx})">Save</button>
                <button type="button" class="bt-pill-btn" onclick="LG.taxEdit(null)">Cancel</button>
              </div>`;
            }
            return `<div class="bt-tax-item">
              <span>${esc(item)}${cnt ? ` <small>(${cnt})</small>` : ""}</span>
              <div class="bt-tax-acts">
                <button type="button" class="bt-pill-btn" onclick="LG.taxEdit('${kind}',${idx})" aria-label="Edit">✎</button>
                <button type="button" class="bt-pill-btn del${isDel ? " is-sure" : ""}" onclick="LG.taxDel('${kind}',${idx})" aria-label="Delete">${isDel ? "?" : "✕"}</button>
              </div>
            </div>`;
          })
          .join("")}</div>
      </div>`;
    };
    const taxMgr = btTaxOpen
      ? `<div class="bt-tax-mgr">
          ${btTaxErr ? `<small class="bt-tax-err">${esc(btTaxErr)}</small>` : ""}
          <div class="bt-tax-grid">
            ${renderTaxCol("g", "GENRES", savedGenres, "g")}
            ${renderTaxCol("f", "FORMATS", savedFmts, "fmt")}
          </div>
        </div>`
      : "";

    return `<div class="bt-dash">
      <div class="bt-head">
        <div>
          <h3>My Book Tracker</h3>
          <small>Your pastel bookshelf &amp; reading analytics</small>
        </div>
        <div class="bt-head-acts">
          <button type="button" class="bt-pill-btn" onclick="LG.taxToggle()">${btTaxOpen ? "Hide edit" : "⚙ Genres & Formats"}</button>
          <button type="button" class="bt-pill-btn pri" onclick="LG.toggleAdd()">${btAddOpen ? "Hide form" : "＋ Add Book"}</button>
        </div>
      </div>
      ${taxMgr}
      ${addForm}
      <div class="bt-kpis">
        <div class="bt-kpi"><span>TOTAL BOOKS</span><b>${total}</b></div>
        <div class="bt-kpi"><span>COMPLETED</span><b>${completed.length}</b></div>
        <div class="bt-kpi"><span>COMPLETION</span><b>${compPct}%</b></div>
        <div class="bt-kpi"><span>TOP GENRE</span><b>${esc(topGenre)}</b></div>
        <div class="bt-kpi"><span>TOP FORMAT</span><b>${esc(topFmt)}</b></div>
        <div class="bt-kpi"><span>TOP AUTHOR</span><b>${esc(topAuthor)}</b></div>
      </div>
      <div class="bt-quote-card">
        <span class="bt-qmark">❝</span>
        <p>${esc(quoteText)}</p>
        ${quoteBook ? `<small>— ${esc(quoteBook.t)}${quoteBook.a ? ` by ${esc(quoteBook.a)}` : ""}</small>` : ""}
      </div>
      <div class="bt-donuts">
        ${btDonutSvg("GENRE", genreCounts)}
        ${btDonutSvg("FORMAT", fmtCounts)}
        ${btDonutSvg("RATING", ratingCounts)}
      </div>
      <div class="bt-bar-card">
        <div class="bt-bar-head">
          <div class="bt-card-lbl">MONTHLY READING · ${btYear}</div>
          <div class="bt-bar-leg"><span><i style="background:#c6bdf9"></i>Started</span><span><i style="background:#f7b7d2"></i>Completed</span><button type="button" class="bt-yr-btn" onclick="LG.yrNav(-1)">◀</button><button type="button" class="bt-yr-btn" onclick="LG.yrNav(1)">▶</button></div>
        </div>
        ${barSvg}
      </div>
      ${shelfTabs}
      ${activeShelf}
      ${finderHtml}
      ${miniStrip("📖 BOOKS IN PROGRESS", reading, "No books currently being read.")}
      ${miniStrip("🔖 NEXT BOOKS TO READ (TBR)", tbr, "No books in your TBR list yet.")}
      ${miniStrip("🛍 WISHLIST BOOKS TO BUY", wishlist, "No books on your wishlist yet.")}
      ${miniStrip("💖 MY FAVOURITE BOOKS", favs, "Rate a book 5★ or tap Mark fav to feature it here.")}
    </div>`;
  };
  const vLog = () =>
    `<div class=tabs><button class="${lt == "b" ? "on" : ""}" onclick="LG.tab('b')">📚 Book Tracker</button><button class="${lt == "l" ? "on" : ""}" onclick="LG.tab('l')">💡 Lessons learnt</button></div>` +
    (lt == "b"
      ? vBooksDashboard()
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
    toggleAdd: () => {
      btAddOpen = !btAddOpen;
      R();
    },
    taxToggle: () => {
      btTaxOpen = !btTaxOpen;
      if (!btTaxOpen) {
        btTaxEdit = null;
        btTaxDel = null;
        btTaxErr = "";
      }
      R();
    },
    taxAdd: (kind) => {
      const list = kind === "g" ? ensureBtGenres() : ensureBtFmts();
      const name = (v(`bt_new_${kind}`) || "").trim();
      if (!name) {
        btTaxErr = `Enter a ${kind === "g" ? "genre" : "format"} name first.`;
        R();
        return;
      }
      if (list.some((x) => x.toLowerCase() === name.toLowerCase())) {
        btTaxErr = `“${name}” already exists.`;
        R();
        return;
      }
      list.push(name);
      btTaxErr = "";
      save();
      R();
    },
    taxEdit: (kind, idx) => {
      btTaxEdit = kind ? { kind, idx } : null;
      btTaxDel = null;
      btTaxErr = "";
      R();
    },
    taxSave: (kind, idx) => {
      const list = kind === "g" ? ensureBtGenres() : ensureBtFmts();
      const oldName = list[idx];
      if (oldName == null) return;
      const nextName = (v(`bt_ed_${kind}_${idx}`) || "").trim();
      if (!nextName) {
        btTaxErr = "Name cannot be empty.";
        R();
        return;
      }
      if (
        list.some(
          (x, i) => i !== idx && x.toLowerCase() === nextName.toLowerCase(),
        )
      ) {
        btTaxErr = `“${nextName}” already exists.`;
        R();
        return;
      }
      list[idx] = nextName;
      const field = kind === "g" ? "g" : "fmt";
      (Array.isArray(S.lg?.books) ? S.lg.books : []).forEach((b) => {
        if ((b[field] || "") === oldName) b[field] = nextName;
      });
      if (kind === "g" && btFilterGenre === oldName) btFilterGenre = nextName;
      if (kind === "f" && btFilterFmt === oldName) btFilterFmt = nextName;
      btTaxEdit = null;
      btTaxErr = "";
      save();
      R();
    },
    taxDel: (kind, idx) => {
      const list = kind === "g" ? ensureBtGenres() : ensureBtFmts();
      const target = list[idx];
      if (target == null) return;
      if (list.length <= 1) {
        btTaxErr = `Keep at least one ${kind === "g" ? "genre" : "format"}.`;
        R();
        return;
      }
      const delKey = `${kind}:${idx}`;
      if (btTaxDel !== delKey) {
        btTaxDel = delKey;
        btTaxErr = "";
        R();
        return;
      }
      list.splice(idx, 1);
      const fallback = list[0];
      const field = kind === "g" ? "g" : "fmt";
      (Array.isArray(S.lg?.books) ? S.lg.books : []).forEach((b) => {
        if ((b[field] || "") === target) b[field] = fallback;
      });
      if (kind === "g" && btFilterGenre === target) btFilterGenre = "";
      if (kind === "f" && btFilterFmt === target) btFilterFmt = "";
      btTaxDel = null;
      btTaxEdit = null;
      btTaxErr = "";
      save();
      R();
    },
    shelf: (s) => {
      btShelf = s;
      R();
    },
    fGenre: (g) => {
      btFilterGenre = g;
      R();
    },
    fFmt: (f) => {
      btFilterFmt = f;
      R();
    },
    fRat: (r) => {
      btFilterRating = r;
      R();
    },
    yrNav: (delta) => {
      btYear += delta;
      R();
    },
    pick: (bid) => {
      btSelId = bid;
      R();
    },
    badd: () => {
      const t = v("lbt").trim();
      if (!t) return;
      const g = v("lbg") || "Fiction";
      const s = +v("lbs");
      const newId = id();
      const sp = btColorFor(t + g);
      S.lg.books.push({
        id: newId,
        t,
        a: v("lba").trim(),
        g,
        fmt: v("lbf") || "Paperback",
        pages: +v("lbp") || 0,
        s,
        r: 0,
        n: "",
        q: "",
        fav: false,
        col: sp.bg,
        d: td(),
        sd: td(),
        fd: s === 1 ? td() : "",
      });
      btSelId = newId;
      btAddOpen = false;
      xp(s === 1 ? 10 : 3);
      save();
      R();
    },
    bset: (i, f, x) => {
      const b = S.lg.books.find((y) => y.id == i);
      if (!b) return;
      const prevS = b.s;
      b[f] = x;
      if (f === "s" && x === 1 && !b.fd) b.fd = td();
      if (f === "s" && x === 1 && prevS !== 1) xp(10);
      save();
      if (f !== "n" && f !== "q" && f !== "t" && f !== "a") R();
    },
    bnext: (i) => {
      const b = S.lg.books.find((y) => y.id == i);
      if (!b) return;
      b.s = (b.s + 1) % BS.length;
      if (b.s === 1) {
        if (!b.fd) b.fd = td();
        xp(10);
      }
      save();
      R();
    },
    bdel: (i) => {
      if (sure(i)) {
        S.lg.books = S.lg.books.filter((b) => b.id != i);
        if (btSelId === i) btSelId = null;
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
  const saveReset = async () => {
    save();
    R();
    return persistLocal();
  };
  const blankState = () => JSON.parse(JSON.stringify(D));
  let dis = 0;
  window.LK = {
    arch: async () => {
      alert("Firebase archive has been removed. All backups now live in your Google Drive folder \"Wonderland data\".");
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
      try {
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
        alert(
          `Removed ${oldTasks} completed task records and ${oldHabits.length} habit check-ins older than six months.`,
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
      try {
        ensureVisionBoards();
        const settings = JSON.parse(
          JSON.stringify({
            prof: S.prof,
            pos: S.pos,
            size: S.size,
            labelPos: S.labelPos,
            labelFont: S.labelFont,
            labelHide: S.labelHide,
            hideF: S.hideF,
            roomMap: S.roomMap,
            darkMode: S.darkMode,
            energy: S.energy,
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
        S.t = Date.now();
        window.guard();
        await saveReset();
        alert("Tracker data was exported and reset. Vision boards were kept.");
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
          "Permanently delete all app data on this device, including vision-board pictures? This cannot be undone.",
        )
      )
        return;
      try {
        S = blankState();
        S.t = Date.now();
        window.guard();
        await saveReset();
        localStorage.removeItem(KEY + "_guest");
        alert("All app data was deleted from this device.");
      } catch (error) {
        console.error("Full data deletion failed:", error);
        alert(`Could not clear app data: ${error.message}`);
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