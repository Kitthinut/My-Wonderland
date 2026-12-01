/* addon.js — Wonderland upgrade. Load AFTER the main script. */
(() => {
  const NEC = ["Bills", "Groceries", "Health", "Transport"], // not counted in the daily budget habit
    CAP = 1024 * 1048576, // 1 GB Firebase storage capacity
    mk = (s) => s.split("|").map((t) => ({ id: id(), t, tm: "" }));

  /* ================= THEME + ATHITI FONT ================= */
  document.head.insertAdjacentHTML(
    "beforeend",
    `
<link href="https://fonts.googleapis.com/css2?family=Athiti:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<style>
@font-face{font-family:'AthitiThai';font-style:normal;font-weight:300;src:url(https://fonts.gstatic.com/s/athiti/v14/pe0sMISdLIZIv1wAoDBCEfe_O98.woff2) format('woff2');unicode-range:U+02D7,U+0303,U+0331,U+0E00-0E7F,U+200C-200D,U+25CC}
@font-face{font-family:'AthitiThai';font-style:normal;font-weight:400;src:url(https://fonts.gstatic.com/s/athiti/v14/pe0vMISdLIZIv1wIHxJXOtY.woff2) format('woff2');unicode-range:U+02D7,U+0303,U+0331,U+0E00-0E7F,U+200C-200D,U+25CC}
@font-face{font-family:'AthitiThai';font-style:normal;font-weight:500;src:url(https://fonts.gstatic.com/s/athiti/v14/pe0sMISdLIZIv1wA-DFCEfe_O98.woff2) format('woff2');unicode-range:U+02D7,U+0303,U+0331,U+0E00-0E7F,U+200C-200D,U+25CC}
@font-face{font-family:'AthitiThai';font-style:normal;font-weight:600;src:url(https://fonts.gstatic.com/s/athiti/v14/pe0sMISdLIZIv1wA1DZCEfe_O98.woff2) format('woff2');unicode-range:U+02D7,U+0303,U+0331,U+0E00-0E7F,U+200C-200D,U+25CC}
@font-face{font-family:'AthitiThai';font-style:normal;font-weight:700;src:url(https://fonts.gstatic.com/s/athiti/v14/pe0sMISdLIZIv1wAsDdCEfe_O98.woff2) format('woff2');unicode-range:U+02D7,U+0303,U+0331,U+0E00-0E7F,U+200C-200D,U+25CC}
body{font-family:'Athiti',ui-rounded,sans-serif!important}
.f text{font-family:'Athiti',ui-rounded,sans-serif!important}
.page input,.ed input,.ed textarea{font-family:'Athiti',Mali,sans-serif!important}
.pl h5{font-family:'Athiti',Mali,sans-serif!important}
h1,h3,h4,.fl,details summary{font-family:'AthitiThai',"Dancing Script",Mali,"Brush Script MT",cursive!important}
.f text.lb{font-family:'AthitiThai',"Dancing Script",Mali,"Brush Script MT",cursive!important}
.page textarea{font-family:'AthitiThai',"Dancing Script",Mali,"Brush Script MT",cursive!important}
[style*="Dancing Script"]{font-family:'AthitiThai',"Dancing Script",Mali,cursive!important}
:root{--r:#8f6fe0;--c:#f6f1ff;--g:#ffc94d;--ok:#3f9c72;--k:#2f2a5a;--p:#ffd9ec}
body{background:#241d4f;font-size:15px}
h1{color:#ffe38f;font-size:34px!important}
h3{font-size:26px!important}h4{font-size:19px!important}.fl,details summary{font-size:16px!important}
.sheet{border-radius:30px;border-color:#c9b6ff;box-shadow:inset 0 0 0 3px #ffd9ec}
button{border-radius:999px}button.s{border-radius:12px}
input,select,textarea{border-color:#c9b6ff}
header button,.lv{background:#352b72;color:#ffe38f;border-color:#ffc94d}.lv i{background:#ffc94d}
.card,.tc,.mc{border-color:#e4d9ff}.tc{border-radius:18px}
.ab{background:#f6f1ff;border-color:#c9b6ff}
.f text.lb{fill:#3a2f7a!important}
.bar i,.chips button{background:#ffc94d}.chips button.on,button.on{background:var(--r);color:#fff;border-color:var(--r)}
.rt{display:grid;grid-template-columns:1fr;gap:8px}.rt .full{grid-column:1/-1}
.rt-time{font-size:11px;font-weight:700;color:var(--r);background:#efe8ff;padding:2px 6px;border-radius:8px;white-space:nowrap}
.pt{width:100%;border-collapse:collapse;font-size:13px}.pt td,.pt th{border:1px solid var(--p);padding:5px 6px;text-align:left}
.star{color:#ffb400;letter-spacing:1px}
.det-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px;margin-top:8px}
.dc{background:#fff;border-radius:14px;border-left:4px solid var(--r);padding:8px 9px;display:flex;flex-direction:column;gap:4px;box-shadow:0 1px 0 #00000012}
.dc.wide{grid-column:1/-1}
.dc-top{display:flex;align-items:center;gap:6px}
.dc-top img{width:34px;height:34px;border-radius:8px;object-fit:cover;flex:none}
.dc-title{font-weight:700;font-size:13.5px;line-height:1.25;flex:1;word-break:break-word}
.dc-meta{display:flex;flex-wrap:wrap;gap:4px;align-items:center;font-size:11px;color:#665f8a}
.dc-act{display:flex;justify-content:space-between;align-items:center;margin-top:2px}
.dc-act button{padding:3px 10px;font-size:12px}
.dc-act button.s{min-width:26px;min-height:26px;padding:0 5px}
.rule-card{background:#fff;border:1.5px solid #e4d9ff;border-radius:12px;padding:8px;margin:6px 0;display:flex;flex-direction:column;gap:5px}
.rule-top{display:flex;align-items:center;gap:6px}
.rule-sub{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
.cd-badge{font-weight:700;color:var(--r);background:#efe8ff;padding:2px 8px;border-radius:999px;font-size:12px}
.cap-fail{color:#c8102e;background:#ffe5ea;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700}
.cap-ok{color:#2a7a4b;background:#e3f7ec;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700}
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
<g class="w" data-k="tree" data-b="0 0"><g class="f" onclick="A.open('tree')" role="button" tabindex="0" aria-label="Routine tree"><g class="fb" id="trb"></g><image href="assets/tree.png" x="304" y="368" width="68" height="104" preserveAspectRatio="xMidYMax meet" visibility="hidden" onload="this.setAttribute('visibility','visible');this.parentNode.querySelector('.fb').style.display='none'"/><text id="trp" x="338" y="506" text-anchor="middle" font-size="10" fill="#fff" stroke="none" opacity=".85"></text><text class="lb" x="338" y="488" text-anchor="middle">Routine</text></g></g>
<g class="w" data-k="det" data-b="0 0"><g class="f" onclick="A.open('det')" role="button" tabindex="0" aria-label="Phone detox broom"><g class="fb"><path d="M72 390L58 448" stroke="#c9904f" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M46 446h24l10 26H38z" fill="#ffd36b"/><path d="M50 456l-4 16M58 456l-2 16M66 456v16M74 456l3 16" fill="none" stroke="#c9a03a" stroke-width="1.5"/><rect x="45" y="443" width="26" height="6" rx="3" fill="#ff7fae"/><use href="#h" x="52" y="406" fill="#ff7fae" stroke="none"/></g><image href="assets/broom.png" x="26" y="384" width="64" height="92" preserveAspectRatio="xMidYMax meet" visibility="hidden" onload="this.setAttribute('visibility','visible');this.parentNode.querySelector('.fb').style.display='none'"/><text class="lb" x="58" y="488" text-anchor="middle">Detox</text></g></g>`,
  );
  ["tree", "det"].forEach((k) => {
    const g = sv.querySelector(`.w[data-k=${k}]`),
      b = g.getBBox();
    centers.set(k, [b.x + b.width / 2, b.y + b.height / 2]);
  });
  applyPos();
  document
    .querySelectorAll(".f")
    .forEach((g) => (g.onkeydown = (e) => e.key == "Enter" && g.onclick()));

  /* ================= DATA ================= */
  const AH = [
    ["h_morn", "🌅 Morning routine"],
    ["h_night", "🌙 Night routine"],
    ["h_cap", "⏳ Fixed-time caps respected"],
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
    S.capFail = S.capFail || {};
    S.rules = S.rules || [];
    S.hmade = S.hmade || {};
    S.link = S.link || { bud: 0, focus: 2 };
    S.since = S.since || td();
    S.lg = S.lg || { books: [], lessons: [] };
    S.rt = S.rt || {
      m: mk(
        "Wake up & make bed|Drink water|Skincare|Stretch 5 min|Plan the day",
      ),
      n: mk(
        "Skincare|Tidy my desk|Write journal|Prepare tomorrow|Phone away, lights off",
      ),
      o: mk("Move my body|Eat real meals|Do focus sessions|Be kind to myself"),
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
        S.habits.push({ id: k, n, auto: 1 });
      } else {
        const h = S.habits.find((x) => x.id == k);
        if (h) h.auto = 1;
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
        Object.values({ ...j.am, ...j.pm }).some((x) => String(x || "").trim()))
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
        .reduce((a, x) => a + x.a, 0),
      dayRules = S.rules.filter((r) => r.d == d),
      anyCapFailed = dayRules.some((r) => S.capFail?.[d + r.id]),
      anyCapActive = dayRules.some((r) => S.rtl?.[d + r.id]);
    return {
      h_morn: rt("m"),
      h_night: rt("n"),
      h_cap:
        dayRules.length > 0 &&
        !anyCapFailed &&
        !anyCapActive &&
        (d < td() || new Date().getHours() >= 20),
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
            (k == "h_money" && !S.link.bud) ||
            (k == "h_cap" && !S.rules.some((r) => r.d == d))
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
  const prog = () => {
    const a = [...S.rt.m, ...S.rt.n, ...S.rt.o];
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

  /* ================= ROUTINE VIEW (WITH START TIME & COUNTDOWN CAPS) ================= */
  const sortRt = (arr) =>
    [...arr].sort((a, b) =>
      (a.tm || "99:99") < (b.tm || "99:99")
        ? -1
        : (a.tm || "99:99") > (b.tm || "99:99")
          ? 1
          : 0,
    );
  const rlist = (k, ti) =>
    `<div class="card full"><b>${ti}</b>` +
    sortRt(S.rt[k])
      .map(
        (x) =>
          `<div class=row style="justify-content:flex-start;gap:6px"><input type=checkbox style="width:auto" ${rtOn(x.id) ? "checked" : ""} onchange="RT.tk('${x.id}')">${x.tm ? `<span class=rt-time>${esc(x.tm)}</span>` : ""}<span style="flex:1;${rtOn(x.id) ? "text-decoration:line-through;opacity:.6" : ""}">${esc(x.t)}</span><input type=time value="${esc(x.tm || "")}" style="width:94px;padding:3px 5px;font-size:12px" onchange="RT.tm('${k}','${x.id}',this.value)" aria-label="Start time"><button class=s onclick="RT.del('${k}','${x.id}')">${dc == x.id ? "?" : "✕"}</button></div>`,
      )
      .join("") +
    `<div class=row><input id=ra_${k} placeholder="Add routine item…" onkeydown="event.key=='Enter'&&RT.add('${k}')"><input id=rat_${k} type=time style="max-width:105px" aria-label="Start time"><button class=s onclick="RT.add('${k}')">＋</button></div></div>`;
  const vTree = () => {
    const p = prog(),
      all = [...S.rt.m, ...S.rt.n, ...S.rt.o],
      dn = all.filter((x) => rtOn(x.id)).length,
      rl = S.rules
        .filter((r) => r.d == td())
        .sort((a, b) => (a.h < b.h ? -1 : 1));
    return (
      `<div class=sum><span>Tree growth<br><b>${Math.round(p * 100)}%</b></span><span>Routine done<br><b>${dn}/${all.length}</b></span></div><div class=bar><i style="width:${p * 100}%"></i></div><small>Ticks reset every day. Finishing all of Morning or Night ticks that habit automatically.</small><div class=rt style="margin-top:8px">${rlist("m", "🌅 Morning routine")}${rlist("n", "🌙 Night routine")}${rlist("o", "🌸 Overall routine")}<div class="card full"><b>⏱ Fixed-time caps &amp; anti-doomscroll timer (${td()})</b><small>Tick when you start (e.g. doomscrolling) to start the countdown. Stop &amp; untick before time runs out to satisfy your goal and earn the habit! If the timer finishes while still active, it notifies you.</small>` +
      (rl
        .map((r) => {
          const isRunning = T.run && T.ruleId === r.id,
            active = rtOn(r.id),
            failed = !!S.capFail?.[td() + r.id],
            inPresets = (S.presets || []).some((pr) => pr.ruleId === r.id),
            mins = r.dur || 15;
          return `<div class=rule-card><div class=rule-top><input type=checkbox style="width:auto" ${active ? "checked" : ""} onchange="RT.rtk('${r.id}',this.checked)" aria-label="Start or stop cap timer"><span class=rt-time>${esc(r.h)}</span><b style="flex:1">${esc(r.t)}</b>${failed ? `<span class=cap-fail>Exceeded</span>` : !active ? `<span class=cap-ok>Under cap</span>` : ""}<button class=s onclick="RT.rdel('${r.id}')">${dc == r.id ? "?" : "✕"}</button></div><div class=rule-sub><span style="font-size:12px">Limit: <input type=number min=1 max=180 value="${mins}" style="width:54px;padding:2px 5px;font-size:12px" onchange="RT.rdur('${r.id}',this.value)"> min</span><span>${isRunning ? `<span class=cd-badge id=rclk>⏳ ${fmt(T.left)}</span> <button class=s onclick="RT.rtk('${r.id}',false)">⏹ Stop</button>` : `<button class=s onclick="RT.rtk('${r.id}',true)">▶ Start timer</button>`}<button class="s ${inPresets ? "on" : ""}" onclick="RT.rpreset('${r.id}')" title="Save to Timer Presets">${inPresets ? "✔ Preset" : "📌 Preset"}</button></span></div></div>`;
        })
        .join("") || "<p>No fixed-time caps today.</p>") +
      `<div class=row><input id=rrt placeholder="Task (e.g. Doomscrolling cap)"><input id=rrh type=time value="09:00" style="max-width:100px"><input id=rrd type=number min=1 max=180 value="15" placeholder="Min" style="max-width:66px"><button class=s onclick="RT.radd()">＋</button></div><small>Linked to the “⏳ Fixed-time caps respected” habit (auto-ticks at 8 PM if you stayed under your cap all day).</small></div></div>`
    );
  };
  window.RT = {
    tk: (i) => {
      S.rtl[td() + i] = !S.rtl[td() + i];
      if (S.rtl[td() + i]) xp(2);
      save();
      R();
      drawTree();
    },
    rtk: (i, start) => {
      const r = S.rules.find((x) => x.id == i);
      if (!r) return;
      if (start) {
        S.rtl[td() + i] = true;
        delete S.capFail[td() + i];
        A.tstartCustom(r.dur || 15, r.t, r.id);
      } else {
        S.rtl[td() + i] = false;
        if (T.ruleId === i) A.trs();
        xp(3);
      }
      syncH();
      save();
      R();
    },
    tm: (k, i, val) => {
      const it = S.rt[k].find((x) => x.id == i);
      if (it) {
        it.tm = val;
        save();
        R();
      }
    },
    add: (k) => {
      const t = $("#ra_" + k).value.trim(),
        tm = $("#rat_" + k)?.value || "";
      if (t) {
        S.rt[k].push({ id: id(), t, tm });
        save();
        R();
        drawTree();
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
    radd: () => {
      const t = v("rrt").trim(),
        h = v("rrh"),
        dur = Math.max(1, Math.min(180, +v("rrd") || 15));
      if (!t || !h) return;
      S.rules.push({ id: id(), d: td(), h, t, dur });
      const P = (S.plan[td()] = S.plan[td()] || {});
      P.s = P.s || {};
      if (!P.s[+h.slice(0, 2)]) P.s[+h.slice(0, 2)] = `${t} (${h})`;
      syncH();
      save();
      R();
    },
    rdur: (i, val) => {
      const r = S.rules.find((x) => x.id == i);
      if (r) {
        r.dur = Math.max(1, Math.min(180, +val || 15));
        const p = (S.presets || []).find((x) => x.ruleId == i);
        if (p) p.f = r.dur;
        save();
      }
    },
    rpreset: (i) => {
      const r = S.rules.find((x) => x.id == i);
      if (!r) return;
      S.presets = S.presets || [];
      const ex = S.presets.findIndex((p) => p.ruleId == i);
      if (ex >= 0) {
        S.presets.splice(ex, 1);
      } else {
        S.presets.push({
          id: id(),
          n: r.t,
          f: r.dur || 15,
          b: 5,
          ruleId: r.id,
        });
      }
      save();
      R();
    },
    rdel: (i) => {
      if (sure(i)) {
        if (T.ruleId === i) A.trs();
        S.rules = S.rules.filter((x) => x.id != i);
        syncH();
        save();
        R();
      }
    },
  };

  /* ================= PHONE DETOX (BROOM: COMPACT CARDS + BOTTOM REORDERABLE PRIORITIES) ================= */
  let pe = 0,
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
  const dcard = (x) => {
    const ed = de == x.id,
      ago2 = -dd(x.l);
    return (
      `<div class="dc ${ed ? "wide" : ""}"><div class=dc-top>${x.img ? `<img src="${esc(x.img)}" alt="">` : ""}<div class=dc-title>${esc(x.n)}</div></div><div class=tags>${x.tg.map((t) => `<em style="background:${tcol(t)}26;color:${tcol(t)}">${esc(t)}</em>`).join("")}</div><div class=dc-meta><span>⏱ ${x.m}m</span><span>·</span><span style="color:var(--ok);font-weight:700">✓ ${x.c}×</span>${x.l ? `<span>· ${ago2 ? ago2 + "d ago" : "today"}</span>` : ""}</div><div class=dc-act><button onclick="DX.done('${x.id}')">Done</button><span><button class=s onclick="DX.ed('${x.id}')" aria-label="Edit">${ed ? "✔" : "✎"}</button><button class=s onclick="DX.del('${x.id}')" aria-label="Delete">${dc == x.id ? "?" : "✕"}</button></span></div>` +
      (ed
        ? `<div class=ed><label class=fl>Name<input value="${esc(x.n)}" onchange="DX.set('${x.id}','n',this.value)"></label><label class=fl>Tags (comma separated)<input value="${esc(x.tg.join(", "))}" onchange="DX.set('${x.id}','tg',this.value)"></label><div class=row><label class=fl style="flex:1">Minutes<input type=number value="${x.m}" onchange="DX.set('${x.id}','m',this.value)"></label><label class=fl style="flex:1">Times done<input type=number value="${x.c}" onchange="DX.set('${x.id}','c',this.value)"></label></div><label class=fl>Image link (optional)<input value="${esc(x.img)}" onchange="DX.set('${x.id}','img',this.value)"></label></div>`
        : "") +
      `</div>`
    );
  };
  const vDet = () =>
    `<div class=row><h4 style="margin:0">🧹 Phone detox activities</h4><button onclick="DX.add()">＋ New</button></div><div class=det-grid>${S.det.map(dcard).join("")}</div>` +
    (S.det.length ? "" : "<p>Tap ＋ New to add an activity.</p>") +
    `<div class=row style="margin-top:16px;flex-wrap:wrap"><h4 style="margin:0">⭐ Priorities</h4><span><button class=s onclick="DX.psort(-1)" title="Highest priority first">High → Low</button><button class=s onclick="DX.psort(1)" title="Lowest priority first">Low → High</button><button class=s onclick="DX.pe()">${pe ? "✔ Done" : "✎ Edit"}</button></span></div><div class=sc><table class=pt><tr><th>Order</th><th>Priority</th><th>Focus</th><th>Importance</th>${pe ? "<th></th>" : ""}</tr>` +
    S.pri
      .map((p, idx) =>
        pe
          ? `<tr><td style="white-space:nowrap"><button class=s onclick="DX.pmove(${idx},-1)" ${idx == 0 ? "disabled" : ""}>↑</button><button class=s onclick="DX.pmove(${idx},1)" ${idx == S.pri.length - 1 ? "disabled" : ""}>↓</button></td><td><select onchange="DX.ps('${p.id}','s',+this.value)">${[1, 2, 3, 4, 5].map((n) => `<option ${n == p.s ? "selected" : ""}>${n}</option>`).join("")}</select></td><td><input value="${esc(p.f)}" onchange="DX.ps('${p.id}','f',this.value)"></td><td><input value="${esc(p.i)}" onchange="DX.ps('${p.id}','i',this.value)"></td><td><button class=s onclick="DX.pdel('${p.id}')">${dc == p.id ? "?" : "✕"}</button></td></tr>`
          : `<tr><td style="white-space:nowrap"><button class=s onclick="DX.pmove(${idx},-1)" ${idx == 0 ? "disabled" : ""}>↑</button><button class=s onclick="DX.pmove(${idx},1)" ${idx == S.pri.length - 1 ? "disabled" : ""}>↓</button></td><td class=star>${"★".repeat(p.s)}</td><td>${esc(p.f)}</td><td>${esc(p.i)}</td></tr>`,
      )
      .join("") +
    `</table></div>` +
    (pe
      ? `<div class=row><button class=s onclick="DX.padd()">＋ Add priority</button></div>`
      : "");
  window.DX = {
    pe: () => {
      pe = !pe;
      R();
    },
    psort: (dir) => {
      S.pri.sort((a, b) => (a.s - b.s) * dir);
      save();
      R();
    },
    pmove: (idx, dir) => {
      const to = idx + dir;
      if (to < 0 || to >= S.pri.length) return;
      const [item] = S.pri.splice(idx, 1);
      S.pri.splice(to, 0, item);
      save();
      R();
    },
    ps: (i, f, x) => {
      S.pri.find((p) => p.id == i)[f] = x;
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
  const jf = (j, s, k, l, r) =>
    `<label class=fl>${l}</label><textarea rows=${r || 2} oninput="JN.t('${s}','${k}',this.value)">${esc((j[s] || {})[k])}</textarea>`;
  const vJrn = () => {
    const j = S.jr[jd] || {},
      af = pick([...S.affs, ...AF], jd, j.ao);
    return (
      `<div class=row><button class=s onclick="JN.day(-1)">◀</button><input type=date value="${jd}" onchange="JN.set(this.value)" style="max-width:170px"><button class=s onclick="JN.day(1)">▶</button></div>` +
      `<h4>🌤 Weather</h4><div class=chips>${WX.map((w, i) => `<button class="s ${j.wx === i ? "on" : ""}" onclick="JN.wx(${i})">${w}</button>`).join("")}</div><label class=fl>🌡 Temperature (°C)</label><input type=number value="${j.temp ?? ""}" onchange="JN.f('temp',this.value)"><h4>🐈 Mood</h4><div class=cats>${[0, 1, 2, 3, 4].map((m) => `<button class="cat ${j.mood === m ? "on" : ""}" onclick="JN.mood(${m})" aria-label="${MN[m]}">${cat(m)}</button>`).join("")}</div>` +
      `<div class=tabs style="margin-top:10px"><button class="${jt == "am" ? "on" : ""}" onclick="JN.tab('am')">☀️ Morning</button><button class="${jt == "pm" ? "on" : ""}" onclick="JN.tab('pm')">🌙 Night</button></div>` +
      (jt == "am"
        ? `<div class=card style="text-align:center"><small>Affirmation of the day</small><div style="font-size:22px;font-weight:700;color:var(--r)">${esc(af)}</div><button class=s onclick="JN.shuf()">🔀 Another</button></div><details><summary>My affirmations (saved to your account)</summary>${S.affs.map((a, i) => `<div class=row><span>${esc(a)}</span><button class=s onclick="JN.adel(${i})">✕</button></div>`).join("")}<div class=row><input id=afn placeholder="Write your own affirmation"><button onclick="JN.aadd()">Add</button></div></details>` +
          jf(j, "am", "int", "Today's intention") +
          jf(j, "am", "gra", "Grateful for", 3) +
          jf(j, "am", "goal", "Top goal today")
        : jf(j, "pm", "well", "What went well") +
          jf(j, "pm", "les", "A lesson I learned") +
          `<button class=s onclick="JN.tolog()">📚 Add lesson to my Logs</button>` +
          jf(j, "pm", "win", "A win I'm celebrating") +
          jf(j, "pm", "ref", "Reflection", 3))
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
    `<h4>🔗 Habit links</h4><div class=card><label class=fl>Daily spending budget (skips Bills, Groceries, Health, Transport). 0 = off<input id=lkb type=number min=0 value="${S.link.bud}"></label><label class=fl>Focus sessions needed for “Read & study”<input id=lkf type=number min=1 value="${S.link.focus}"></label><button style="width:100%;margin-top:6px" onclick="LK.save()">Save links</button><small>Linked habits tick themselves from your meals, food goals, water, focus timer, money, journal, routines and fixed-time caps. Today's “under budget” & “caps respected” habits tick after 8 PM.</small></div><button style="width:100%" onclick="LK.export()">⬇ Export all data to Excel</button><button class=s style="margin-top:6px" onclick="LK.export(1)">Export, then clean old data</button>`;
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
    [
      "hl",
      "jr",
      "plan",
      "notes",
      "mj",
      "water",
      "focus",
      "tdn",
      "rtl",
      "capFail",
    ].forEach((k) => {
      const o = S[k];
      if (o)
        Object.keys(o).forEach((x) => {
          if (x.slice(0, 10) < lim) {
            delete o[x];
            n++;
          }
        });
    });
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
          r.length &&
          XLSX.utils.book_append_sheet(W, XLSX.utils.json_to_sheet(r), n),
        hn = Object.fromEntries(S.habits.map((h) => [h.id, h.n]));
      add(
        "Habits",
        Object.keys(S.hl)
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
        S.food.map(({ img, ...x }) => x),
      );
      add("Money", S.money);
      add(
        "Done tasks",
        (S.doneTasks || []).map((x) => ({
          date: x.completedDate,
          task: x.task.n,
          points: x.points,
        })),
      );
      add(
        "Water",
        Object.entries(S.water)
          .sort()
          .map(([date, glasses]) => ({ date, glasses })),
      );
      add(
        "Focus",
        Object.entries(S.focus)
          .sort()
          .map(([date, sessions]) => ({ date, sessions })),
      );
      add("Book logs", S.lg.books);
      add("Lessons", S.lg.lessons);
      add(
        "Detox",
        S.det.map(({ img, tg, ...x }) => ({ ...x, tags: tg.join(", ") })),
      );
      XLSX.writeFile(W, `wonderland-${td()}.xlsx`);
    } catch {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(S)], { type: "application/json" }),
      );
      a.download = `wonderland-${td()}.json`;
      a.click();
    }
    if (clean) {
      const before = bytes(),
        n = cleanup();
      save();
      R();
      alert(
        `Exported, then removed ${n} old entries.\nData size: ${(before / 1048576).toFixed(2)} MB → ${(bytes() / 1048576).toFixed(2)} MB.`,
      );
    }
  }
  let dis = 0;
  window.LK = {
    save: () => {
      S.link = { bud: +v("lkb") || 0, focus: Math.max(1, +v("lkf") || 2) };
      save();
      R();
    },
    export: exportX,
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
    b.innerHTML = `⚠ Storage is ${Math.round(pc * 100)}% full (${(bytes() / 1048576).toFixed(2)} MB of 1 GB). Export your data to Excel, then clean old entries to free space. <button class=s onclick="LK.export(1)">Export & clean</button> <button class=s onclick="LK.dis()">Later</button>`;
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
  window.guard = () => {
    try {
      seed();
      syncH();
      drawTree();
      banner();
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