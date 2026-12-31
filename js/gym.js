/* js/gym.js — Multi-Room Slider & Wonderland Gym Room (Wall TV + Walk Machine + Fridge + Habits)
   v2.2: Wonderland-themed quest cards & progress UI, working Add / Edit / Delete quests for every attribute,
   starter templates, weekly-goal tracking, XP refunds on undo, safer host hooks.
   Same data model (S.gym) and same host hooks (S, td, dd, esc, id, xp, save, R, show, A.open, window.guard). */
(() => {
  /* ================= 1. STYLES ================= */
  document.head.insertAdjacentHTML(
    "beforeend",
    `
<style>
:root {
  --g-ink: #3b3038; --g-deep: #4a3f52; --g-violet: #8f7bb5; --g-soft: #8a7b90;
  --g-lav: #efe7f6; --g-line: #ece2e6; --g-paper: #fffdf9; --g-gold: #dfb96e; --g-gold2: #f3dfae;
  --g-rose: #c9647f; --g-mint: #5a9b76; --g-serif: Georgia, "Times New Roman", serif;
  --suit-heart: #c9647f; --suit-diamond: #c99a3f; --suit-spade: #7d7bb5; --suit-club: #5a9b76;
  --suit-heart-soft: #fbe8ec; --suit-diamond-soft: #fbf1dc; --suit-spade-soft: #ecebfa; --suit-club-soft: #e6f2ea;
}

/* ---------- Room switcher (segmented control) ---------- */
#room-nav {
  display: flex; align-items: center; justify-content: center; gap: 8px;
  margin: 6px auto 6px; width: 100%; max-width: 520px; padding: 0 12px;
}
.r-seg {
  display: inline-flex; background: #241d4f;
  border: 1.5px solid #ffd36b; box-shadow: 0 3px 12px rgba(20, 14, 52, 0.28);
  border-radius: 999px; padding: 2px; gap: 2px;
}
.r-tab {
  border: 0; background: transparent; color: var(--g-lav); font: inherit; font-size: 13px;
  font-weight: 600; padding: 6px 16px; border-radius: 999px; cursor: pointer;
  transition: background .18s, color .18s;
}
.r-tab.on { background: var(--g-gold); color: var(--g-ink); }
.r-tab:focus-visible, .g-btn:focus-visible, .g-seg button:focus-visible,
.q-card:focus-visible, .q-chk:focus-visible, .mv:focus-visible, .q-ico:focus-visible,
.g-stat:focus-visible, .g-attr:focus-visible { outline: 2px solid var(--g-gold); outline-offset: 2px; }
.r-hint { font-size: 11px; color: #8f7be0; }
.r-hide-btn {
  border: 1px solid rgba(143, 123, 224, 0.35);
  background: rgba(255, 255, 255, 0.72);
  color: #4b3d86;
  font: inherit;
  font-size: 11px;
  font-weight: 700;
  padding: 5px 10px;
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
}
.r-hide-btn:hover { background: #fff; }
#room-nav.is-hidden { margin: 2px auto 4px; justify-content: flex-end; }
#room-nav.is-hidden .r-seg,
#room-nav.is-hidden .r-hint { display: none; }
[data-theme="dark"] .r-hide-btn {
  background: rgba(34, 24, 52, 0.85);
  color: #e2d8ff;
  border-color: rgba(190, 165, 248, 0.35);
}

/* ---------- Room viewport ---------- */
#room-stage { position: relative; width: 100%; overflow: hidden; touch-action: pan-y; }
#room-track {
  display: flex; width: 200%;
  transition: transform .36s cubic-bezier(.22, 1, .36, 1); will-change: transform;
}
.room-pane { width: 50%; flex-shrink: 0; display: flex; justify-content: center; align-items: flex-start; padding: 0 10px; }
.room-pane svg {
  width: 100%;
  max-width: min(94vw, 520px);
  height: auto;
  display: block;
}
@media (min-width: 640px) {
  #room-nav { max-width: min(92vw, 760px); }
  .r-tab { font-size: 14px; padding: 7px 20px; }
  .room-pane svg {
    max-width: min(88vw, 680px, calc((100dvh - 175px) * 0.6667));
  }
}
@media (min-width: 901px) {
  #room-nav { max-width: min(92vw, 960px); }
  .room-pane svg {
    max-width: min(86vw, 720px, calc((100dvh - 165px) * 0.6667));
  }
}
@media (min-width: 1181px) {
  #room-nav { max-width: min(92vw, 1040px); }
  .room-pane svg {
    max-width: min(760px, calc((100dvh - 165px) * 0.6667));
  }
}
@media (prefers-reduced-motion: reduce) {
  #room-track, .q-card, .g-bar i { transition: none !important; }
  .g-bar i::after { animation: none !important; }
}

/* ---------- Shared bits ---------- */
.g-seg {
  display: flex; background: #efe9ff;
  border: 1px solid #dfd5f6;
  border-radius: 14px; padding: 3px; gap: 3px; margin-bottom: 8px;
}
.g-seg button {
  flex: 1; border: 0; background: transparent; color: #5a4a8f; font: inherit; font-size: 13px;
  font-weight: 600; padding: 6px 4px; border-radius: 10px; cursor: pointer; white-space: nowrap;
}
.g-seg button.on { background: #fff; color: var(--g-ink); box-shadow: 0 2px 6px rgba(53,43,114,.12), inset 0 -2px 0 var(--g-gold); }
.g-btn {
  border: 1px solid #d5c8f5; background: #fff;
  color: #3a2f7a; font: inherit; font-size: 13px;
  font-weight: 600; padding: 6px 12px; border-radius: 10px; cursor: pointer;
}
.g-btn:hover { background: #f8f4ff; }
.g-btn.pri { background: #7c60d0; color: #fff; border-color: #6b4fc2; }
.g-btn.pri:hover { background: #5a41b2; }
.g-btn.gold { background: #e8c36e; color: var(--g-ink); border-color: #d6ad4e; }
.g-btn.danger { background: #fff0f4; color: #b82952; border-color: #f3b8ca; }
.g-btn.sm { padding: 4px 8px; font-size: 12px; }
.g-btn.block { width: 100%; padding: 11px; font-size: 15px; font-family: var(--g-serif); letter-spacing: .3px; }
.g-bar { height: 8px; background: rgba(120,100,190,.18); border-radius: 99px; overflow: hidden; }
.g-bar i {
  display: block; height: 100%; border-radius: 99px; transition: width .3s; position: relative;
  background: linear-gradient(90deg, #ffb347, var(--g-gold), var(--g-gold2));
}
.g-bar i::after {
  content: ""; position: absolute; inset: 0;
  background: linear-gradient(110deg, transparent 30%, rgba(255,255,255,.55) 50%, transparent 70%);
  background-size: 200% 100%; animation: g-shine 2.8s linear infinite;
}
@keyframes g-shine { from { background-position: 200% 0; } to { background-position: -200% 0; } }
.g-bar.lt { background: rgba(255,255,255,.2); }
.g-sub { font-size: 12px; color: var(--g-soft); }
.g-empty {
  text-align: center; padding: 20px 10px; color: var(--g-soft); font-size: 13px;
  border: 1.5px dashed #c9b6ff; border-radius: 14px; background: #faf7ff;
}
.g-empty b { display: block; font-size: 22px; margin-bottom: 4px; color: #b3a5e0; }
.g-h {
  display: flex; align-items: center; gap: 8px; margin: 12px 0 6px;
  font-family: var(--g-serif); font-size: 13px; font-weight: 700; color: #5a4a8f; letter-spacing: .6px; text-transform: uppercase;
}
.g-h::before, .g-h::after { content: ""; flex: 1; height: 1px; background: linear-gradient(90deg, transparent, #c9b6ff, transparent); }

/* ---------- Week strip (7 gems) ---------- */
.g-week { display: flex; gap: 5px; margin-top: 8px; }
.g-wd { flex: 1; text-align: center; font-size: 9px; letter-spacing: .5px; text-transform: uppercase; opacity: .9; }
.g-wd i {
  display: flex; align-items: center; justify-content: center; margin: 2px auto 0;
  width: 22px; height: 22px; border-radius: 7px; transform: rotate(45deg) scale(.82);
  border: 1.5px solid rgba(255,255,255,.35); background: rgba(255,255,255,.08); font-style: normal;
}
.g-wd i b { transform: rotate(-45deg); font-size: 11px; color: transparent; }
.g-wd.on i { background: var(--g-gold); border-color: var(--g-gold2); box-shadow: 0 0 8px rgba(255,201,77,.6); }
.g-wd.on i b { color: var(--g-ink); }
.g-wd.today span { color: var(--g-gold2); font-weight: 800; }

/* ---------- TV: hero ---------- */
.g-hero {
  position: relative; overflow: hidden;
  background: linear-gradient(135deg, #2e2463 0%, #46358c 60%, #6b489c 100%);
  color: #fff8ff; border-radius: 18px; padding: 12px; margin-bottom: 8px; border: 2px solid var(--g-gold);
  box-shadow: 0 6px 18px rgba(46,36,99,.35), inset 0 0 0 3px rgba(255,201,77,.15);
}
.g-hero::after {
  content: "♠ ♥ ♣ ♦"; position: absolute; right: 10px; top: 28px; font-size: 20px; letter-spacing: 6px;
  color: rgba(255,227,143,.14); font-family: var(--g-serif); pointer-events: none;
}
.g-hero-top { display: flex; justify-content: space-between; font-size: 11px; color: var(--g-gold2); font-weight: 600; }
.g-class { font-family: var(--g-serif); font-size: 26px; font-weight: 700; letter-spacing: 1.2px; margin-top: 2px; text-shadow: 0 2px 8px rgba(0,0,0,.35); }
.g-tag { font-size: 12px; opacity: .88; font-style: italic; }
.g-xp { display: flex; align-items: center; gap: 8px; margin-top: 8px; font-size: 11px; }
.g-xp .g-bar { flex: 1; }
.g-stats { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; margin-top: 10px; }
.g-stat {
  background: rgba(24,18,56,.6); border: 1px solid rgba(255,217,236,.3);
  border-radius: 10px; padding: 5px 2px; text-align: center; cursor: pointer;
}
.g-stat em { display: block; font-style: normal; font-size: 13px; line-height: 1.1; }
.g-stat b { display: block; font-size: 15px; color: var(--g-gold2); line-height: 1.15; }
.g-stat span { font-size: 8.5px; text-transform: uppercase; opacity: .85; letter-spacing: .2px; }
.g-stat.top { border-color: var(--g-gold); background: rgba(255,201,77,.2); }

/* ---------- TV: tiles & attribute bars ---------- */
.g-tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-bottom: 8px; }
.g-tile {
  background: var(--g-paper); border: 1.5px solid var(--g-line); border-radius: 12px; padding: 7px 6px; text-align: center;
  box-shadow: inset 0 -3px 0 rgba(255,201,77,.45);
}
.g-tile b { display: block; font-family: var(--g-serif); font-size: 19px; color: #3a2f7a; line-height: 1.1; }
.g-tile small { font-size: 10px; color: var(--g-soft); }
.g-lvl-box {
  display: flex; align-items: center; gap: 10px; background: var(--g-deep); color: #fff;
  border-radius: 16px; padding: 10px; border: 1.5px solid var(--g-gold); margin-bottom: 8px;
}
.g-lvl-badge {
  background: linear-gradient(135deg, #ff7fae, #ff9e5e); border-radius: 12px;
  padding: 6px 10px; text-align: center; min-width: 56px; box-shadow: 0 0 0 2px rgba(255,255,255,.25);
}
.g-lvl-badge b { display: block; font-family: var(--g-serif); font-size: 22px; line-height: 1; }
.g-lvl-badge small { font-size: 9px; font-weight: 700; letter-spacing: 1px; }
.g-attr { display: grid; grid-template-columns: 104px 1fr 38px; align-items: center; gap: 8px; padding: 7px 2px; cursor: pointer; border-radius: 8px; }
.g-attr:hover { background: #faf7ff; }
.g-attr + .g-attr { border-top: 1px solid #efe9ff; }
.g-attr-name { font-size: 12px; font-weight: 700; letter-spacing: .3px; color: #3a2f7a; white-space: nowrap; }
.g-attr-val { text-align: right; font-family: var(--g-serif); font-size: 16px; font-weight: 700; color: #3a2f7a; }

/* ---------- Walk machine: list & quest forms ---------- */
.q-top {
  background: linear-gradient(135deg, #261e54, #3b2d7c); color: #fff; border-radius: 16px; padding: 10px 12px;
  margin-bottom: 8px; border: 2px solid var(--g-gold); box-shadow: inset 0 0 0 3px rgba(255,201,77,.12);
}
.q-top-row { display: flex; justify-content: space-between; align-items: baseline; }
.q-day { font-family: var(--g-serif); font-size: 24px; font-weight: 700; line-height: 1; letter-spacing: .8px; }
.q-day small { font-size: 12px; opacity: .7; font-weight: 500; }
.q-top .g-bar { margin-top: 8px; }
.q-form {
  background: #f6f1ff; border: 1.5px solid #c9b6ff; border-radius: 14px;
  padding: 10px; margin-bottom: 8px; display: flex; flex-direction: column; gap: 7px;
}
.q-form-title { font-family: var(--g-serif); font-size: 12px; font-weight: 700; color: #3a2f7a; text-transform: uppercase; letter-spacing: .6px; }
.q-form-row { display: flex; gap: 6px; flex-wrap: wrap; }
.q-form input, .q-form select, .mv-add input {
  flex: 1; min-width: 0; border: 1.5px solid #c9b6ff; border-radius: 10px;
  padding: 7px 9px; font: inherit; font-size: 13px; background: #fff; color: var(--g-ink);
}
.q-form input.bad { border-color: #e0446f; background: #fff5f8; }
.q-form label { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 72px; font-size: 11px; font-weight: 600; color: #5a4a8f; }
.q-form-acts { display: flex; gap: 6px; justify-content: flex-end; margin-top: 2px; }

/* Quest = playing card */
.q-card {
  position: relative; overflow: hidden;
  display: flex; align-items: center; gap: 10px; padding: 10px 10px 10px 12px; margin-bottom: 8px;
  border-radius: 14px; background: var(--g-paper); border: 2px solid var(--g-line); cursor: pointer;
  box-shadow: 0 2px 0 #e4d9ff; transition: transform .14s, box-shadow .14s;
}
.q-card::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 5px; background: var(--qc, #8f7be0); }
.q-card::after {
  content: attr(data-suit); position: absolute; right: 52px; bottom: -12px; font-family: var(--g-serif);
  font-size: 54px; line-height: 1; color: var(--qc, #8f7be0); opacity: .1; pointer-events: none;
}
.q-card:hover { transform: translateY(-1px); box-shadow: 0 6px 14px rgba(53,43,114,.16); }
.q-card.done { background: #f0faf4; border-color: #b8e2cc; }
.q-card.done::before { background: var(--g-mint); }
.q-card.skipped { opacity: .75; background: #f7f5fb; }
.q-chk {
  width: 38px; height: 38px; border-radius: 50%; border: 2px solid var(--g-gold); background: #fff;
  color: transparent; font-size: 17px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0;
  box-shadow: inset 0 0 0 3px #fff5d6;
}
.q-chk:hover { background: #fff5d6; }
.q-card.done .q-chk { background: var(--g-mint); border-color: var(--g-mint); color: #fff; box-shadow: none; }
.q-main { flex: 1; min-width: 0; position: relative; z-index: 1; }
.q-title { font-family: var(--g-serif); font-size: 15px; font-weight: 700; color: var(--g-ink); line-height: 1.2; display: flex; align-items: center; gap: 6px; }
.q-suit { color: var(--qc, #8f7be0); font-size: 14px; flex-shrink: 0; }
.q-title span.t { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.q-card.done .q-title span.t { text-decoration: line-through; opacity: .65; }
.q-fire { font-size: 11px; font-weight: 700; color: #b8741a; background: #fff1d4; border-radius: 8px; padding: 0 6px; flex-shrink: 0; }
.q-wk { font-size: 10.5px; font-weight: 700; color: #5a4a8f; background: #efe9ff; border-radius: 8px; padding: 0 6px; flex-shrink: 0; }
.q-wk.hit { color: #1f6b49; background: #d9f2e5; }
.q-meta { font-size: 11.5px; color: var(--g-soft); margin: 2px 0 5px; display: flex; gap: 8px; flex-wrap: wrap; }
.q-acts { display: flex; align-items: center; gap: 2px; flex-shrink: 0; position: relative; z-index: 1; }
.q-ico {
  border: 0; background: transparent; color: #8f7be0; font-size: 14px;
  width: 28px; height: 28px; border-radius: 7px; cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center; padding: 0;
}
.q-ico:hover { background: #efe9ff; color: #3a2f7a; }
.q-ico.del:hover { background: #ffe6ee; color: #b82952; }
.q-go { color: #b3a5e0; font-size: 20px; flex-shrink: 0; padding-left: 2px; position: relative; z-index: 1; }

/* ---------- Walk machine: workout detail ---------- */
.ws-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; margin-bottom: 8px; }
.ws-top-r { display: flex; gap: 6px; }
.ws-banner {
  background: linear-gradient(135deg, #281f57, #593d99); color: #fff;
  border-radius: 16px; padding: 12px; border: 2px solid var(--g-gold); margin-bottom: 8px;
  box-shadow: inset 0 0 0 3px rgba(255,201,77,.12);
}
.ws-banner h3 { margin: 0 0 6px; font-family: var(--g-serif); font-size: 19px; color: #fff; letter-spacing: .4px; }
.ws-pills { display: flex; flex-wrap: wrap; gap: 5px; }
.ws-pills span { background: rgba(0,0,0,.35); padding: 2px 8px; border-radius: 8px; color: var(--g-gold2); font-size: 11px; font-weight: 700; }
.ws-banner .g-bar { margin-top: 9px; }
.mv-list { margin: 10px 0; }
.mv {
  display: flex; align-items: center; gap: 9px; padding: 8px 9px; margin-bottom: 5px;
  background: var(--g-paper); border: 1.5px solid var(--g-line); border-radius: 11px; cursor: pointer; font-size: 14px;
}
.mv:hover { border-color: #c9b6ff; }
.mv.done { background: #f0faf4; border-color: #b8e2cc; }
.mv .bx {
  width: 22px; height: 22px; border-radius: 7px; border: 2px solid var(--g-gold); flex-shrink: 0;
  display: flex; align-items: center; justify-content: center; font-size: 13px; color: transparent; background: #fff;
}
.mv.done .bx { background: var(--g-mint); border-color: var(--g-mint); color: #fff; }
.mv .nm { flex: 1; min-width: 0; }
.mv.done .nm { text-decoration: line-through; opacity: .65; }
.mv .st { font-size: 12px; font-weight: 700; color: #8f6fe0; }
.mv .x { border: 0; background: transparent; color: #b3a5e0; font-size: 15px; cursor: pointer; padding: 0 3px; border-radius: 6px; }
.mv .x:hover { color: #3a2f7a; background: #efe9ff; }
.mv .x.rm:hover { color: #b82952; background: #ffe6ee; }
.mv .x.mv-ord, .mv-head-bar .x.mv-ord, .mv-draft-row .x.mv-ord { font-size: 12px; font-weight: 800; padding: 1px 4px; color: #7d68b8; }
.mv .x:disabled, .mv-head-bar .x:disabled, .mv-draft-row .x:disabled { opacity: 0.25; cursor: default; pointer-events: none; }
.mm-attr-field { flex: 1 1 100%; min-width: 100%; }
.mm-attr-pick { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 4px; }
.mm-attr-opt {
  display: inline-flex !important;
  flex-direction: row !important;
  align-items: center;
  gap: 5px;
  padding: 5px 9px;
  border-radius: 999px;
  border: 1.5px solid #dfd5f6;
  background: #fff;
  color: #4a3f52;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
  user-select: none;
  transition: background .15s, border-color .15s, color .15s;
}
.mm-attr-opt input { position: absolute; opacity: 0; width: 1px; height: 1px; pointer-events: none; }
.mm-attr-opt.on {
  background: color-mix(in srgb, var(--ac, #8f6fe0) 18%, #fff);
  border-color: var(--ac, #8f6fe0);
  color: #2f2344;
}
.mm-attr-opt small { font-weight: 600; opacity: 0.78; }
[data-theme="dark"] .mm-attr-opt { background: rgba(27, 36, 54, 0.9); border-color: #36476a; color: #e2e8f0; }
[data-theme="dark"] .mm-attr-opt.on { background: color-mix(in srgb, var(--ac, #8f6fe0) 32%, #1b2436); border-color: var(--ac, #8f6fe0); color: #ffffff; }
[data-theme="dark"] .mv .x.mv-ord, [data-theme="dark"] .mv-head-bar .x.mv-ord, [data-theme="dark"] .mv-draft-row .x.mv-ord { color: #b7c4df; }
.mv-add { display: flex; gap: 6px; }
.g-more { background: #f6f1ff; border: 1.5px solid var(--g-line); border-radius: 12px; padding: 8px 10px; margin-top: 10px; }
.g-more summary { cursor: pointer; font-weight: 700; font-size: 13px; color: #3a2f7a; }
.g-chips { display: flex; gap: 6px; margin: 8px 0 2px; flex-wrap: wrap; }
.g-log { display: flex; justify-content: space-between; align-items: center; padding-top: 6px; margin-top: 6px; border-top: 1px solid var(--g-line); font-size: 13px; }

/* ---------- Shared soft panels for gym and main-room furniture ---------- */
.q-top:not([style*="background"]), .ws-banner, .g-hero {
  background: #fffaf6; color: var(--g-ink); border: 1px solid var(--g-line);
  border-radius: 14px; box-shadow: none;
}
.q-top:not([style*="background"]) { padding: 11px 12px; border-color: var(--g-line) !important; }
.q-top:not([style*="background"]) .q-day { font: inherit; font-size: 20px; letter-spacing: 0; color: var(--g-ink); }
.q-top:not([style*="background"]) .g-sub { color: var(--g-soft) !important; }
.q-top:not([style*="background"]) .g-bar.lt { background: #eee9f6; }
.q-top:not([style*="background"]) .g-bar.lt i { background: #bca9e6; }
.q-form { background: #fff; border: 1px solid var(--g-line); border-radius: 14px; box-shadow: none; }
.q-form-title { font-family: inherit; color: var(--g-soft); letter-spacing: 0; text-transform: none; }
.q-card {
  background: #fff; border: 1px solid var(--g-line); border-radius: 14px;
  box-shadow: none; transition: border-color .14s, background-color .14s;
}
.q-card::before { width: 3px; }
.q-card::after, .g-hero::after { display: none; }
.q-card:hover { transform: none; border-color: #c9b6ff; box-shadow: 0 2px 8px rgba(53,43,114,.07); }
.q-card.done { background: #f5fbf7; border-color: #cce8d8; }
.q-card input:not([type="checkbox"]), .q-card select, .q-card textarea {
  border: 1px solid var(--g-line); border-radius: 10px; background: #fff;
}
.q-card input:focus, .q-card select:focus, .q-card textarea:focus { outline: 2px solid #d9ccff; outline-offset: 1px; }
.q-chk { border: 1.5px solid #d8cfee; background: #fff; box-shadow: none; }
.q-chk:hover { background: #f6f1ff; }
.q-title { font-family: inherit; color: var(--g-ink); }
.q-fire { color: #80642b; background: #fbf5e8; border-radius: 999px; }
.q-wk { background: #f2effa; border-radius: 999px; }
.q-ico { color: #806da9; }
.q-ico:hover { background: #f3effa; color: #4a3a70; }
.q-go { color: #b3a5c9; }
.g-seg { background: #fbf6f7; border: 1px solid var(--g-line); border-radius: 12px; }
.g-seg button { border-radius: 9px; }
.g-seg button.on { background: #fff; color: var(--g-ink); box-shadow: 0 1px 3px rgba(120,80,95,.12), inset 0 -2px 0 var(--suit-heart); }
.g-btn { border-width: 1px; border-radius: 10px; }
.g-btn.block { font-family: inherit; }
.g-bar i { background: linear-gradient(90deg, #f3c4d3, #f3dfb3, #cec6f0, #b8dec8); }
.g-bar i::after { display: none; }
.g-empty { border: 1px solid var(--g-line); background: #fffaf6; }
.g-h { font-family: inherit; text-transform: none; letter-spacing: 0; color: var(--g-soft); }
.g-h::before, .g-h::after { display: none; }
.g-hero { padding: 12px; margin-bottom: 8px; }
.g-hero-top { color: var(--g-soft); }
.g-class { font-family: inherit; color: var(--g-ink); font-size: 22px; text-shadow: none; letter-spacing: 0; }
.g-tag { color: var(--g-soft); }
.g-xp { color: var(--g-soft); }
.g-stats { gap: 6px; }
.g-stat { background: #fff; border-color: var(--g-line); border-radius: 10px; padding: 6px 3px; }
.g-stat b { color: var(--g-ink); }
.g-stat span { font-size: 9.5px; color: var(--g-soft); opacity: 1; }
.g-stat.top { border-color: #e3c3cd; background: #fbf0f3; }
.g-tile { background: #fff; border: 1px solid var(--g-line); border-radius: 12px; box-shadow: none; }
.g-tile b { font-family: inherit; color: var(--g-ink); }
.g-lvl-box { background: #fff; color: var(--g-ink); border: 1px solid var(--g-line); border-radius: 14px; }
.g-lvl-badge { background: #f7edf1; color: var(--g-ink); box-shadow: none; }
.g-lvl-badge b { font-family: inherit; }
.g-attr-name, .g-attr-val { font-family: inherit; color: var(--g-ink); }
.ws-banner { padding: 12px; margin-bottom: 8px; }
.ws-banner h3 { font-family: inherit; color: var(--g-ink); letter-spacing: 0; }
.ws-pills span { background: #fff; border: 1px solid var(--g-line); color: #6b5b88; border-radius: 999px; }
.ws-banner .g-bar.lt { background: #eee9f6; }
.ws-banner .g-bar.lt i { background: #bca9e6; }
.mv { background: #fff; border: 1px solid var(--g-line); border-radius: 12px; }
.mv .bx { border: 1.5px solid #d8cfee; }
.mv .st { color: #756397; }
.g-more { background: #fff; border: 1px solid var(--g-line); border-radius: 14px; }
.g-more summary { color: var(--g-ink); }
.tq-card {
  background: #fff; border: 1px solid var(--g-line); border-top: 1px solid var(--g-line);
  border-radius: 14px; box-shadow: none;
}
.tq-card::before { width: 3px; }
.tq-card::after { display: none; }
.tq-card .q-title { font-family: inherit; color: var(--g-ink); }
.tq-top { background: #fffaf6; }
.tq-summary span { background: #fff; border-color: var(--g-line); color: var(--g-soft); }
.tq-summary b { color: var(--g-ink); }
.mt td, .mt th { border-color: #ece7f4; padding: 5px 6px; }
</style>`,
  );

  /* ================= 2. MULTI-ROOM SLIDER ================= */
  // Pane 0 (left) = Gym Room, Pane 1 (right / default) = Main Room.
  // Swipe finger RIGHT to reveal the Gym on the left; swipe LEFT to go back.
  let curRoom = 1;

  const mainSvg = document.getElementById("sv") || document.querySelector("svg");
  if (!mainSvg) return;

  const ROOM_NAV_KEY = "wl_room_nav_hidden";
  let roomNavHidden = false;
  try {
    roomNavHidden = localStorage.getItem(ROOM_NAV_KEY) === "1";
  } catch {}

  const navBar = document.createElement("div");
  navBar.id = "room-nav";
  navBar.className = roomNavHidden ? "is-hidden" : "";
  navBar.innerHTML = `
    <div class="r-seg" role="tablist" aria-label="Rooms">
      <button class="r-tab" id="rtab-0" role="tab" onclick="RM.go(0)">🏋️ Gym Room</button>
      <button class="r-tab on" id="rtab-1" role="tab" onclick="RM.go(1)">🏠 Main Room</button>
    </div>
    <span class="r-hint" aria-hidden="true">swipe ↔</span>
    <button type="button" class="r-hide-btn" id="rnav-tog" onclick="RM.toggleNav()" aria-label="${roomNavHidden ? "Show room selector" : "Hide room selector"}" title="Hide room selector (swipe ↔ still works)">${roomNavHidden ? "👁 Show rooms" : "🙈 Hide"}</button>`;

  const stage = document.createElement("div");
  stage.id = "room-stage";
  const track = document.createElement("div");
  track.id = "room-track";
  const gymPane = document.createElement("div");
  gymPane.className = "room-pane";
  gymPane.id = "pane-gym";
  const mainPane = document.createElement("div");
  mainPane.className = "room-pane";
  mainPane.id = "pane-main";

  mainSvg.parentNode.insertBefore(navBar, mainSvg);
  mainSvg.parentNode.insertBefore(stage, mainSvg);
  mainPane.appendChild(mainSvg);
  track.appendChild(gymPane);
  track.appendChild(mainPane);
  stage.appendChild(track);

  // The fridge now lives in the Gym Room.
  const mainFridge = mainSvg.querySelector('.w[data-k="fridge"]');
  if (mainFridge) mainFridge.style.display = "none";

  const vb = mainSvg.getAttribute("viewBox") || "0 0 400 600";
  gymPane.innerHTML = `
<svg id="sv-gym" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">
  <!-- Wonderland Gym Wall & Checkered Floor -->
  <rect x="0" y="0" width="400" height="410" fill="#cdbdfa"/>
  <path d="M0 0h400v410H0z" fill="#bfacf5" opacity=".45"/>
  <path d="M40 0v410M120 0v410M200 0v410M280 0v410M360 0v410" stroke="#ffd36b" stroke-width="1.5" opacity=".35"/>
  <g opacity=".85">
    <path d="M148 165V88a42 42 0 0 1 84 0v77z" fill="#352b72" stroke="#ffd36b" stroke-width="3"/>
    <path d="M190 46v119M148 108h84" stroke="#ffd36b" stroke-width="2"/>
    <circle cx="172" cy="76" r="2" fill="#ffe38f"/>
    <circle cx="206" cy="90" r="1.5" fill="#ffe38f"/>
  </g>
  <rect x="0" y="395" width="400" height="15" fill="#8f7be0"/>
  <rect x="0" y="410" width="400" height="190" fill="#fff6e6"/>
  <g fill="#d9ccff" opacity=".75">
    <rect x="0" y="410" width="50" height="32"/><rect x="100" y="410" width="50" height="32"/>
    <rect x="200" y="410" width="50" height="32"/><rect x="300" y="410" width="50" height="32"/>
    <rect x="50" y="442" width="50" height="32"/><rect x="150" y="442" width="50" height="32"/>
    <rect x="250" y="442" width="50" height="32"/><rect x="350" y="442" width="50" height="32"/>
    <rect x="0" y="474" width="50" height="32"/><rect x="100" y="474" width="50" height="32"/>
    <rect x="200" y="474" width="50" height="32"/><rect x="300" y="474" width="50" height="32"/>
    <rect x="50" y="506" width="50" height="32"/><rect x="150" y="506" width="50" height="32"/>
    <rect x="250" y="506" width="50" height="32"/><rect x="350" y="506" width="50" height="32"/>
    <rect x="0" y="538" width="50" height="32"/><rect x="100" y="538" width="50" height="32"/>
    <rect x="200" y="538" width="50" height="32"/><rect x="300" y="538" width="50" height="32"/>
    <rect x="50" y="570" width="50" height="32"/><rect x="150" y="570" width="50" height="32"/>
    <rect x="250" y="570" width="50" height="32"/><rect x="350" y="570" width="50" height="32"/>
  </g>
  <image href="assets/gym.png" x="0" y="0" width="400" height="600" preserveAspectRatio="xMidYMid slice"/>

  <g stroke="#4b3a8a" stroke-width="2.5" stroke-linejoin="round">
    <!-- 1. WORKOUT INSIGHTS -->
    <g class="w" data-k="gymtv" data-b="0 0">
      <g class="f" onclick="A.open('gymtv')" role="button" tabindex="0" aria-label="Workout insights">
        <image href="assets/gym_tv.png" x="18" y="46" width="176" height="114" preserveAspectRatio="xMidYMid meet"/>
        <text class="lb" x="106" y="176" text-anchor="middle">Workout Insights</text>
      </g>
    </g>

    <!-- 2. HABITS BOARD -->
    <g class="w" data-k="gymhabits" data-b="0 0">
      <g class="f" onclick="A.open('hab')" role="button" tabindex="0" aria-label="Habits and Workout Board">
        <image href="assets/habits.png" x="246" y="60" width="108" height="100" preserveAspectRatio="xMidYMid meet"/>
        <text class="lb" x="300" y="176" text-anchor="middle">Habits</text>
      </g>
    </g>

    <!-- 3. FRIDGE (moved from Main Room) -->
    <g class="w" data-k="fridge" data-b="0 0">
      <g class="f" onclick="A.open('food')" role="button" tabindex="0" aria-label="Fridge">
        <image href="assets/fridge.png" x="252" y="242" width="102" height="196" preserveAspectRatio="xMidYMax meet"/>
        <text class="lb" x="303" y="454" text-anchor="middle">Fridge</text>
      </g>
    </g>

    <!-- 4. MOVE ME -->
    <g class="w" data-k="walk" data-b="0 0">
      <g class="f" onclick="A.open('walk')" role="button" tabindex="0" aria-label="Move me Quests">
        <image href="assets/treadmil.png" x="52" y="252" width="132" height="188" preserveAspectRatio="xMidYMax meet"/>
        <text class="lb" x="118" y="456" text-anchor="middle">Move me</text>
      </g>
    </g>
  </g>
  <g fill="none" stroke="#ffd36b" pointer-events="none">
    <rect x="3" y="3" width="394" height="594" rx="8" stroke-width="3"/>
    <rect x="8" y="8" width="384" height="584" rx="5" opacity=".65"/>
    <path d="M20 44V20h24M356 20h24v24M20 556v24h24M356 580h24v-24" stroke-width="2"/>
  </g>
  <g fill="#ffd36b" stroke="#4b3a8a" stroke-width="1" pointer-events="none" text-anchor="middle" font-family="Georgia,serif" font-size="20">
    <text x="25" y="35">♥</text>
    <text x="375" y="35">♠</text>
    <text x="25" y="590">♣</text>
    <text x="375" y="590">♦</text>
  </g>
</svg>`;
  const gymSvg = gymPane.querySelector("#sv-gym");
  // Host "arrange mode" hooks — guarded so the gym still loads if the host doesn't expose them.
  try {
    if (typeof centers !== "undefined") {
      gymSvg.querySelectorAll(".w").forEach((g) => {
        const box = g.getBBox();
        centers.set(g.dataset.k, [box.x + box.width / 2, box.y + box.height / 2]);
      });
    }
    if (typeof bindArrangeSvg === "function") bindArrangeSvg(gymSvg);
    if (typeof applyPos === "function") applyPos();
  } catch (e) {
    console.log("gym arrange hooks:", e);
  }

  /* ================= 3. ROOM SWITCHING ================= */
  const syncRoomUI = () => {
    track.style.transform = `translateX(${curRoom === 0 ? "0%" : "-50%"})`;
    [0, 1].forEach((i) => {
      const b = document.getElementById("rtab-" + i);
      b.classList.toggle("on", curRoom === i);
      b.setAttribute("aria-selected", curRoom === i ? "true" : "false");
    });
    // Keep the off-screen room out of the tab order / screen readers.
    gymPane.inert = curRoom !== 0;
    mainPane.inert = curRoom !== 1;
    gymPane.setAttribute("aria-hidden", curRoom !== 0);
    mainPane.setAttribute("aria-hidden", curRoom !== 1);
  };

  window.RM = {
    go: (idx) => {
      curRoom = idx === 0 ? 0 : 1;
      syncRoomUI();
    },
    toggleNav: () => {
      roomNavHidden = !roomNavHidden;
      try {
        localStorage.setItem(ROOM_NAV_KEY, roomNavHidden ? "1" : "0");
      } catch {}
      navBar.classList.toggle("is-hidden", roomNavHidden);
      const btn = document.getElementById("rnav-tog");
      if (btn) {
        btn.textContent = roomNavHidden ? "👁 Show rooms" : "🙈 Hide";
        btn.setAttribute("aria-label", roomNavHidden ? "Show room selector" : "Hide room selector");
      }
    },
  };

  let sx = 0, sy = 0;
  stage.addEventListener("touchstart", (e) => {
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
  }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - sx;
    const dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (dx > 0 && curRoom === 1) RM.go(0); // drag right → reveal Gym (left)
      if (dx < 0 && curRoom === 0) RM.go(1); // drag left → back to Main (right)
    }
  }, { passive: true });

  document.addEventListener("keydown", (e) => {
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
    if (document.querySelector(".ov.on, #ov.on")) return;
    if (e.key === "ArrowLeft") RM.go(0);
    if (e.key === "ArrowRight") RM.go(1);
  });

  syncRoomUI();

  /* ================= 4. DATE, STREAK & DATA SYNC HELPERS ================= */
  const GYM_HABITS = [
    ["h_gym_q", "🏃 Daily gym quest completed"],
    ["h_gym_str", "🔥 Workout streak active"],
  ];

  const BASE = 10,
    CAP = 999,
    cap = (n) => Math.max(BASE, Math.min(CAP, Math.round(n))),
    shift = (date, n) => {
      const x = new Date(date + "T12:00:00");
      x.setDate(x.getDate() + n);
      return td(x);
    },
    daysBetween = (a, b) =>
      Math.round(
        (new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5,
      );

  // Every attribute can own quests. Each gets a playing-card suit + colour for the quest card.
  const ATTR_STYLE = {
    STR: { suit: "♠", color: "#ff7fae", name: "Strength" },
    WIS: { suit: "♦", color: "#a882ff", name: "Wisdom" },
    FOC: { suit: "✦", color: "#e0a21b", name: "Focus" },
    CON: { suit: "♥", color: "#3f9c72", name: "Confidence" },
    DIS: { suit: "♣", color: "#4b8bb3", name: "Discipline" },
  };
  const attrStyle = (a) => ATTR_STYLE[a] || ATTR_STYLE.STR;
  const questAttrs = (q) => {
    const raw = Array.isArray(q?.attrs) && q.attrs.length
      ? q.attrs.filter((a) => ATTR_STYLE[a])
      : [ATTR_STYLE[q?.attr] ? q.attr : "STR"];
    return [...new Set(raw.length ? raw : ["STR"])];
  };

  const seedGym = () => {
    if (!S.gym) {
      S.gym = {
        startDay: td(),
        challengeDays: 66,
        quests: [
          {
            id: "q_run", title: "Run 5km", freq: "3x/week", diff: "Hard",
            target: 5, unit: "km", attr: "STR", xp: 120,
            session: {
              name: "Cardio Endurance", duration: "32 min",
              moves: [
                { id: "m1", name: "Warm-up brisk walk", sets: "1×5 min" },
                { id: "m2", name: "Steady 5km run", sets: "1×5 km" },
                { id: "m3", name: "Cool-down calf stretch", sets: "2×1 min" },
              ],
            },
          },
          {
            id: "q_push", title: "Push Day · Upper Strength", freq: "Daily", diff: "Medium",
            target: 14, unit: "sets", attr: "STR", xp: 150,
            session: {
              name: "Push Day", duration: "42 min",
              moves: [
                { id: "p1", name: "Bench press", sets: "4×8" },
                { id: "p2", name: "Overhead press", sets: "4×6" },
                { id: "p3", name: "Push-up", sets: "3×12" },
                { id: "p4", name: "Dip", sets: "3×8" },
              ],
            },
          },
          {
            id: "q_read", title: "Read 20 pages", freq: "Daily", diff: "Easy",
            target: 20, unit: "pages", attr: "WIS", xp: 80,
            session: {
              name: "Deep Reading", duration: "25 min",
              moves: [
                { id: "r1", name: "Focused reading (no phone)", sets: "20 pages" },
                { id: "r2", name: "Write 1 key takeaway", sets: "1 note" },
              ],
            },
          },
          {
            id: "q_med", title: "Meditate 5 min", freq: "Daily", diff: "Easy",
            target: 5, unit: "min", attr: "FOC", xp: 60,
            session: {
              name: "Mindful Breath", duration: "5 min",
              moves: [{ id: "md1", name: "Box breathing (4-4-4-4)", sets: "5 min" }],
            },
          },
        ],
        recentLogs: [],
      };
    }
    S.gym.quests = S.gym.quests || [];
    S.gym.challengeDays = Math.max(1, +S.gym.challengeDays || 66);
    S.gym.startDay = S.gym.startDay || td();
    S.gym.recentLogs = S.gym.recentLogs || [];
    // Normalise every quest (also repairs quests created by older versions).
    S.gym.quests.forEach((q) => {
      q.doneDates = q.doneDates || {};
      q.skippedDates = q.skippedDates || {};
      q.moveLog = q.moveLog || {};
      q.progressDates = q.progressDates || {};
      q.attrs = questAttrs(q);
      q.attr = q.attrs[0];
      q.target = Math.max(1, +q.target || 1);
      q.unit = q.unit || "session";
      q.freq = q.freq || "Daily";
      q.diff = q.diff || "Medium";
      q.xp = Math.max(10, +q.xp || 100);
      q.session = q.session || { name: q.title, duration: "25 min", heads: [], moves: [] };
      q.session.heads = Array.isArray(q.session.heads) ? q.session.heads : [];
      q.session.moves = q.session.moves || [];
      delete q.cur;
      delete q.streak;
      q.session.moves.forEach((m) => {
        if (m.done) {
          const k = td();
          (q.moveLog[k] = q.moveLog[k] || []).push(m.id);
        }
        delete m.done;
      });
    });

    S.hmade = S.hmade || {};
    S.habits = S.habits || [];
    S.hl = S.hl || {};
    GYM_HABITS.forEach(([k, n]) => {
      if (!S.hmade[k]) {
        S.hmade[k] = 1;
        S.habits.push({ id: k, n });
      }
    });
  };

  // Day 1 is the first day with real gym activity, not the install date.
  const activityDates = () => {
    const out = new Set();
    (S.gym?.quests || []).forEach((q) => {
      Object.keys(q.doneDates || {}).forEach((d) => out.add(d));
      Object.keys(q.skippedDates || {}).forEach((d) => out.add(d));
      Object.keys(q.moveLog || {}).forEach((d) => out.add(d));
      Object.keys(q.progressDates || {}).forEach((d) => out.add(d));
    });
    Object.keys(S.hl || {}).forEach((k) => {
      if (S.hl[k] && /^h_gym_(q|str)$/.test(k.slice(10))) out.add(k.slice(0, 10));
    });
    (S.gym?.recentLogs || []).forEach((r) => r.d && out.add(r.d));
    return [...out].sort();
  };
  const firstDay = () => activityDates()[0] || S.gym.startDay || td();
  const dayNumOf = (date = td()) =>
    Math.max(1, daysBetween(firstDay(), date) + 1);
  const streakOf = (q, upto = td()) => {
    let d = q.doneDates?.[upto] ? upto : shift(upto, -1),
      n = 0;
    while (q.doneDates?.[d]) {
      n++;
      d = shift(d, -1);
    }
    return n;
  };
  const moveDone = (q, mid, d = td()) => (q.moveLog?.[d] || []).includes(mid);
  const questCur = (q, d = td()) => {
    if (q.doneDates?.[d]) return q.target || 0;
    if (q.progressDates && q.progressDates[d] != null) return +q.progressDates[d] || 0;
    const mv = q.session?.moves || [];
    const done = mv.filter((m) => moveDone(q, m.id, d)).length;
    return mv.length ? Math.round((done / mv.length) * (q.target || 0)) : 0;
  };
  const dayHasDone = (d) => (S.gym?.quests || []).some((q) => q.doneDates?.[d]);

  // Weekly goal for "3x/week"-style quests (week runs Sun → Sat).
  const weekInfo = (q, d = td()) => {
    const need = q.freq === "Daily" ? 7 : q.freq === "Weekly" ? 1 : Math.max(1, parseInt(q.freq, 10) || 7);
    const dow = new Date(d + "T12:00:00").getDay();
    const ws = shift(d, -dow);
    const we = shift(ws, 6);
    const n = Object.keys(q.doneDates || {}).filter((k) => q.doneDates[k] && k >= ws && k <= we).length;
    return { n, need, daily: q.freq === "Daily", hit: n >= need };
  };

  // Current week (Sun → Sat) as gems (gold = at least one quest finished that day).
  const weekStrip = () => {
    const names = ["S", "M", "T", "W", "T", "F", "S"];
    const today = td();
    const dow = new Date(today + "T12:00:00").getDay();
    const sun = shift(today, -dow);
    return `<div class="g-week" aria-label="This week (Sun–Sat)">${[0, 1, 2, 3, 4, 5, 6]
      .map((i) => {
        const d = shift(sun, i);
        const on = dayHasDone(d);
        return `<div class="g-wd ${on ? "on" : ""} ${d === today ? "today" : ""}" title="${d}"><span>${names[i]}</span><i><b>✓</b></i></div>`;
      })
      .join("")}</div>`;
  };

  // Same safety habit as the main room: old gym history is trimmed before the doc fills up.
  const pruneGym = (force = false) => {
    if (!S.gym) return 0;
    if (!force && (!uid || typeof bytes !== "function" || bytes() <= 900 * 1024 * 0.7)) return 0;
    let n = 0,
      lim,
      keepFirst = firstDay();
    const cut = (before) => {
      lim = shift(td(), before);
      const removals = [],
        archived = [];
      (S.gym.quests || []).forEach((q) => {
        const fields = {};
        ["doneDates", "skippedDates", "moveLog", "progressDates"].forEach((k) => {
          Object.keys(q[k] || {}).forEach((d) => {
            if (d < lim && d !== keepFirst) {
              (fields[k] = fields[k] || {})[d] = q[k][d];
              removals.push({ q, k, d });
            }
          });
        });
        if (Object.keys(fields).length)
          archived.push({ sec: "gym", k: q.id, v: fields });
      });
      const removedLogs = (S.gym.recentLogs || []).filter((r) => (r.d || "9") < lim);
      removedLogs.forEach((log) => archived.push({ sec: "gym.recentLogs", v: log }));
      if (
        archived.length &&
        uid &&
        (typeof window.archiveEntries !== "function" ||
          !window.archiveEntries(archived))
      )
        return false;
      removals.forEach(({ q, k, d }) => {
        delete q[k][d];
        n++;
      });
      n += removedLogs.length;
      S.gym.recentLogs = (S.gym.recentLogs || []).filter((r) => (r.d || "9") >= lim);
      return true;
    };
    if (!cut(-(force ? 30 : 90))) return 0;
    if (force) return n;
    if (
      typeof bytes === "function" &&
      bytes() > 900 * 1024 * 0.7 &&
      !cut(-30)
    )
      return n;
    return n;
  };

  const syncGymHabits = () => {
    if (!S.gym) return 0;
    let ch = 0;
    const d = td();
    S.habits = S.habits || [];
    S.hl = S.hl || {};
    const quests = S.gym.quests || [];
    // Track each main Walk Machine task individually (never count sub-tasks).
    const activeHabitIds = new Set();
    quests.forEach((q) => {
      const hid = `h_gym_q_${q.id}`;
      activeHabitIds.add(hid);
      const label = `${questAttrs(q).map((a) => attrStyle(a).suit).join("")} ${q.title}`.trim();
      let h = S.habits.find((x) => x.id === hid);
      if (!h) {
        h = { id: hid, n: label };
        S.habits.push(h);
        ch = 1;
      } else if (h.n !== label) {
        h.n = label;
        ch = 1;
      }
      // Mirror every recorded completion date for this main quest.
      const doneDates = q.doneDates || {};
      Object.entries(doneDates).forEach(([dk, on]) => {
        const key = dk + hid;
        if (on && !S.hl[key]) {
          S.hl[key] = true;
          ch = 1;
        }
      });
      // Remove any stale habit ticks for this quest that are no longer done.
      Object.keys(S.hl).forEach((key) => {
        if (key.slice(10) === hid && !doneDates[key.slice(0, 10)]) {
          delete S.hl[key];
          ch = 1;
        }
      });
    });
    // Prune habits for deleted Walk Machine quests.
    const beforeLen = S.habits.length;
    S.habits = S.habits.filter(
      (h) => !String(h.id).startsWith("h_gym_q_") || activeHabitIds.has(h.id),
    );
    if (S.habits.length !== beforeLen) ch = 1;
    // Also keep legacy summary mirrors synced if present.
    const active = quests.filter((q) => !q.skippedDates?.[d]);
    const anyDone = active.some((q) => q.doneDates?.[d]);
    const anyStreak = active.some((q) => streakOf(q, d) >= 3);
    const map = { h_gym_q: anyDone, h_gym_str: anyStreak };
    Object.entries(map).forEach(([k, ok]) => {
      if (!S.habits.some((h) => h.id === k)) return;
      const key = d + k;
      if (ok && !S.hl[key]) {
        S.hl[key] = true;
        ch = 1;
      } else if (!ok && S.hl[key]) {
        delete S.hl[key];
        ch = 1;
      }
    });
    return ch;
  };

  // Single source of truth for completing/undoing a main quest (with XP & log).
  const applyQuestDone = (q, d, done) => {
    if (!q) return false;
    q.doneDates = q.doneDates || {};
    S.gym.recentLogs = S.gym.recentLogs || [];
    const cur = !!q.doneDates[d];
    if (done === cur) return false;
    if (!done) {
      delete q.doneDates[d];
      const log = S.gym.recentLogs.find((r) => r.qid === q.id && r.d === d);
      if (log?.xpg && typeof xp === "function") xp(-log.xpg);
      S.gym.recentLogs = S.gym.recentLogs.filter((r) => !(r.qid === q.id && r.d === d));
    } else {
      q.doneDates[d] = true;
      if (q.skippedDates) delete q.skippedDates[d];
      const xpg = Math.round((q.xp || 100) / 10);
      xp(xpg);
      S.gym.recentLogs.unshift({
        id: id(), qid: q.id, d, xpg,
        title: q.session?.name || q.title,
        meta: `${d} · ${q.target} ${q.unit}`,
        vol: `+${q.xp || 100} XP`,
      });
      S.gym.recentLogs = S.gym.recentLogs.slice(0, 50);
    }
    return true;
  };

  // When a quest has sub-tasks, finishing all of them finishes the main task too.
  // Unchecking any sub-task cleanly un-finishes the main task so both stay in sync.
  const syncQuestDoneFromMoves = (q, d = td()) => {
    const moves = q?.session?.moves || [];
    if (!moves.length) return false;
    const allDone = moves.every((m) => moveDone(q, m.id, d));
    if (allDone && !q.doneDates?.[d]) {
      return applyQuestDone(q, d, true);
    }
    if (!allDone && q.doneDates?.[d]) {
      if (q.progressDates && q.progressDates[d] >= (q.target || 1)) {
        delete q.progressDates[d];
      }
      return applyQuestDone(q, d, false);
    }
    return false;
  };

  // Quest progress is stored per date, so each new day starts fresh automatically.
  // Keep this hook for the daily refresh so callers don't break when nothing needs creating.
  const syncDailyQuests = () => 0;

  // One call keeps everything in step: habits, TV label, Walk Machine screen, storage, UI.
  const syncAll = (shouldRender = true) => {
    syncDailyQuests();
    syncGymHabits();
    updateGymLabels();
    save();
    if (shouldRender) R();
  };

  /* ================= 5. STATS ================= */
  const habitRate = (upto = td()) => {
    const habits = Math.max(1, (S.habits || []).length);
    let n = 0;
    for (let i = 0; i < 7; i++) {
      const d = shift(upto, -i);
      Object.keys(S.hl || {}).forEach((k) => {
        if (k.slice(0, 10) === d && S.hl[k]) n++;
      });
    }
    return Math.min(1, n / (7 * habits));
  };

  const CLASS_MAP = {
    WISDOM: ["SCHOLAR", "Knowledge compounds every page you turn."],
    CONFIDENCE: ["PALADIN", "Your consistency builds unshakable self-trust."],
    STRENGTH: ["VALKYRIE", "Your body grows stronger with every rep."],
    DISCIPLINE: ["ROGUE", "Your peak days are who you are."],
    FOCUS: ["ARCHER", "Locked-in attention turns effort into mastery."],
  };
  const ATTR_META = {
    WISDOM: ["WIS", "🔮", "#a882ff"],
    CONFIDENCE: ["CON", "🛡️", "#3f9c72"],
    STRENGTH: ["STR", "⚔️", "#ff7fae"],
    DISCIPLINE: ["DIS", "🔒", "#4b8bb3"],
    FOCUS: ["FOC", "🎯", "#ffc94d"],
  };

  // Local fallback used only when the shared engine (window.WLSTAT) isn't present.
  // Quests of every attribute now feed their matching stat.
  const legacyStats = (date = td(), mode = "now") => {
    const upto = mode === "day1" ? firstDay() : date;
    const qs = S.gym.quests || [];
    const dated = (o) => Object.keys(o || {}).filter((d) => d <= upto);
    const completions = qs.flatMap((q) =>
      dated(q.doneDates).filter((d) => q.doneDates[d]).map((d) => ({ d, q })),
    );
    const skips = qs.reduce((a, q) => a + dated(q.skippedDates).length, 0);
    const byAttr = (a) => completions.filter((x) => questAttrs(x.q).includes(a)).length;
    const strDone = byAttr("STR"), focDone = byAttr("FOC"), wisDone = byAttr("WIS"),
      conDone = byAttr("CON"), disDone = byAttr("DIS");
    const gymDays = new Set(completions.map((x) => x.d)).size;
    const bestStreak = Math.max(0, ...qs.map((q) => streakOf(q, upto)));
    const focusSessions = Object.entries(S.focus || {})
      .filter(([d]) => d <= upto)
      .reduce((a, [, n]) => a + (+n || 0), 0);
    const journalDays = Object.keys(S.jr || {}).filter((d) => d <= upto).length;
    const booksDone = (S.lg?.books || []).filter(
      (b) => b.s === 1 && (b.d || "9") <= upto,
    ).length;
    const lessonsDone = (S.lg?.lessons || []).filter(
      (l) => (l.d || "9") <= upto,
    ).length;
    const hr = habitRate(upto);
    const gymXP = completions.reduce((a, x) => a + (+x.q.xp || 0), 0);
    const rate = completions.length + skips
      ? completions.length / (completions.length + skips)
      : 0;
    const food = (S.food || []).filter((x) => x.d === upto);
    const protToday = food.reduce((a, x) => a + (+x.p || 0), 0);
    const waterToday = (S.water || {})[upto] || 0;
    const dayNum = dayNumOf(upto);
    const totalXP = S.xp || 0;
    const level = Math.max(1, Math.floor(totalXP / 500) + 1);
    const xpInLvl = totalXP % 500;

    const mk = (k, v, why) => {
      const [short, icon, color] = ATTR_META[k];
      return { k, short, icon, color, v: cap(v), why };
    };
    const attrs = [
      mk("WISDOM", BASE + focusSessions * 2 + booksDone * 12 + lessonsDone * 4 + wisDone * 4,
        `${focusSessions} focus sessions · ${booksDone} books finished · ${lessonsDone} lessons · ${wisDone} wisdom quests`),
      mk("CONFIDENCE", BASE + journalDays * 3 + rate * 40 + hr * 30 + conDone * 4,
        `${journalDays} journal days · ${Math.round(rate * 100)}% quest completion · ${Math.round(hr * 100)}% habit rate · ${conDone} confidence quests`),
      mk("STRENGTH", BASE + strDone * 3 + protToday / 10,
        `${strDone} strength quests done · ${protToday}g protein today`),
      mk("DISCIPLINE", BASE + gymDays * 2 + bestStreak * 3 + hr * 40 + disDone * 3,
        `${gymDays} active days · best streak ${bestStreak}d · ${Math.round(hr * 100)}% habit rate · ${disDone} discipline quests`),
      mk("FOCUS", BASE + focusSessions * 3 + focDone * 3 + waterToday * 2,
        `${focusSessions} focus sessions · ${focDone} focus quests · ${waterToday} glasses of water`),
    ];
    const topAttr = [...attrs].sort((a, b) => b.v - a.v)[0];
    const [clsName, clsTag] = CLASS_MAP[topAttr.k];

    return {
      attrs, topAttr, clsName, clsTag, totalXP, level, xpInLvl,
      xpToNext: 500 - xpInLvl, dayNum, gymXP, gymDays,
      questsDone: completions.length, skips, bestStreak, rate,
      todayTasks: qs.filter((q) => q.doneDates?.[date]).length,
      totalQuests: qs.length, protToday, focusToday: (S.focus || {})[date] || 0,
      waterLiters: (waterToday * 0.25).toFixed(1),
      upto, first: firstDay(),
    };
  };

  // Day 66 is always a prediction: project the pace of the last 7 real days.
  const predict66 = (cur) => {
    const span = Math.max(1, Math.min(cur.dayNum, 7)),
      since = shift(td(), -span);
    let xp = 0,
      cnt = 0;
    (S.gym.quests || []).forEach((q) =>
      Object.entries(q.doneDates || {}).forEach(([d, on]) => {
        if (on && d > since && d <= td()) {
          xp += +q.xp || 0;
          cnt++;
        }
      }),
    );
    const xpPerDay = Math.round(xp / span),
      questsPerDay = +(cnt / span).toFixed(1),
      remain = Math.max(0, (S.gym.challengeDays || 66) - cur.dayNum),
      totalXP = cur.totalXP + xpPerDay * remain,
      level = Math.max(1, Math.floor(totalXP / 500) + 1);
    const attrs = cur.attrs.map((a) => ({
      ...a,
      v: cap(a.v + ((a.v - BASE) / Math.max(1, cur.dayNum)) * remain),
    }));
    return { attrs, level, totalXP, xpPerDay, questsPerDay, span, remain };
  };

  // Shared stats engine: one set of rules for the main room and the gym.
  const computeStats = (date = td(), mode = "now") => {
    const upto = mode === "day1" ? firstDay() : date;
    const s = (window.WLSTAT || { calc: () => null }).calc(upto);
    if (!s) return legacyStats(date, mode);
    return { ...s, dayNum: dayNumOf(upto), first: firstDay(), upto };
  };

  /* ---- stat popup: self-contained so the Gym Room works even with a cached old app.js ---- */
  const G_GUIDE = {
    WISDOM: (c) => [
      ["Finish tasks in the main room", "+4 each", `${c.tasks} tasks done`],
      ["Finish a gym quest", "+4 each", `${c.gym} gym quests done`],
      ["Finish a ♦ Wisdom gym quest", "+2 extra", `${c.byAttr?.WIS || 0} wisdom quests`],
      ["Finish a focus session", "+1 each", `${c.focus} sessions`],
      ["Finish a book / log a lesson", "+12 / +4", `${c.books} books · ${c.lessons} lessons`],
    ],
    CONFIDENCE: (c) => [
      ["Finish tasks (either room)", "+2 each", `${c.tasks} tasks · ${c.gym} gym quests`],
      ["Finish a ♥ Confidence gym quest", "+3 extra", `${c.byAttr?.CON || 0} confidence quests`],
      ["Rate mood Happy / Very happy", "+5 per day", `${c.mood} good-mood days`],
      ["Write a real journal entry", "+4 per day", `${c.journal} good journal days`],
      ["Mood + journal on the same day", "+3 bonus", "both together"],
    ],
    STRENGTH: (c) => [
      ["Finish gym quests only", "+4 each", `${c.gym} gym quests done`],
      ["Finish a ♠ Strength gym quest", "+6 extra", `${c.byAttr?.STR || 0} strength quests`],
      ["Keep a gym streak", "+2 per streak day", `best ${c.streak}d`],
    ],
    DISCIPLINE: (c) => [
      ["Do something every day", "+4 per streak day", `${c.streak}d current streak`],
      ["Have an active day", "+1 per day", `${c.active} active days`],
      ["Tick your habits", "+20 max", `${c.habits}% habit rate`],
      ["Finish a ♣ Discipline gym quest", "+3 extra", `${c.byAttr?.DIS || 0} discipline quests`],
    ],
    FOCUS: (c) => [
      ["Finish a focus session", "+4 each", `${c.focus} sessions`],
      ["Finish tasks", "+1 each", `${c.tasks} tasks`],
      ["Finish a ✦ Focus gym quest", "+3 each", `${c.byAttr?.FOC || 0} focus quests`],
    ],
  };
  const statCounts = () => {
    const qs = S.gym?.quests || [],
      done = qs.flatMap((q) =>
        Object.keys(q.doneDates || {}).filter((d) => q.doneDates[d]),
      );
    const byAttr = { STR: 0, WIS: 0, FOC: 0, CON: 0, DIS: 0 };
    qs.forEach((q) => {
      const n = Object.keys(q.doneDates || {}).filter((d) => q.doneDates[d]).length;
      questAttrs(q).forEach((a) => {
        if (byAttr[a] != null) byAttr[a] += n;
      });
    });
    return {
      tasks: (S.doneTasks || []).length,
      gym: done.length,
      byAttr,
      focus: Object.values(S.focus || {}).reduce((a, b) => a + (+b || 0), 0),
      books: (S.lg?.books || []).filter((b) => b.s === 1).length,
      lessons: (S.lg?.lessons || []).length,
      mood: Object.entries(S.jr || {}).filter(([, j]) => (j.mood ?? -1) >= 3).length,
      journal: Object.keys(S.jr || {}).length,
      streak: Math.max(0, ...qs.map((q) => streakOf(q))),
      active: new Set(done.map((d) => d)).size,
      habits: Math.round(habitRate() * 100),
    };
  };
  const statClose = () => {
    const p = document.getElementById("g-stat-pop");
    if (p) {
      p.hidden = true;
      p.style.display = "none";
    }
  };
  const statPopup = (k) => {
    const s = computeStats(),
      a = s.attrs.find((x) => x.k === k) || s.attrs[0],
      c = statCounts();
    let pop = document.getElementById("g-stat-pop");
    if (!pop) {
      pop = document.createElement("div");
      pop.id = "g-stat-pop";
      pop.style.cssText =
        "position:fixed;inset:0;z-index:50;background:#2b1a2299;display:flex;align-items:center;justify-content:center;padding:14px";
      pop.onclick = (e) => e.target === pop && statClose();
      document.body.appendChild(pop);
    }
    pop.innerHTML = `<div style="max-width:520px;width:100%;max-height:85vh;overflow:auto;background:#f6f1ff;border:3px solid #ffc94d;border-radius:22px;padding:14px;color:#2f2a5a;font-family:inherit">
      <div style="display:flex;justify-content:space-between;align-items:center"><b style="font-family:Georgia,serif;font-size:20px;color:#8f6fe0">${a.icon} ${a.k}</b><button class="g-btn" onclick="GSTAT.close()">✕</button></div>
      <div class="card" style="text-align:center"><b style="font-family:Georgia,serif;font-size:28px;color:#8f6fe0">${a.v}</b><div class="g-sub">${esc(a.why)}</div></div>
      <div class="g-h">How to level up ${a.k}</div>
      ${(G_GUIDE[a.k] || G_GUIDE.WISDOM)(c)
        .map(
          ([t, p, now]) =>
            `<div class="card"><div class="row"><b>${esc(t)}</b><span style="color:#3f9c72;font-weight:700">${p}</span></div><small>${esc(now)}</small></div>`,
        )
        .join("")}
      <small class="g-sub">Counted from your logs in both rooms. Tap outside or press Esc to close.</small>
    </div>`;
    pop.hidden = false;
    pop.style.display = "flex";
  };
  window.GSTAT = { open: statPopup, close: statClose };
  addEventListener("keydown", (e) => e.key === "Escape" && statClose());

  /* ================= 6. WALL TV ================= */
  let tvView = "overview"; // 'overview' | 'summary'
  let tvSumScope = "w"; // 'd' | 'w' | 'm' | 'y'
  let tvSumOff = 0;
  let tvRange = "w"; // 'w' (Sun–Sat) | 'm' (1st–last) | 'y' (Jan–Dec)
  let tvMetric = "quests"; // 'quests' | 'all' | 'xp'
  let tvCumulative = false;
  let tvOffset = 0; // 0 = current week/month/year, negative shifts back

  const tvCountDay = (d, metric) => {
    const qs = S.gym?.quests || [];
    let gDone = 0,
      gXp = 0;
    for (let i = 0; i < qs.length; i++) {
      const q = qs[i];
      if (q.doneDates?.[d]) {
        gDone++;
        gXp += +q.xp || 0;
      }
    }
    if (metric === "quests") return gDone;
    const tDone = Math.max(
      +(S.tdn || {})[d] || 0,
      (S.doneTasks || []).filter((x) => x.completedDate === d).length,
    );
    const fDone = +(S.focus || {})[d] || 0;
    if (metric === "all") return gDone + tDone + fDone;
    const tXp = (S.doneTasks || [])
      .filter((x) => x.completedDate === d)
      .reduce((a, x) => a + (+x.points || 0), 0);
    return gXp + tXp;
  };

  const tvSeries = (range, metric, offset, cumulative) => {
    const today = td();
    const pad2 = (n) => String(n).padStart(2, "0");
    const monNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const dowNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    if (range === "y") {
      const Y = +today.slice(0, 4) + offset;
      const pY = Y - 1;
      const nowPts = [],
        prevPts = [];
      let accNow = 0,
        accPrev = 0;
      for (let m = 0; m < 12; m++) {
        const mKey = `${Y}-${pad2(m + 1)}`;
        const pKey = `${pY}-${pad2(m + 1)}`;
        const daysN = new Date(Y, m + 1, 0).getDate();
        const daysP = new Date(pY, m + 1, 0).getDate();
        const firstDayOfM = `${mKey}-01`;
        const isFuture = firstDayOfM > today;
        let vNow = 0,
          vPrev = 0;
        if (!isFuture) {
          for (let d = 1; d <= daysN; d++) {
            const ds = `${mKey}-${pad2(d)}`;
            if (ds <= today) vNow += tvCountDay(ds, metric);
          }
        }
        for (let d = 1; d <= daysP; d++) {
          const ps = `${pKey}-${pad2(d)}`;
          if (ps <= today) vPrev += tvCountDay(ps, metric);
        }
        if (!isFuture) accNow += vNow;
        accPrev += vPrev;
        nowPts.push({
          d: mKey,
          lbl: monNames[m],
          raw: vNow,
          v: cumulative ? accNow : vNow,
          future: isFuture,
        });
        prevPts.push({
          d: pKey,
          lbl: monNames[m],
          raw: vPrev,
          v: cumulative ? accPrev : vPrev,
          future: false,
        });
      }
      return {
        nowPts,
        prevPts,
        unit: "mo",
        spanLbl: `${Y} (Jan–Dec)`,
        prevLbl: `${pY} (Jan–Dec)`,
        activeNow: nowPts.filter((p) => !p.future && p.raw > 0).length,
        activePrev: prevPts.filter((p) => p.raw > 0).length,
        slots: Math.max(1, nowPts.filter((p) => !p.future).length),
        prevSlots: 12,
      };
    }

    if (range === "m") {
      const ref = new Date(today.slice(0, 7) + "-01T12:00:00");
      ref.setMonth(ref.getMonth() + offset);
      const Y = ref.getFullYear(),
        M = ref.getMonth();
      const prevRef = new Date(Y, M - 1, 1, 12, 0, 0);
      const pY = prevRef.getFullYear(),
        pM = prevRef.getMonth();
      const daysN = new Date(Y, M + 1, 0).getDate();
      const daysP = new Date(pY, pM + 1, 0).getDate();
      const slots = Math.max(daysN, daysP);
      const nowPts = [],
        prevPts = [];
      let accNow = 0,
        accPrev = 0;
      for (let d = 1; d <= daysN; d++) {
        const ds = `${Y}-${pad2(M + 1)}-${pad2(d)}`;
        const isFuture = ds > today;
        const vNow = !isFuture ? tvCountDay(ds, metric) : 0;
        if (!isFuture) accNow += vNow;
        nowPts.push({
          d: ds,
          lbl: String(d),
          raw: vNow,
          v: cumulative ? accNow : vNow,
          future: isFuture,
        });
      }
      for (let d = 1; d <= daysN; d++) {
        const hasPrevDay = d <= daysP;
        const ps = hasPrevDay ? `${pY}-${pad2(pM + 1)}-${pad2(d)}` : `${pY}-${pad2(pM + 1)}-${pad2(daysP)}`;
        const vPrev = hasPrevDay && ps <= today ? tvCountDay(ps, metric) : 0;
        accPrev += vPrev;
        prevPts.push({
          d: ps,
          lbl: String(d),
          raw: vPrev,
          v: cumulative ? accPrev : vPrev,
          future: !hasPrevDay,
        });
      }
      return {
        nowPts,
        prevPts,
        unit: "d",
        spanLbl: ref.toLocaleString("en", { month: "short", year: "numeric" }) + ` (1–${daysN})`,
        prevLbl: prevRef.toLocaleString("en", { month: "short", year: "numeric" }) + ` (1–${daysP})`,
        activeNow: nowPts.filter((p) => !p.future && p.raw > 0).length,
        activePrev: prevPts.filter((p) => !p.future && p.raw > 0).length,
        slots: Math.max(1, nowPts.filter((p) => !p.future).length),
        prevSlots: daysP,
      };
    }

    // Weekly: strictly Sunday → Saturday
    const dow = new Date(today + "T12:00:00").getDay(); // 0=Sun..6=Sat
    const curSun = shift(today, -dow + offset * 7);
    const prevSun = shift(curSun, -7);
    const nowPts = [],
      prevPts = [];
    let accNow = 0,
      accPrev = 0;
    for (let i = 0; i < 7; i++) {
      const dNow = shift(curSun, i);
      const dPrev = shift(prevSun, i);
      const isFuture = dNow > today;
      const vNow = !isFuture ? tvCountDay(dNow, metric) : 0;
      const vPrev = dPrev <= today ? tvCountDay(dPrev, metric) : 0;
      if (!isFuture) accNow += vNow;
      accPrev += vPrev;
      nowPts.push({
        d: dNow,
        lbl: dowNames[i],
        raw: vNow,
        v: cumulative ? accNow : vNow,
        future: isFuture,
      });
      prevPts.push({
        d: dPrev,
        lbl: dowNames[i],
        raw: vPrev,
        v: cumulative ? accPrev : vPrev,
        future: false,
      });
    }
    return {
      nowPts,
      prevPts,
      unit: "d",
      spanLbl: `${curSun.slice(5)} → ${shift(curSun, 6).slice(5)}`,
      prevLbl: `${prevSun.slice(5)} → ${shift(prevSun, 6).slice(5)}`,
      activeNow: nowPts.filter((p) => !p.future && p.raw > 0).length,
      activePrev: prevPts.filter((p) => p.raw > 0).length,
      slots: Math.max(1, nowPts.filter((p) => !p.future).length),
      prevSlots: 7,
    };
  };

  const tvLineSvg = (ser, metricLbl) => {
    const W = 440,
      H = 148,
      padL = 28,
      padR = 10,
      padT = 12,
      padB = 22;
    const pw = W - padL - padR,
      ph = H - padT - padB;
    const n = ser.nowPts.length;
    const nowVis = ser.nowPts
      .map((p, idx) => ({ ...p, idx }))
      .filter((p) => !p.future);
    const prevVis = ser.prevPts
      .map((p, idx) => ({ ...p, idx }))
      .filter((p) => !p.future);
    const maxRaw = Math.max(
      1,
      ...nowVis.map((p) => p.v),
      ...prevVis.map((p) => p.v),
    );
    // Round up nicely for clean Y gridlines
    const step =
      maxRaw <= 4 ? 1 : maxRaw <= 10 ? 2 : maxRaw <= 30 ? 5 : Math.ceil(maxRaw / 4 / 10) * 10;
    const yMax = Math.ceil(maxRaw / step) * step || step;
    const xAt = (i) => (n <= 1 ? padL + pw / 2 : padL + (i / (n - 1)) * pw);
    const yAt = (v) => padT + ph - (v / yMax) * ph;

    const gridYs = [0, yMax / 2, yMax];
    const grid = gridYs
      .map((gv) => {
        const y = yAt(gv).toFixed(1);
        return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#ece4f6" stroke-width="1" stroke-dasharray="3 3"/><text x="${padL - 5}" y="${+y + 3}" text-anchor="end" font-size="9.5" fill="#8d7e94" font-weight="600">${Math.round(gv)}</text>`;
      })
      .join("");

    const pathOf = (pts) =>
      pts
        .map((p, i) => `${i === 0 ? "M" : "L"}${xAt(p.idx).toFixed(1)} ${yAt(p.v).toFixed(1)}`)
        .join(" ");
    const nowPath = nowVis.length ? pathOf(nowVis) : "";
    const prevPath = prevVis.length ? pathOf(prevVis) : "";
    const areaPath =
      nowVis.length > 1
        ? `${nowPath} L${xAt(nowVis[nowVis.length - 1].idx).toFixed(1)} ${(padT + ph).toFixed(1)} L${xAt(nowVis[0].idx).toFixed(1)} ${(padT + ph).toFixed(1)} Z`
        : "";

    const xTickEvery = n <= 12 ? 1 : 5;
    const xLabels = ser.nowPts
      .map((p, i) => {
        if (i !== n - 1 && i % xTickEvery !== 0) return "";
        return `<text x="${xAt(i).toFixed(1)}" y="${H - 5}" text-anchor="middle" font-size="9" fill="#8d7e94" font-weight="600">${esc(p.lbl)}</text>`;
      })
      .join("");

    const rDot = n > 14 ? 2.6 : 3.4;
    const prevDots = prevVis
      .map((prev) => {
        const x = xAt(prev.idx).toFixed(1),
          yp = yAt(prev.v).toFixed(1);
        return `<circle cx="${x}" cy="${yp}" r="${Math.max(2, rDot - 0.8)}" fill="#b6a6d8" opacity="0.65"><title>Before (${prev.d}): ${prev.v} ${metricLbl}</title></circle>`;
      })
      .join("");
    const nowDots = nowVis
      .map((p) => {
        const prev = ser.prevPts[p.idx] || { v: 0, d: "" };
        const x = xAt(p.idx).toFixed(1),
          y = yAt(p.v).toFixed(1);
        const diff = p.v - prev.v;
        const diffTxt = diff > 0 ? `+${diff} vs before` : diff < 0 ? `${diff} vs before` : "same as before";
        return `<circle cx="${x}" cy="${y}" r="${rDot}" fill="#7c5cd6" stroke="#fff" stroke-width="1.2"><title>${p.d}: ${p.v} ${metricLbl} (${diffTxt})</title></circle>`;
      })
      .join("");

    return `<svg class="gtv-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Progress comparison line graph">
      <defs>
        <linearGradient id="gtv-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8f6fe0" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#8f6fe0" stop-opacity="0.01"/>
        </linearGradient>
      </defs>
      ${grid}
      ${areaPath ? `<path d="${areaPath}" fill="url(#gtv-fill)"/>` : ""}
      ${prevPath ? `<path d="${prevPath}" fill="none" stroke="#b6a6d8" stroke-width="1.7" stroke-dasharray="4 3" stroke-linecap="round" stroke-linejoin="round"/>` : ""}
      ${nowPath ? `<path d="${nowPath}" fill="none" stroke="#7c5cd6" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` : ""}
      ${prevDots}
      ${nowDots}
      ${xLabels}
    </svg>`;
  };

  const tvInsights = (st) => {
    const qs = S.gym?.quests || [];
    const today = td();
    const dowNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const dowSums = [0, 0, 0, 0, 0, 0, 0];
    const dayCounts = {};
    qs.forEach((q) => {
      Object.entries(q.doneDates || {}).forEach(([d, on]) => {
        if (!on || d > today) return;
        dayCounts[d] = (dayCounts[d] || 0) + 1;
        const w = new Date(d + "T12:00:00").getDay();
        dowSums[w]++;
      });
    });
    // Include room tasks in peak-day rhythm if present
    Object.entries(S.tdn || {}).forEach(([d, c]) => {
      if (d <= today && +c > 0) {
        dayCounts[d] = (dayCounts[d] || 0) + (+c || 0);
        const w = new Date(d + "T12:00:00").getDay();
        dowSums[w] += +c || 0;
      }
    });

    const maxDowIdx = dowSums.reduce((bi, v, i, arr) => (v > arr[bi] ? i : bi), 0);
    const hasDow = dowSums[maxDowIdx] > 0;
    const bestDayEntry = Object.entries(dayCounts).sort((a, b) => b[1] - a[1])[0];
    const topQuest = [...qs]
      .map((q) => ({ q, s: streakOf(q), tot: Object.values(q.doneDates || {}).filter(Boolean).length }))
      .sort((a, b) => b.s - a.s || b.tot - a.tot)[0];

    const byAttr = { STR: 0, WIS: 0, FOC: 0, CON: 0, DIS: 0 };
    qs.forEach((q) => {
      const c = Object.values(q.doneDates || {}).filter(Boolean).length;
      questAttrs(q).forEach((a) => {
        if (byAttr[a] != null) byAttr[a] += c;
      });
    });
    const maxAttr = Math.max(1, ...Object.values(byAttr));
    const pred = predict66(st);
    const habPct = Math.round(habitRate() * 100);
    const ratePct = Math.round((st.rate || 0) * 100);

    return {
      peakDow: hasDow ? `${dowNames[maxDowIdx]} (${dowSums[maxDowIdx]})` : "Log more days",
      bestDay: bestDayEntry ? `${bestDayEntry[1]} wins (${bestDayEntry[0].slice(5)})` : "None yet",
      topQuest: topQuest
        ? `${topQuest.q.title} · ${topQuest.s > 0 ? `🔥 ${topQuest.s}d` : `${topQuest.tot} total`}`
        : "No quests yet",
      byAttr,
      maxAttr,
      pred,
      habPct,
      ratePct,
    };
  };

  const tvSumSpan = (scope, off) => {
    const today = td(),
      pad2 = (n) => String(n).padStart(2, "0"),
      monNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      dowNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    if (scope === "d") {
      const d = shift(today, off);
      return {
        title: d === today ? `Today · ${d}` : d,
        days: [d],
        buckets: [0, 1, 2, 3, 4, 5, 6].map((i) => {
          const di = shift(d, i - 6);
          return { lbl: di.slice(5), dates: [di] };
        }),
      };
    }
    if (scope === "m") {
      const ref = new Date(today.slice(0, 7) + "-01T12:00:00");
      ref.setMonth(ref.getMonth() + off);
      const Y = ref.getFullYear(),
        M = ref.getMonth(),
        dim = new Date(Y, M + 1, 0).getDate(),
        days = [...Array(dim)].map((_, i) => `${Y}-${pad2(M + 1)}-${pad2(i + 1)}`);
      return {
        title: ref.toLocaleString("en", { month: "long", year: "numeric" }) + ` (1–${dim})`,
        days,
        buckets: days.map((ds, i) => ({ lbl: String(i + 1), dates: [ds] })),
      };
    }
    if (scope === "y") {
      const Y = +today.slice(0, 4) + off,
        buckets = [],
        allDays = [];
      for (let m = 0; m < 12; m++) {
        const dim = new Date(Y, m + 1, 0).getDate(),
          mDays = [...Array(dim)].map((_, i) => `${Y}-${pad2(m + 1)}-${pad2(i + 1)}`);
        allDays.push(...mDays);
        buckets.push({ lbl: monNames[m], dates: mDays });
      }
      return { title: `${Y} (Jan–Dec)`, days: allDays, buckets };
    }
    const dow = new Date(today + "T12:00:00").getDay(),
      sun = shift(today, -dow + off * 7),
      days = [...Array(7)].map((_, i) => shift(sun, i));
    return {
      title: `${sun.slice(5)} → ${days[6].slice(5)} (Sun–Sat)`,
      days,
      buckets: days.map((ds, i) => ({ lbl: dowNames[i], dates: [ds] })),
    };
  };

  const tvMiniBarChart = (items, emptyMsg) => {
    if (!items.length) return `<div class="g-empty" style="padding:12px">${emptyMsg}</div>`;
    const maxV = Math.max(1, ...items.map((x) => x.v));
    return `<div class="gtv-mix" style="border-top:0;padding-top:0;margin-top:4px">${items
      .map((x) => {
        const w = Math.round((x.v / maxV) * 100);
        return `<div class="gtv-mix-row" style="grid-template-columns:86px 1fr 44px"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(x.label)}">${esc(x.label)}</span><div class="gtv-mix-bar"><i style="width:${w}%;background:${x.color}"></i></div><b>${esc(x.text)}</b></div>`;
      })
      .join("")}</div>`;
  };

  const tvMiniLineChart = (pts, color, unitLbl, maxFixed) => {
    const W = 280, H = 96, padL = 24, padR = 8, padT = 8, padB = 18;
    const pw = W - padL - padR, ph = H - padT - padB;
    const valid = pts.map((p, i) => ({ ...p, i })).filter((p) => p.v != null);
    const maxV = maxFixed || Math.max(1, ...valid.map((p) => p.v), 1);
    const xAt = (i) => (pts.length <= 1 ? padL + pw / 2 : padL + (i / (pts.length - 1)) * pw);
    const yAt = (v) => padT + ph - (Math.min(maxV, Math.max(0, v)) / maxV) * ph;
    const grid = [0, maxV / 2, maxV]
      .map((g) => `<line x1="${padL}" y1="${yAt(g).toFixed(1)}" x2="${W - padR}" y2="${yAt(g).toFixed(1)}" stroke="#ece4f6" stroke-width="1"/><text x="${padL - 4}" y="${(yAt(g) + 3).toFixed(1)}" text-anchor="end" font-size="8" fill="#8d7e94">${Math.round(g)}</text>`)
      .join("");
    const step = pts.length > 14 ? 5 : 1;
    const xl = pts
      .map((p, i) => (i !== pts.length - 1 && i % step !== 0 ? "" : `<text x="${xAt(i).toFixed(1)}" y="${H - 4}" text-anchor="middle" font-size="8" fill="#8d7e94">${esc(p.lbl)}</text>`))
      .join("");
    const path = valid.map((p, k) => `${k === 0 ? "M" : "L"}${xAt(p.i).toFixed(1)},${yAt(p.v).toFixed(1)}`).join(" ");
    const dots = valid
      .map((p) => `<circle cx="${xAt(p.i).toFixed(1)}" cy="${yAt(p.v).toFixed(1)}" r="2.4" fill="${color}" stroke="#fff" stroke-width="1"><title>${esc(p.lbl)}: ${p.v}${unitLbl}</title></circle>`)
      .join("");
    return `<svg viewBox="0 0 ${W} ${H}" class="jt-svg">${grid}${xl}${path ? `<path d="${path}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` : ""}${dots}</svg>`;
  };

  const tvMacroPieSvg = (c, p, f) => {
    const kc = (+c || 0) * 4,
      kp = (+p || 0) * 4,
      kf = (+f || 0) * 9,
      tot = kc + kp + kf;
    if (!tot) {
      return `<div class="g-sub" style="text-align:center;padding:12px">No meals logged in this timeframe yet.</div>`;
    }
    const items = [
      { lbl: "Carbs", v: kc, g: Math.round(c), color: "#7b5ea7" },
      { lbl: "Protein", v: kp, g: Math.round(p), color: "#e8833a" },
      { lbl: "Fats", v: kf, g: Math.round(f), color: "#d9a93b" },
    ].filter((x) => x.v > 0);
    const cx = 56, cy = 56, R = 46;
    let a = -Math.PI / 2;
    const arcs = items.map((x) => {
      const frac = x.v / tot;
      if (frac >= 0.999) return `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${x.color}"/>`;
      const a0 = a, a1 = a + frac * Math.PI * 2;
      a = a1;
      return `<path d="M${cx},${cy} L${(cx + R * Math.cos(a0)).toFixed(1)},${(cy + R * Math.sin(a0)).toFixed(1)} A${R},${R} 0 ${frac > 0.5 ? 1 : 0} 1 ${(cx + R * Math.cos(a1)).toFixed(1)},${(cy + R * Math.sin(a1)).toFixed(1)} Z" fill="${x.color}" stroke="#fff" stroke-width="1.5"/>`;
    }).join("");
    return `<div style="display:flex;align-items:center;gap:12px;margin-top:4px">
      <svg viewBox="0 0 112 112" style="width:94px;height:94px;flex:none">${arcs}<circle cx="${cx}" cy="${cy}" r="18" fill="rgba(255,255,255,0.88)"/><text x="${cx}" y="${cy + 3}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#2f2a5a">${Math.round(tot)}</text></svg>
      <div style="flex:1;display:flex;flex-direction:column;gap:4px;font-size:11.5px">${items.map((x) => `<div style="display:flex;align-items:center;gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:${x.color}"></span><span>${x.lbl}</span><b style="margin-left:auto">${x.g}g (${Math.round((x.v / tot) * 100)}%)</b></div>`).join("")}</div>
    </div>`;
  };

  const vGymTvSummary = () => {
    const today = td();
    const span = tvSumSpan(tvSumScope, tvSumOff);
    const daySet = new Set(span.days);
    const pastDays = span.days.filter((d) => d <= today);
    const denomDays = Math.max(1, pastDays.length);

    // 1. Move me Quests & Tasks Line
    const actPts = span.buckets.map((b) => ({
      lbl: b.lbl,
      v: b.dates.reduce((sum, d) => sum + tvCountDay(d, "all"), 0),
    }));
    const questsTot = (S.gym?.quests || []).reduce(
      (a, q) => a + Object.keys(q.doneDates || {}).filter((d) => q.doneDates[d] && daySet.has(d)).length,
      0,
    );
    const tasksTot = (S.doneTasks || []).filter((x) => daySet.has(x.completedDate)).length;
    const focusTot = span.days.reduce((a, d) => a + (+(S.focus || {})[d] || 0), 0);

    // 2. Habits Bar
    const habItems = (S.habits || []).slice(0, 8).map((h) => {
      const done = pastDays.filter((d) => S.hl?.[d + h.id]).length;
      const pct = Math.round((done / denomDays) * 100);
      return { label: h.n, v: pct, text: `${pct}%`, color: h.c || "#8f6fe0" };
    });

    // 3. Nutrition Pie & Water Bar
    const meals = (S.food || []).filter((x) => daySet.has(x.d));
    const carbs = meals.reduce((a, x) => a + (+x.c || 0), 0);
    const prot = meals.reduce((a, x) => a + (+x.p || 0), 0);
    const fat = meals.reduce((a, x) => a + (+x.f || 0), 0);
    const kcalTot = meals.reduce((a, x) => a + (+x.k || 0), 0);
    const waterTot = span.days.reduce((a, d) => a + (+(S.water || {})[d] || 0), 0);
    const waterGoal = (S.goals?.w || 8) * denomDays;

    // 4. Safe Box Money Bar
    const moneyItems = (S.money || []).filter((x) => daySet.has(x.d));
    const mIn = moneyItems.filter((x) => x.t === "in").reduce((a, x) => a + (+x.a || 0), 0);
    const mOut = moneyItems.filter((x) => x.t === "out").reduce((a, x) => a + (+x.a || 0), 0);
    const moneyBars = [
      { label: "Income", v: mIn, text: `+${Math.round(mIn)}`, color: "#3f9c72" },
      { label: "Expense", v: mOut, text: `−${Math.round(mOut)}`, color: "#c9647f" },
    ];

    // 5. Sleep & Wellness Line
    const sleepPts = span.buckets.map((b) => {
      const vs = b.dates.map((d) => (S.jr || {})[d]?.sleep).filter((v) => v != null && v !== "").map(Number);
      return { lbl: b.lbl, v: vs.length ? +(vs.reduce((a, x) => a + x, 0) / vs.length).toFixed(1) : null };
    });
    const sleepVals = sleepPts.filter((p) => p.v != null);
    const avgSleep = sleepVals.length
      ? (sleepVals.reduce((a, p) => a + p.v, 0) / sleepVals.length).toFixed(1) + "h"
      : "—";

    const scopeTabs = [
      ["d", "Daily"],
      ["w", "Weekly"],
      ["m", "Monthly"],
      ["y", "Yearly"],
    ];

    return `
      <div class="gtv-sum-layout">
        <div class="gtv-side-tabs" role="tablist" aria-label="Summary timeframe">
          ${scopeTabs.map(([k, lbl]) => `<button type="button" class="${tvSumScope === k ? "on" : ""}" onclick="GTV.sumScope('${k}')">${lbl}</button>`).join("")}
        </div>
        <div class="gtv-sum-main">
          <div class="card gtv-card" style="margin-bottom:0!important">
            <div class="gtv-head">
              <div><b>📋 Detail Summary</b><small>${esc(span.title)}</small></div>
              <div class="gtv-ctrl-r">
                <button class="g-btn sm" onclick="GTV.sumNav(-1)" aria-label="Previous period">◀</button>
                <button class="g-btn sm" onclick="GTV.sumNav(1)" ${tvSumOff >= 0 ? "disabled" : ""} aria-label="Next period">▶</button>
              </div>
            </div>
          </div>

          <div class="gtv-chart-grid">
            <div class="card gtv-card">
              <div class="gtv-head"><b>🏃 Quests, Tasks &amp; Focus</b><small>Line · ${questsTot}q · ${tasksTot}t · ${focusTot}f</small></div>
              ${tvMiniLineChart(actPts, "#7c5cd6", " wins")}
            </div>

            <div class="card gtv-card">
              <div class="gtv-head"><b>🌙 Sleep Hours</b><small>Line · Avg ${avgSleep}</small></div>
              ${tvMiniLineChart(sleepPts, "#4b8bb3", "h", 12)}
            </div>

            <div class="card gtv-card">
              <div class="gtv-head"><b>📌 Habit Consistency</b><small>Bar · ${habItems.length} habits</small></div>
              ${tvMiniBarChart(habItems, "No habits added yet.")}
            </div>

            <div class="card gtv-card">
              <div class="gtv-head"><b>🍎 Nutrition &amp; Water</b><small>Pie · ${Math.round(kcalTot)} kcal · ${waterTot * 250} ml</small></div>
              ${tvMacroPieSvg(carbs, prot, fat)}
              ${tvMiniBarChart([{ label: "💧 Water", v: waterTot, text: `${waterTot}/${waterGoal}`, color: "#3794cb" }], "")}
            </div>

            <div class="card gtv-card">
              <div class="gtv-head"><b>🔐 Safe Box Balance</b><small>Bar · Net ${mIn - mOut >= 0 ? "+" : "−"}${Math.round(Math.abs(mIn - mOut))}</small></div>
              ${tvMiniBarChart(moneyBars, "No entries logged.")}
            </div>
          </div>
        </div>
      </div>`;
  };

  const vGymTv = () => {
    const first = firstDay(),
      horizon = S.gym.challengeDays || 66,
      st = computeStats(),
      chPct = Math.min(100, Math.round((st.dayNum / horizon) * 100)),
      doneToday = S.gym.quests.filter((q) => q.doneDates?.[td()]).map((q) => q.title),
      skippedToday = S.gym.quests.filter((q) => q.skippedDates?.[td()]).map((q) => q.title),
      recent = (S.gym.recentLogs || []).slice(0, 5);

    const ser = tvSeries(tvRange, tvMetric, tvOffset, tvCumulative);
    const sumNow = ser.nowPts.filter((p) => !p.future).reduce((a, p) => a + p.raw, 0);
    const sumPrev = ser.prevPts.filter((p) => !p.future).reduce((a, p) => a + p.raw, 0);
    const delta = sumNow - sumPrev;
    const pct = sumPrev > 0 ? Math.round((delta / sumPrev) * 100) : sumNow > 0 ? 100 : 0;
    const metricLbl =
      tvMetric === "quests" ? "quests" : tvMetric === "all" ? "wins" : "XP";
    const badgeCls = delta > 0 ? "up" : delta < 0 ? "dn" : "eq";
    const badgeTxt =
      delta > 0
        ? `↗ +${delta} (+${pct}%) vs before`
        : delta < 0
          ? `↘ ${delta} (${pct}%) vs before`
          : `= Same as before`;
    const avgNow = (sumNow / ser.slots).toFixed(1);
    const avgPrev = (sumPrev / (ser.prevSlots || ser.slots)).toFixed(1);
    const ins = tvInsights(st);

    return `
        <div class="g-hero">
          <div class="g-hero-top">
            <span>DAY ${st.dayNum} / ${horizon}</span>
            <span>${st.todayTasks}/${st.totalQuests} quests today</span>
          </div>
          <div class="g-class">${st.clsName}</div>
          <div class="g-tag">${st.clsTag}</div>
          <div class="g-xp">
            <b style="color:#ffe38f">LVL ${st.level}</b>
            <div class="g-bar lt"><i style="width:${(st.xpInLvl / 500) * 100}%"></i></div>
            <span>${st.xpToNext} XP to go</span>
          </div>
          <div class="g-stats">
            ${st.attrs
              .map((a) => `<div class="g-stat ${a.k === st.topAttr.k ? "top" : ""}" role="button" tabindex="0" title="${esc(a.why)}" onclick="GSTAT.open('${a.k}')" onkeydown="event.key=='Enter'&&GSTAT.open('${a.k}')"><em>${a.icon}</em><b>${a.v}</b><span>${a.short}</span></div>`)
              .join("")}
          </div>
          ${weekStrip()}
        </div>

        <div class="g-seg" role="tablist" aria-label="TV Section">
          <button class="${tvView === "overview" ? "on" : ""}" onclick="GTV.view('overview')">📈 Overview &amp; Pace</button>
          <button class="${tvView === "summary" ? "on" : ""}" onclick="GTV.view('summary')">📋 Detail Summary</button>
        </div>

        ${tvView === "summary" ? vGymTvSummary() : `
        <div class="card gtv-card">
          <div class="gtv-head">
            <div>
              <b>📈 Progress vs Before</b>
              <small>${esc(ser.spanLbl)} vs ${esc(ser.prevLbl)}</small>
            </div>
            <div class="hb-scope" role="tablist" aria-label="Time range">
              <button class="${tvRange === "w" ? "on" : ""}" onclick="GTV.range('w')">Week</button>
              <button class="${tvRange === "m" ? "on" : ""}" onclick="GTV.range('m')">Month</button>
              <button class="${tvRange === "y" ? "on" : ""}" onclick="GTV.range('y')">Year</button>
            </div>
          </div>

          <div class="gtv-controls">
            <div class="hb-scope" role="tablist" aria-label="Metric">
              <button class="${tvMetric === "quests" ? "on" : ""}" onclick="GTV.metric('quests')">Quests</button>
              <button class="${tvMetric === "all" ? "on" : ""}" onclick="GTV.metric('all')">All wins</button>
              <button class="${tvMetric === "xp" ? "on" : ""}" onclick="GTV.metric('xp')">XP</button>
            </div>
            <div class="gtv-ctrl-r">
              <button class="g-btn sm ${tvCumulative ? "pri" : ""}" onclick="GTV.cum()" title="Switch between daily values and cumulative climb">${tvCumulative ? "Cumulative" : "Daily"}</button>
              <button class="g-btn sm" onclick="GTV.nav(-1)" title="Previous period">◀</button>
              <button class="g-btn sm" onclick="GTV.nav(1)" ${tvOffset >= 0 ? "disabled" : ""} title="Next period">▶</button>
            </div>
          </div>

          <div class="gtv-delta">
            <div class="gtv-big">
              <b>${sumNow}</b>
              <span>vs ${sumPrev} ${metricLbl}</span>
            </div>
            <span class="gtv-pill ${badgeCls}">${badgeTxt}</span>
          </div>

          ${tvLineSvg(ser, metricLbl)}

          <div class="gtv-legend">
            <span><i class="sol"></i> Now (${avgNow}/${ser.unit}) · ${ser.activeNow}/${ser.slots} active</span>
            <span><i class="dsh"></i> Before (${avgPrev}/${ser.unit}) · ${ser.activePrev}/${ser.prevSlots || ser.slots} active</span>
          </div>
        </div>

        <div class="g-tiles">
          <div class="g-tile"><b>${st.questsDone}</b><small>✅ Quests done</small></div>
          <div class="g-tile"><b>${st.bestStreak}d</b><small>🔥 Best streak</small></div>
          <div class="g-tile"><b>${st.gymDays}</b><small>📅 Active days</small></div>
          <div class="g-tile"><b>${st.focusToday}</b><small>🎯 Focus today</small></div>
          <div class="g-tile"><b>${st.protToday}g</b><small>🥩 / ${S.goals?.p || 120}g protein</small></div>
          <div class="g-tile"><b>${st.waterLiters}L</b><small>💧 Water</small></div>
        </div>

        <div class="card gtv-ins-card">
          <div class="gtv-head">
            <b>🔮 Momentum &amp; Insights</b>
            <small>Day ${st.dayNum} / ${horizon} (${chPct}%)</small>
          </div>
          <div class="g-bar" style="margin:6px 0"><i style="width:${chPct}%"></i></div>
          <div class="gtv-ins-grid">
            <div class="gtv-ins-item">
              <small>Day-${horizon} pace</small>
              <b>LVL ${ins.pred.level} · +${ins.pred.xpPerDay} XP/d</b>
              <span>${ins.pred.questsPerDay} quests/day · ${ins.pred.remain}d left</span>
            </div>
            <div class="gtv-ins-item">
              <small>Peak weekday</small>
              <b>${esc(ins.peakDow)}</b>
              <span>Best day: ${esc(ins.bestDay)}</span>
            </div>
            <div class="gtv-ins-item">
              <small>Top quest</small>
              <b>${esc(ins.topQuest)}</b>
              <span>Quest follow-through: ${ins.ratePct}%</span>
            </div>
            <div class="gtv-ins-item">
              <small>Weekly habits</small>
              <b>${ins.habPct}% ticked</b>
              <span>${st.tasks} tasks · ${st.focus} focus total</span>
            </div>
          </div>
          <div class="gtv-mix">
            ${Object.entries(ATTR_STYLE)
              .map(([k, m]) => {
                const c = ins.byAttr[k] || 0;
                const w = Math.round((c / ins.maxAttr) * 100);
                return `<div class="gtv-mix-row" title="${m.name}: ${c} quests"><span>${m.suit} ${k}</span><div class="gtv-mix-bar"><i style="width:${w}%;background:${m.color}"></i></div><b>${c}</b></div>`;
              })
              .join("")}
          </div>
        </div>

        <div class="q-top" style="border-color:#8f6fe0"><div class=q-top-row><b style="font-family:inherit">✅ What you've done</b><small>Started ${first} · today ${td()}</small></div>
          <div class="g-sub" style="color:#e4d9ff;margin-top:5px"><b>Today</b> · done: ${doneToday.length ? doneToday.map(esc).join(", ") : "none yet"}${skippedToday.length ? ` · skipped: ${skippedToday.map(esc).join(", ")}` : ""}</div>
          <div class="g-sub" style="color:#e4d9ff"><b>Recent finishes</b> · ${recent.length ? recent.map((r) => `${esc(r.title)} (${r.d})`).join(" · ") : "none yet"}</div>
          <div class="g-sub" style="color:#e4d9ff"><b>All logs</b> · ${st.questsDone} Move me quests · ${st.tasks} room tasks · ${st.focus} focus sessions · ${st.gymDays} active days</div>
        </div>`}`;
  };

  window.GTV = {
    view: (v) => {
      tvView = v;
      R();
    },
    sumScope: (s) => {
      tvSumScope = s;
      tvSumOff = 0;
      R();
    },
    sumNav: (d) => {
      tvSumOff = Math.min(0, tvSumOff + d);
      R();
    },
    range: (r) => {
      tvRange = r;
      tvOffset = 0;
      R();
    },
    metric: (m) => {
      tvMetric = m;
      R();
    },
    cum: () => {
      tvCumulative = !tvCumulative;
      R();
    },
    nav: (d) => {
      tvOffset = Math.min(0, tvOffset + d);
      R();
    },
    settings: () => {
      const sd = document.getElementById("gy-start")?.value;
      const dn = +document.getElementById("gy-days")?.value;
      if (sd) S.gym.startDay = sd;
      if (dn >= 1 && dn <= 365) S.gym.challengeDays = dn;
      syncAll();
    },
    clean: () => {
      const n = pruneGym(true);
      syncAll();
      alert(n ? `Removed ${n} old gym entries.` : "No old gym entries to remove.");
    },
  };

  /* ================= 7. MOVE ME ================= */
  let wmTab = "todo"; // 'todo' | 'done' | 'skip'
  let activeQuestId = null; // null = list, id = workout detail
  let wmAdding = false;
  let editingQuestId = null; // quest ID currently being edited (list or detail)
  let addingHeadFor = null; // quest ID or "draft" when adding a sub-head inline
  let editingHeadId = null; // sub-head ID being renamed inline
  let editingHeadNoteId = null; // sub-head ID (or "__general" / "draft:<id>" / "draft:__general") whose note is being edited
  let editingMoveId = null; // move ID being edited inline
  let wmDraftHeads = []; // [{ id, name, note }]
  let wmDraftMoves = []; // [{ id, headId, name, sets }]
  let wmDraftGeneralNote = "";
  let wmTimer = null; // { qid, mid, headName, name, totalSets, curSet, durSecs, remSecs, running, endAt, finished, msg, iv }
  const wmTimerDismissed = new Set(); // quest IDs where user explicitly closed the auto-shown timer
  let wmAudioCtx = null;

  const parseTimedMove = (raw) => {
    const s = String(raw || "").trim().toLowerCase();
    if (!s) return null;
    let sets = 1;
    let rest = s;
    const setM = /^(\d+)\s*[x×]\s*(.+)$/.exec(s);
    if (setM) {
      sets = Math.max(1, parseInt(setM[1], 10) || 1);
      rest = setM[2].trim();
    }
    const colonM = /^(\d+):([0-5]?\d)(?:\s*(?:min|mins|m|sec|secs|s)?)?$/.exec(rest);
    if (colonM) {
      const secs = parseInt(colonM[1], 10) * 60 + parseInt(colonM[2], 10);
      return secs > 0 ? { sets, secs } : null;
    }
    const unitM = /^(\d+(?:\.\d+)?)\s*(seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h)(?:\b|$)/.exec(rest);
    if (unitM) {
      const num = parseFloat(unitM[1]);
      const u = unitM[2];
      if (!Number.isFinite(num) || num <= 0) return null;
      if (u.startsWith("h")) return { sets, secs: Math.max(1, Math.round(num * 3600)) };
      if (u.startsWith("m")) return { sets, secs: Math.max(1, Math.round(num * 60)) };
      return { sets, secs: Math.max(1, Math.round(num)) };
    }
    return null;
  };
  const fmtTimer = (sec) => {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  };
  const orderedMovesOf = (q) => {
    const heads = q?.session?.heads || [];
    const moves = q?.session?.moves || [];
    const headIds = new Set(heads.map((h) => h.id));
    const out = [];
    heads.forEach((h) => {
      moves.forEach((m) => { if (m.headId === h.id) out.push(m); });
    });
    moves.forEach((m) => {
      if (!m.headId || !headIds.has(m.headId)) out.push(m);
    });
    return out;
  };
  const playTimerChime = (final = true) => {
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      wmAudioCtx = wmAudioCtx || new C();
      if (wmAudioCtx.state === "suspended") wmAudioCtx.resume();
      const ctx = wmAudioCtx;
      const notes = final ? [784, 988, 1318] : [660, 880];
      notes.forEach((hz, i) => {
        const t = ctx.currentTime + i * 0.18;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.value = hz;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(t);
        o.stop(t + 0.18);
      });
    } catch {}
  };
  const stopWmTimerIv = () => {
    if (wmTimer?.iv) {
      clearInterval(wmTimer.iv);
      wmTimer.iv = null;
    }
  };
  const prepareWmTimer = (q, move, msg = "") => {
    const parsed = parseTimedMove(move?.sets);
    if (!q || !move || !parsed) return false;
    stopWmTimerIv();
    const headName = move.headId
      ? (q.session?.heads || []).find((h) => h.id === move.headId)?.name || ""
      : "";
    wmTimer = {
      qid: q.id,
      mid: move.id,
      headName,
      name: move.name,
      totalSets: parsed.sets,
      curSet: 1,
      durSecs: parsed.secs,
      remSecs: parsed.secs,
      running: false,
      endAt: 0,
      finished: false,
      msg: msg || "Ready — press Start",
      iv: null,
    };
    return true;
  };
  const findNextTimedMoveAfter = (q, mid, d = td()) => {
    const list = orderedMovesOf(q);
    const idx = list.findIndex((m) => m.id === mid);
    if (idx < 0) return null;
    for (let i = idx + 1; i < list.length; i++) {
      const m = list[i];
      if (!moveDone(q, m.id, d)) {
        if (parseTimedMove(m.sets)) return m;
        // Only auto-show timer for the very next unchecked task
        return null;
      }
    }
    return null;
  };
  const findFirstTimedMove = (q, d = td()) => {
    if (!q || q.doneDates?.[d]) return null;
    const list = orderedMovesOf(q);
    for (let i = 0; i < list.length; i++) {
      const m = list[i];
      if (!moveDone(q, m.id, d)) {
        return parseTimedMove(m.sets) ? m : null;
      }
    }
    return null;
  };
  const updateWmTimerDom = () => {
    if (!wmTimer) return;
    const pct = Math.min(
      100,
      Math.max(0, Math.round(((wmTimer.durSecs - wmTimer.remSecs) / Math.max(1, wmTimer.durSecs)) * 100)),
    );
    document.querySelectorAll("[data-wm-tm-clock]").forEach((el) => {
      el.textContent = fmtTimer(wmTimer.remSecs);
    });
    document.querySelectorAll("[data-wm-tm-bar]").forEach((el) => {
      el.style.width = `${pct}%`;
    });
  };
  const onWmTimerFinish = () => {
    if (!wmTimer) return;
    stopWmTimerIv();
    wmTimer.running = false;
    wmTimer.remSecs = 0;
    const q = findQ(wmTimer.qid);
    const d = td();
    if (wmTimer.curSet < wmTimer.totalSets) {
      playTimerChime(false);
      wmTimer.curSet += 1;
      wmTimer.remSecs = wmTimer.durSecs;
      wmTimer.msg = `Set ${wmTimer.curSet - 1} done! Press Start for Set ${wmTimer.curSet}`;
      R();
      return;
    }
    // Final set done — auto-tick this move
    playTimerChime(true);
    const finishedMid = wmTimer.mid;
    const finishedName = wmTimer.name;
    if (q && q.session?.moves?.some((x) => x.id === finishedMid)) {
      q.moveLog = q.moveLog || {};
      const list = q.moveLog[d] || (q.moveLog[d] = []);
      if (!list.includes(finishedMid)) list.push(finishedMid);
      syncQuestDoneFromMoves(q, d);
    }
    wmTimer.finished = true;
    wmTimer.msg = `${finishedName} completed ✓`;
    // Queue next unchecked timed task if it immediately follows
    const nextTimed = q ? findNextTimedMoveAfter(q, finishedMid, d) : null;
    if (nextTimed) {
      prepareWmTimer(q, nextTimed, `Up next after ${finishedName} — press Start`);
    }
    syncAll();
  };
  const startWmTimerIv = () => {
    stopWmTimerIv();
    if (!wmTimer || !wmTimer.running) return;
    wmTimer.iv = setInterval(() => {
      if (!wmTimer || !wmTimer.running) {
        stopWmTimerIv();
        return;
      }
      const rem = (wmTimer.endAt - Date.now()) / 1000;
      if (rem <= 0) {
        onWmTimerFinish();
      } else {
        wmTimer.remSecs = rem;
        updateWmTimerDom();
      }
    }, 200);
  };
  const renderWmTimerCard = (qid, compact = false) => {
    const isLive = wmTimer && wmTimer.qid === qid;
    let t = isLive ? wmTimer : null;
    if (!t) {
      if (wmTimerDismissed.has(qid)) return "";
      const q = findQ(qid);
      const firstTimed = findFirstTimedMove(q, td());
      const parsed = firstTimed && parseTimedMove(firstTimed.sets);
      if (!firstTimed || !parsed) return "";
      const headName = firstTimed.headId
        ? (q.session?.heads || []).find((h) => h.id === firstTimed.headId)?.name || ""
        : "";
      t = {
        qid: q.id,
        mid: firstTimed.id,
        headName,
        name: firstTimed.name,
        totalSets: parsed.sets,
        curSet: 1,
        durSecs: parsed.secs,
        remSecs: parsed.secs,
        running: false,
        finished: false,
        msg: "First up — press Start",
        isPreview: true,
      };
    }
    const pct = Math.min(
      100,
      Math.max(0, Math.round(((t.durSecs - t.remSecs) / Math.max(1, t.durSecs)) * 100)),
    );
    const setDots =
      t.totalSets > 1
        ? `<span class="wm-tm-dots">${Array.from({ length: t.totalSets }, (_, idx) => {
            const sn = idx + 1;
            const cls =
              t.finished || sn < t.curSet
                ? "is-done"
                : sn === t.curSet
                  ? "is-cur"
                  : "";
            return `<i class="${cls}" title="Set ${sn}"></i>`;
          }).join("")}</span>`
        : "";
    const clockAttr = t.isPreview ? "" : " data-wm-tm-clock";
    const barAttr = t.isPreview ? "" : " data-wm-tm-bar";
    return `<div class="wm-timer-card${t.running ? " is-run" : ""}${t.finished ? " is-done" : ""}${compact ? " is-compact" : ""}" onclick="event.stopPropagation()">
      <div class="wm-tm-top">
        <div class="wm-tm-meta">
          ${t.headName ? `<small class="wm-tm-head">${esc(t.headName)}</small>` : ""}
          <b>⏱ ${esc(t.name)}</b>
          ${t.totalSets > 1 ? `<span class="wm-tm-set">Set ${Math.min(t.curSet, t.totalSets)}/${t.totalSets} ${setDots}</span>` : ""}
        </div>
        <button type="button" class="x" onclick="WM.timerClose('${t.qid}')" aria-label="Close timer">✕</button>
      </div>
      <div class="wm-tm-main">
        <span class="wm-tm-clock"${clockAttr}>${fmtTimer(t.remSecs)}</span>
        <div class="wm-tm-status">${esc(t.msg)}</div>
      </div>
      <div class="wm-tm-bar-bg"><i${barAttr} style="width:${pct}%"></i></div>
      <div class="wm-tm-acts">
        ${
          t.isPreview
            ? `<button type="button" class="g-btn sm pri" onclick="WM.timerQuickStart('${t.qid}','${t.mid}')">▶ Start</button>`
            : t.finished
              ? `<button type="button" class="g-btn sm" onclick="WM.timerReset()">↺ Run again</button>`
              : t.running
                ? `<button type="button" class="g-btn sm gold" onclick="WM.timerPause()">⏸ Pause</button>`
                : `<button type="button" class="g-btn sm pri" onclick="WM.timerStart()">▶ ${t.remSecs < t.durSecs ? "Resume" : "Start"}</button>`
        }
        ${!t.isPreview && !t.finished ? `<button type="button" class="g-btn sm" onclick="WM.timerReset()">↺ Reset</button>` : ""}
        ${!t.isPreview && !t.finished && t.totalSets > 1 && t.curSet < t.totalSets ? `<button type="button" class="g-btn sm" onclick="WM.timerNextSet()">⏭ Next set</button>` : ""}
      </div>
    </div>`;
  };

  const renderMoveColsHead = () =>
    `<div class="mv-cols-head"><span>Sub-task</span><span>Reps × times / time</span></div>`;

  const renderQuestForm = (q) => {
    const isEdit = !!q;
    const pfx = isEdit ? "wm-ed" : "wm-nw";
    const title = q ? q.title : "";
    const freq = q ? q.freq : "Daily";
    const diff = q ? q.diff : "Medium";
    const target = q ? q.target : 1;
    const unit = q ? q.unit : "session";
    const attrs = q ? questAttrs(q) : ["STR"];
    const xpVal = q ? (q.xp || 100) : 100;
    const dur = q?.session?.duration || "25 min";
    const opts = (arr, cur, label = (x) => x) =>
      arr.map((o) => `<option value="${o}" ${cur === o ? "selected" : ""}>${label(o)}</option>`).join("");

    const draftSection = isEdit
      ? ""
      : (() => {
          const headGroups = wmDraftHeads
            .map((h, hi) => {
              const items = wmDraftMoves.filter((m) => m.headId === h.id);
              const noteKey = `draft:${h.id}`;
              const isEditingNote = editingHeadNoteId === noteKey;
              const noteText = (h.note || "").trim();
              return `<div class="mv-head-group is-draft">
                <div class="mv-head-bar">
                  <b>${esc(h.name)}</b>
                  <small>${items.length} task${items.length === 1 ? "" : "s"}</small>
                  <button type="button" class="x mv-ord" ${hi ? "" : "disabled"} title="Move sub-head up" onclick="WM.draftMoveHead('${h.id}',-1)">↑</button>
                  <button type="button" class="x mv-ord" ${hi < wmDraftHeads.length - 1 ? "" : "disabled"} title="Move sub-head down" onclick="WM.draftMoveHead('${h.id}',1)">↓</button>
                  <button type="button" class="x rm" title="Remove sub-head" onclick="WM.draftDelHead('${h.id}')">✕</button>
                </div>
                ${
                  isEditingNote
                    ? `<div class="mv-head-note-ed">
                        <textarea id="wm-dhn-in-${h.id}" rows="2" placeholder="Add a note for ${esc(h.name)}… (form cues, tempo, reminders)" onkeydown="if((event.metaKey||event.ctrlKey)&&event.key==='Enter'){event.preventDefault();WM.draftSaveHeadNote('${h.id}');}">${esc(h.note || "")}</textarea>
                        <div class="mv-head-note-acts">
                          ${noteText ? `<button type="button" class="g-btn sm danger" onclick="WM.draftClearHeadNote('${h.id}')">Clear</button>` : ""}
                          <button type="button" class="g-btn sm" onclick="WM.draftToggleHeadNote(null)">Cancel</button>
                          <button type="button" class="g-btn sm pri" onclick="WM.draftSaveHeadNote('${h.id}')">Save note</button>
                        </div>
                      </div>`
                    : noteText
                      ? `<button type="button" class="mv-head-note" title="Tap to edit note" onclick="WM.draftToggleHeadNote('${h.id}')"><span class="mv-head-note-ico" aria-hidden="true">📝</span><span class="mv-head-note-txt">${esc(noteText)}</span></button>`
                      : `<button type="button" class="mv-head-note-add" onclick="WM.draftToggleHeadNote('${h.id}')">＋ Add note</button>`
                }
                ${items.length ? renderMoveColsHead() : ""}
                ${items
                  .map(
                    (m, mi) =>
                      `<div class="mv-draft-row"><span class="nm">${esc(m.name)}</span><span class="st">${esc(m.sets || "—")}</span><span class="mv-draft-acts"><button type="button" class="x mv-ord" ${mi ? "" : "disabled"} title="Move up" onclick="WM.draftMoveMove('${m.id}',-1)">↑</button><button type="button" class="x mv-ord" ${mi < items.length - 1 ? "" : "disabled"} title="Move down" onclick="WM.draftMoveMove('${m.id}',1)">↓</button><button type="button" class="x rm" onclick="WM.draftDelMove('${m.id}')" aria-label="Remove">✕</button></span></div>`,
                  )
                  .join("")}
                <div class="mv-add-grid">
                  <input id="wm-dm-name-${h.id}" placeholder="Sub-task (e.g. Push up)" onkeydown="if(event.key==='Enter'){event.preventDefault();WM.draftAddMove('${h.id}');}">
                  <input id="wm-dm-sets-${h.id}" placeholder="2×10 times / 3×45 secs" onkeydown="if(event.key==='Enter'){event.preventDefault();WM.draftAddMove('${h.id}');}">
                  <button type="button" class="g-btn sm pri" onclick="WM.draftAddMove('${h.id}')">＋</button>
                </div>
              </div>`;
            })
            .join("");
          const loose = wmDraftMoves.filter(
            (m) => !m.headId || !wmDraftHeads.some((h) => h.id === m.headId),
          );
          const dGenNote = (wmDraftGeneralNote || "").trim();
          const dGenEditing = editingHeadNoteId === "draft:__general";
          const looseHtml = loose.length
            ? `<div class="mv-head-group is-draft">${
                wmDraftHeads.length
                  ? `<div class="mv-head-bar"><b>General</b><small>${loose.length}</small></div>${
                      dGenEditing
                        ? `<div class="mv-head-note-ed">
                            <textarea id="wm-dhn-in-__general" rows="2" placeholder="Add a note for General…" onkeydown="if((event.metaKey||event.ctrlKey)&&event.key==='Enter'){event.preventDefault();WM.draftSaveHeadNote('__general');}">${esc(wmDraftGeneralNote || "")}</textarea>
                            <div class="mv-head-note-acts">
                              ${dGenNote ? `<button type="button" class="g-btn sm danger" onclick="WM.draftClearHeadNote('__general')">Clear</button>` : ""}
                              <button type="button" class="g-btn sm" onclick="WM.draftToggleHeadNote(null)">Cancel</button>
                              <button type="button" class="g-btn sm pri" onclick="WM.draftSaveHeadNote('__general')">Save note</button>
                            </div>
                          </div>`
                        : dGenNote
                          ? `<button type="button" class="mv-head-note" title="Tap to edit note" onclick="WM.draftToggleHeadNote('__general')"><span class="mv-head-note-ico" aria-hidden="true">📝</span><span class="mv-head-note-txt">${esc(dGenNote)}</span></button>`
                          : `<button type="button" class="mv-head-note-add" onclick="WM.draftToggleHeadNote('__general')">＋ Add note</button>`
                    }`
                  : ""
              }${renderMoveColsHead()}${loose
                .map(
                  (m, mi) =>
                    `<div class="mv-draft-row"><span class="nm">${esc(m.name)}</span><span class="st">${esc(m.sets || "—")}</span><span class="mv-draft-acts"><button type="button" class="x mv-ord" ${mi ? "" : "disabled"} title="Move up" onclick="WM.draftMoveMove('${m.id}',-1)">↑</button><button type="button" class="x mv-ord" ${mi < loose.length - 1 ? "" : "disabled"} title="Move down" onclick="WM.draftMoveMove('${m.id}',1)">↓</button><button type="button" class="x rm" onclick="WM.draftDelMove('${m.id}')" aria-label="Remove">✕</button></span></div>`,
                )
                .join("")}</div>`
            : "";
          return `<div class="mv-draft-box">
            <div class="mv-section-head">
              <b>Routine sub-heads &amp; sub-tasks</b>
              <button type="button" class="g-btn sm" onclick="WM.draftToggleHead()">${addingHeadFor === "draft" ? "Cancel" : "＋ Sub-head"}</button>
            </div>
            ${
              addingHeadFor === "draft"
                ? `<div class="mv-head-add">
                    <input id="wm-draft-head-in" placeholder="Sub-head (e.g. Warm up, Main set)" onkeydown="if(event.key==='Enter'){event.preventDefault();WM.draftAddHead();}">
                    <button type="button" class="g-btn sm pri" onclick="WM.draftAddHead()">Add</button>
                  </div>`
                : ""
            }
            ${headGroups}
            ${looseHtml}
            ${
              !wmDraftHeads.length
                ? `<div class="mv-add-grid" style="margin-top:4px">
                    <input id="wm-dm-name-__none" placeholder="Sub-task (e.g. Plank)" onkeydown="if(event.key==='Enter'){event.preventDefault();WM.draftAddMove('');}">
                    <input id="wm-dm-sets-__none" placeholder="3×45 secs / 2×10 times" onkeydown="if(event.key==='Enter'){event.preventDefault();WM.draftAddMove('');}">
                    <button type="button" class="g-btn sm pri" onclick="WM.draftAddMove('')">＋</button>
                  </div>`
                : ""
            }
          </div>`;
        })();

    return `
      <div class="q-form">
        <div class="q-form-title">${isEdit ? "✎ Edit Quest" : "♠ New Quest"}</div>
        <div class="q-form-row">
          <input id="${pfx}-title" value="${esc(title)}" placeholder="Quest title (e.g. Full Body Workout)" maxlength="80"
                 onkeydown="event.key=='Enter'&&WM.${isEdit ? `saveEdit('${q.id}')` : "addQuest()"}">
        </div>
        <div class="q-form-row">
          <label>Frequency
            <select id="${pfx}-freq">${opts(["Daily", "3x/week", "4x/week", "5x/week", "Weekly"], freq)}</select>
          </label>
          <label>Difficulty
            <select id="${pfx}-diff">${opts(["Easy", "Medium", "Hard"], diff)}</select>
          </label>
          <div class="mm-attr-field">
            <span style="display:block;font-size:11px;font-weight:700;color:var(--g-soft)">Attributes (tap to select one or more)</span>
            <div class="mm-attr-pick" id="${pfx}-attrs" role="group" aria-label="Attributes">
              ${Object.keys(ATTR_STYLE)
                .map((a) => {
                  const stA = ATTR_STYLE[a];
                  const on = attrs.includes(a);
                  return `<label class="mm-attr-opt${on ? " on" : ""}" style="--ac:${stA.color}"><input type="checkbox" value="${a}" ${on ? "checked" : ""} onchange="this.closest('.mm-attr-opt').classList.toggle('on',this.checked)"><span>${stA.suit} ${a} <small>${stA.name}</small></span></label>`;
                })
                .join("")}
            </div>
          </div>
        </div>
        <div class="q-form-row">
          <label>Target
            <input id="${pfx}-target" type="number" min="1" max="9999" value="${target}">
          </label>
          <label>Unit
            <input id="${pfx}-unit" value="${esc(unit)}" placeholder="sets / km / min">
          </label>
          <label>Duration
            <input id="${pfx}-dur" value="${esc(dur)}" placeholder="25 min">
          </label>
          <label>XP
            <input id="${pfx}-xp" type="number" min="10" max="5000" step="10" value="${xpVal}">
          </label>
        </div>
        ${isEdit ? "" : draftSection}
        <div class="q-form-acts">
          <button type="button" class="g-btn sm" onclick="WM.${isEdit ? "cancelEdit()" : "toggleAdd()"}">Cancel</button>
          <button type="button" class="g-btn sm pri" onclick="WM.${isEdit ? `saveEdit('${q.id}')` : "addQuest()"}">${isEdit ? "Save changes" : "Add quest"}</button>
        </div>
      </div>`;
  };

  let wmStatScope = "w";
  let wmStatOff = 0;
  const vMoveMeStats = () => {
    const qs = S.gym?.quests || [];
    const span = tvSumSpan(wmStatScope, wmStatOff);
    const daySet = new Set(span.days);
    let periodDone = 0;
    let periodXP = 0;
    const activeDaySet = new Set();
    qs.forEach((q) => {
      Object.keys(q.doneDates || {}).forEach((dk) => {
        if (q.doneDates[dk] && daySet.has(dk)) {
          periodDone++;
          periodXP += +q.xp || 0;
          activeDaySet.add(dk);
        }
      });
    });
    const bestStreak = Math.max(0, ...qs.map((q) => streakOf(q)));
    const trendPts = span.buckets.map((b) => ({
      lbl: b.lbl,
      v: b.dates.reduce(
        (sum, dk) => sum + qs.filter((q) => q.doneDates?.[dk]).length,
        0,
      ),
    }));
    const questBars = qs
      .map((q) => {
        const cnt = Object.keys(q.doneDates || {}).filter(
          (dk) => q.doneDates[dk] && daySet.has(dk),
        ).length;
        const col = attrStyle(questAttrs(q)[0]).color;
        return { label: q.title, v: cnt, text: `${cnt}×`, color: col };
      })
      .filter((x) => x.v > 0)
      .sort((a, b) => b.v - a.v)
      .slice(0, 6);
    if (!questBars.length && qs.length) {
      qs.slice(0, 5).forEach((q) => {
        questBars.push({
          label: q.title,
          v: 0,
          text: "0×",
          color: attrStyle(questAttrs(q)[0]).color,
        });
      });
    }
    return `<div class="wm-stats-wrap">
      <div class="wm-st-bar">
        <div class="hb-seg-mini">
          <button type="button" class="${wmStatScope === "w" ? "on" : ""}" onclick="WM.statScope('w')">Weekly</button>
          <button type="button" class="${wmStatScope === "m" ? "on" : ""}" onclick="WM.statScope('m')">Monthly</button>
          <button type="button" class="${wmStatScope === "y" ? "on" : ""}" onclick="WM.statScope('y')">Yearly</button>
        </div>
        <div class="hb-nav">
          <button type="button" class="hb-nav-btn" onclick="WM.statNav(-1)" aria-label="Previous period">◀</button>
          <b>${esc(span.title)}</b>
          <button type="button" class="hb-nav-btn" onclick="WM.statNav(1)" ${wmStatOff >= 0 ? "disabled" : ""} aria-label="Next period">▶</button>
        </div>
      </div>
      <div class="wm-kpi-row">
        <div class="wm-kpi"><b>${periodDone}</b><span>Quests done</span></div>
        <div class="wm-kpi"><b>+${periodXP}</b><span>Quest XP</span></div>
        <div class="wm-kpi"><b>${activeDaySet.size}d</b><span>Active days</span></div>
        <div class="wm-kpi"><b>🔥 ${bestStreak}d</b><span>Best streak</span></div>
      </div>
      <div class="wm-chart-2col">
        <div class="card gtv-card wm-st-card">
          <div class="gtv-head"><b>📈 Move me Trend</b><small>${periodDone} done</small></div>
          ${tvMiniLineChart(trendPts, "#7c5cd6", " quests")}
        </div>
        <div class="card gtv-card wm-st-card">
          <div class="gtv-head"><b>🏆 Quest Breakdown</b><small>${qs.length} quests</small></div>
          ${tvMiniBarChart(questBars, "Add a Move me quest to track it.")}
        </div>
      </div>
    </div>`;
  };

  const vWalkList = () => {
    const d = td();
    const total = S.gym.challengeDays || 66;
    const dayNum = dayNumOf(d);
    const qs = S.gym.quests;
    const todos = qs.filter((q) => !q.doneDates?.[d] && !q.skippedDates?.[d]);
    const dones = qs.filter((q) => q.doneDates?.[d]);
    const skips = qs.filter((q) => q.skippedDates?.[d] && !q.doneDates?.[d]);
    const list = wmTab === "done" ? dones : wmTab === "skip" ? skips : todos;
    const xpToday = dones.reduce((a, q) => a + (+q.xp || 0), 0);
    const emptyMsg = {
      todo: qs.length && !todos.length
        ? "<b>♥</b>All quests handled for today. Nice work!"
        : "<b>♠</b>No quests yet. Tap ＋ to add your first one.",
      done: "<b>♦</b>Nothing completed yet. Tap the circle on a quest to finish it.",
      skip: "<b>♣</b>No skipped quests today.",
    }[wmTab];

    return `
      <div class="q-top">
        <div class="q-top-row">
          <div class="q-day">DAY ${dayNum} <small>/ ${total}</small></div>
          <small>${dones.length}/${qs.length} done · +${xpToday} XP today</small>
        </div>
        <div class="g-bar lt"><i style="width:${Math.min(100, (dayNum / total) * 100)}%"></i></div>
        ${weekStrip()}
      </div>

      <div class="g-seg" role="tablist">
        <button class="${wmTab === "todo" ? "on" : ""}" onclick="WM.tab('todo')">To-do ${todos.length}</button>
        <button class="${wmTab === "done" ? "on" : ""}" onclick="WM.tab('done')">Done ${dones.length}</button>
        <button class="${wmTab === "skip" ? "on" : ""}" onclick="WM.tab('skip')">Skipped ${skips.length}</button>
        <button onclick="WM.toggleAdd()" aria-label="${wmAdding ? "Close form" : "Add quest"}" style="flex:0 0 40px">${wmAdding ? "✕" : "＋"}</button>
      </div>

      ${wmAdding ? renderQuestForm(null) : ""}

      ${
        list.length
          ? list
              .map((q) => {
                if (editingQuestId === q.id) return renderQuestForm(q);
                const isDone = !!q.doneDates?.[d];
                const curVal = questCur(q, d);
                const pct = Math.min(100, Math.round((curVal / Math.max(1, q.target)) * 100));
                const qAttrs = questAttrs(q);
                const st = attrStyle(qAttrs[0]);
                const wk = weekInfo(q, d);
                const moves = q.session?.moves || [];
                const movesDone = moves.filter((m) => moveDone(q, m.id, d)).length;
                const sliderStep = q.target <= 10 ? 0.5 : 1;
                return `
                <div class="q-card ${isDone ? "done" : ""} ${q.skippedDates?.[d] ? "skipped" : ""}" data-suit="${st.suit}" style="--qc:${st.color}" tabindex="0" role="button"
                     onclick="WM.open('${q.id}')" onkeydown="event.key=='Enter'&&WM.open('${q.id}')">
                  <button class="q-chk" onclick="event.stopPropagation();WM.toggle('${q.id}')"
                          aria-label="${isDone ? "Undo" : "Complete"} ${esc(q.title)}">✓</button>
                  <div class="q-main">
                    <div class="q-title"><span class="q-suit" aria-hidden="true">${qAttrs.map((a) => attrStyle(a).suit).join("")}</span><span class="t">${esc(q.title)}</span><span class="q-fire">🔥${streakOf(q, d)}</span>${wk.daily ? "" : `<span class="q-wk ${wk.hit ? "hit" : ""}">${wk.n}/${wk.need} wk</span>`}</div>
                    <div class="q-meta"><span>↻ ${esc(q.freq)}</span><span>${esc(q.diff)}</span><span>${esc(qAttrs.join(" · "))}</span><span>+${q.xp} XP</span>${moves.length ? `<span>📋 ${movesDone}/${moves.length} sub</span>` : ""}</div>
                    ${
                      q.target > 1
                        ? `<div class="mm-slider-row" onclick="event.stopPropagation()">
                            <input class="mm-slider" type="range" min="0" max="${q.target}" step="${sliderStep}" value="${curVal}"
                                   aria-label="${esc(q.title)} progress slider"
                                   oninput="WM.previewProgress('${q.id}', this.value, ${q.target}, '${esc(q.unit)}')"
                                   onchange="WM.setProgress('${q.id}', this.value)">
                            <span id="mm-val-${q.id}" class="mm-slider-val">${curVal}/${q.target} ${esc(q.unit)}</span>
                          </div>`
                        : ""
                    }
                    <div class="g-bar" style="margin-top:4px"><i id="mm-bar-${q.id}" style="width:${pct}%"></i></div>
                    ${renderWmTimerCard(q.id, true)}
                  </div>
                  <div class="q-acts" onclick="event.stopPropagation()">
                    <button class="q-ico" title="Edit quest" aria-label="Edit ${esc(q.title)}" onclick="WM.startEdit('${q.id}')">✎</button>
                    <button class="q-ico del" title="Delete quest" aria-label="Delete ${esc(q.title)}" onclick="WM.delQuest('${q.id}')">🗑</button>
                  </div>
                  <span class="q-go" aria-hidden="true">›</span>
                </div>`;
              })
              .join("")
          : `<div class="g-empty">${emptyMsg}</div>`
      }
      <details class="g-more wl-fold-drawer" style="margin-top:10px">
        <summary>📊 Move me Quest Stats</summary>
        ${vMoveMeStats()}
      </details>
    `;
  };

  const vWalkDetail = (q) => {
    const d = td();
    const isDone = !!q.doneDates?.[d];
    const sess = q.session || { name: q.title, duration: "30 min", moves: [] };
    const moves = sess.moves || [];
    const mDone = moves.filter((m) => moveDone(q, m.id, d)).length;
    const curVal = questCur(q, d);
    const pct = Math.min(100, Math.round((curVal / Math.max(1, q.target)) * 100));
    const allTicked = moves.length > 0 && mDone === moves.length;
    const qAttrs = questAttrs(q);
    const st = attrStyle(qAttrs[0]);
    const wk = weekInfo(q, d);
    const sliderStep = q.target <= 10 ? 0.5 : 1;

    return `
      <div class="ws-top">
        <button class="g-btn" onclick="WM.open(null)">← Quests</button>
        <div class="ws-top-r">
          <button class="g-btn" onclick="WM.startEdit('${q.id}')">✎ Edit</button>
          <button class="g-btn" onclick="WM.skip('${q.id}')">${q.skippedDates?.[d] ? "Unskip" : "Skip today"}</button>
        </div>
      </div>

      ${editingQuestId === q.id ? renderQuestForm(q) : ""}

      <div class="ws-banner">
        <h3>${qAttrs.map((a) => attrStyle(a).suit).join("")} ${esc(sess.name || q.title)}</h3>
        <div class="ws-pills">
          <span>⏱ ${esc(sess.duration)}</span>
          <span>🎯 ${curVal}/${q.target} ${esc(q.unit)}</span>
          <span>🔥 ${streakOf(q, d)}d</span>
          ${wk.daily ? "" : `<span>🗓 ${wk.n}/${wk.need} this week</span>`}
          <span>${esc(qAttrs.join(" · "))} · +${q.xp} XP</span>
        </div>
        ${
          q.target > 1
            ? `<div class="mm-slider-row" style="margin:6px 0">
                <input class="mm-slider" type="range" min="0" max="${q.target}" step="${sliderStep}" value="${curVal}"
                       aria-label="${esc(q.title)} progress slider"
                       oninput="WM.previewProgress('${q.id}', this.value, ${q.target}, '${esc(q.unit)}')"
                       onchange="WM.setProgress('${q.id}', this.value)">
                <span id="mm-val-${q.id}" class="mm-slider-val" style="color:#fff8ff">${curVal}/${q.target} ${esc(q.unit)}</span>
              </div>`
            : ""
        }
        <div class="g-bar lt"><i id="mm-bar-${q.id}" style="width:${pct}%"></i></div>
        <small style="opacity:.85">${isDone ? "Completed today ✔" : `${mDone}/${moves.length} sub-tasks done`}</small>
      </div>

      <button class="g-btn block ${isDone ? "" : allTicked ? "gold" : "pri"}" onclick="WM.toggle('${q.id}')">
        ${isDone ? "✔ Completed today · tap to undo" : allTicked ? "🎉 All sub-tasks done · Complete quest" : "▶ Complete quest (+XP)"}
      </button>

      ${renderWmTimerCard(q.id, false)}

      <div class="mv-section-head">
        <div class="g-h" style="margin:0">Sub-heads &amp; sub-tasks</div>
        <button type="button" class="g-btn sm" onclick="WM.toggleAddHead('${q.id}')">${addingHeadFor === q.id ? "Cancel" : "＋ Sub-head"}</button>
      </div>
      ${
        addingHeadFor === q.id
          ? `<div class="mv-head-add">
              <input id="wm-new-head" placeholder="Sub-head name (e.g. Warm up, Main set, Cool down)" onkeydown="if(event.key==='Enter')WM.addHead('${q.id}')">
              <button type="button" class="g-btn sm pri" onclick="WM.addHead('${q.id}')">Add</button>
            </div>`
          : ""
      }
      <div class="mv-list" style="margin-top:6px">
        ${(() => {
          const heads = sess.heads || [];
          const headIds = new Set(heads.map((h) => h.id));
          const renderMoveRow = (m, idxInGroup, groupLen) => {
            const isDoneM = moveDone(q, m.id, d);
            if (editingMoveId === m.id) {
              const headOpts =
                `<option value="">General (no sub-head)</option>` +
                heads
                  .map(
                    (h) =>
                      `<option value="${esc(h.id)}" ${m.headId === h.id ? "selected" : ""}>${esc(h.name)}</option>`,
                  )
                  .join("");
              return `<div class="mv-edit-row">
                <div class="mv-add-grid">
                  <input id="wm-em-name" value="${esc(m.name)}" placeholder="Sub-task name" onkeydown="if(event.key==='Enter')WM.saveMove('${q.id}','${m.id}')">
                  <input id="wm-em-sets" value="${esc(m.sets || "")}" placeholder="2×10 times / 3×45 secs" onkeydown="if(event.key==='Enter')WM.saveMove('${q.id}','${m.id}')">
                </div>
                <div class="mv-edit-foot">
                  ${heads.length ? `<select id="wm-em-head" aria-label="Sub-head">${headOpts}</select>` : `<span></span>`}
                  <div class="mv-edit-btns">
                    <button type="button" class="g-btn sm" onclick="WM.cancelMoveEdit()">Cancel</button>
                    <button type="button" class="g-btn sm pri" onclick="WM.saveMove('${q.id}','${m.id}')">Save</button>
                  </div>
                </div>
              </div>`;
            }
            const timed = parseTimedMove(m.sets);
            const isActiveTm = wmTimer && wmTimer.qid === q.id && wmTimer.mid === m.id;
            return `<div class="mv ${isDoneM ? "done" : ""}${isActiveTm ? " is-tm-active" : ""}" tabindex="0" role="checkbox" aria-checked="${isDoneM}"
              onclick="WM.moveTick('${q.id}','${m.id}')" onkeydown="(event.key==' '||event.key=='Enter')&&(event.preventDefault(),WM.moveTick('${q.id}','${m.id}'))">
              <span class="bx">✓</span>
              <span class="nm">${esc(m.name)}</span>
              <span class="st">${esc(m.sets || "—")}</span>
              ${timed && !isDoneM ? `<button type="button" class="x wm-tm-trig" title="Start timer" aria-label="Open timer for ${esc(m.name)}" onclick="event.stopPropagation();WM.timerOpen('${q.id}','${m.id}')">⏱</button>` : ""}
              <button type="button" class="x mv-ord" ${idxInGroup > 0 ? "" : "disabled"} title="Move up" aria-label="Move ${esc(m.name)} up" onclick="event.stopPropagation();WM.moveMove('${q.id}','${m.id}',-1)">↑</button>
              <button type="button" class="x mv-ord" ${idxInGroup < groupLen - 1 ? "" : "disabled"} title="Move down" aria-label="Move ${esc(m.name)} down" onclick="event.stopPropagation();WM.moveMove('${q.id}','${m.id}',1)">↓</button>
              <button type="button" class="x" title="Edit" aria-label="Edit ${esc(m.name)}" onclick="event.stopPropagation();WM.editMove('${q.id}','${m.id}')">✎</button>
              <button type="button" class="x rm" title="Remove" aria-label="Remove ${esc(m.name)}" onclick="event.stopPropagation();WM.delMove('${q.id}','${m.id}')">✕</button>
            </div>`;
          };
          const headGroupsHtml = heads
            .map((h, hi) => {
              const items = moves.filter((m) => m.headId === h.id);
              const doneCnt = items.filter((m) => moveDone(q, m.id, d)).length;
              const isRenaming = editingHeadId === h.id;
              const isEditingNote = editingHeadNoteId === h.id;
              const noteText = (h.note || "").trim();
              return `<div class="mv-head-group">
                <div class="mv-head-bar">
                  ${
                    isRenaming
                      ? `<input id="wm-eh-in" class="mv-head-edit-in" value="${esc(h.name)}" onkeydown="if(event.key==='Enter')WM.saveHead('${q.id}','${h.id}')">
                         <button type="button" class="g-btn sm pri" onclick="WM.saveHead('${q.id}','${h.id}')">Save</button>
                         <button type="button" class="g-btn sm" onclick="WM.startEditHead(null)">✕</button>`
                      : `<b>${esc(h.name)}</b>
                         <small>${doneCnt}/${items.length}</small>
                         <button type="button" class="x mv-ord" ${hi ? "" : "disabled"} title="Move sub-head up" onclick="WM.moveHead('${q.id}','${h.id}',-1)">↑</button>
                         <button type="button" class="x mv-ord" ${hi < heads.length - 1 ? "" : "disabled"} title="Move sub-head down" onclick="WM.moveHead('${q.id}','${h.id}',1)">↓</button>
                         <button type="button" class="x" title="Rename sub-head" onclick="WM.startEditHead('${h.id}')">✎</button>
                         <button type="button" class="x rm" title="Delete sub-head" onclick="WM.delHead('${q.id}','${h.id}')">✕</button>`
                  }
                </div>
                ${
                  isEditingNote
                    ? `<div class="mv-head-note-ed">
                        <textarea id="wm-hn-in-${h.id}" rows="2" placeholder="Add a note for ${esc(h.name)}… (form cues, tempo, reminders)" onkeydown="if((event.metaKey||event.ctrlKey)&&event.key==='Enter'){event.preventDefault();WM.saveHeadNote('${q.id}','${h.id}');}">${esc(h.note || "")}</textarea>
                        <div class="mv-head-note-acts">
                          ${noteText ? `<button type="button" class="g-btn sm danger" onclick="WM.clearHeadNote('${q.id}','${h.id}')">Clear</button>` : ""}
                          <button type="button" class="g-btn sm" onclick="WM.toggleHeadNote(null)">Cancel</button>
                          <button type="button" class="g-btn sm pri" onclick="WM.saveHeadNote('${q.id}','${h.id}')">Save note</button>
                        </div>
                      </div>`
                    : noteText
                      ? `<button type="button" class="mv-head-note" title="Tap to edit note" onclick="WM.toggleHeadNote('${h.id}')"><span class="mv-head-note-ico" aria-hidden="true">📝</span><span class="mv-head-note-txt">${esc(noteText)}</span></button>`
                      : `<button type="button" class="mv-head-note-add" onclick="WM.toggleHeadNote('${h.id}')">＋ Add note</button>`
                }
                ${items.length ? renderMoveColsHead() : ""}
                ${items.map((m, mi) => renderMoveRow(m, mi, items.length)).join("") || `<small class="mv-empty-hint">Add a sub-task below for ${esc(h.name)}.</small>`}
                <div class="mv-add-grid">
                  <input id="wm-mv-name-${h.id}" placeholder="Add sub-task (e.g. Push up)" onkeydown="if(event.key==='Enter')WM.addMoveInHead('${q.id}','${h.id}')">
                  <input id="wm-mv-sets-${h.id}" placeholder="Reps / time (e.g. 2×10 times)" onkeydown="if(event.key==='Enter')WM.addMoveInHead('${q.id}','${h.id}')">
                  <button type="button" class="g-btn sm pri" aria-label="Add sub-task to ${esc(h.name)}" onclick="WM.addMoveInHead('${q.id}','${h.id}')">＋</button>
                </div>
              </div>`;
            })
            .join("");
          const loose = moves.filter((m) => !m.headId || !headIds.has(m.headId));
          const genNote = (sess.generalNote || "").trim();
          const genEditing = editingHeadNoteId === "__general";
          const looseHtml = loose.length
            ? `<div class="${heads.length ? "mv-head-group" : ""}">
                ${heads.length ? `<div class="mv-head-bar"><b>General</b><small>${loose.filter((m) => moveDone(q, m.id, d)).length}/${loose.length}</small></div>` : ""}
                ${
                  heads.length && genEditing
                    ? `<div class="mv-head-note-ed">
                        <textarea id="wm-hn-in-__general" rows="2" placeholder="Add a note for General…" onkeydown="if((event.metaKey||event.ctrlKey)&&event.key==='Enter'){event.preventDefault();WM.saveHeadNote('${q.id}','__general');}">${esc(sess.generalNote || "")}</textarea>
                        <div class="mv-head-note-acts">
                          ${genNote ? `<button type="button" class="g-btn sm danger" onclick="WM.clearHeadNote('${q.id}','__general')">Clear</button>` : ""}
                          <button type="button" class="g-btn sm" onclick="WM.toggleHeadNote(null)">Cancel</button>
                          <button type="button" class="g-btn sm pri" onclick="WM.saveHeadNote('${q.id}','__general')">Save note</button>
                        </div>
                      </div>`
                    : heads.length && genNote
                      ? `<button type="button" class="mv-head-note" title="Tap to edit note" onclick="WM.toggleHeadNote('__general')"><span class="mv-head-note-ico" aria-hidden="true">📝</span><span class="mv-head-note-txt">${esc(genNote)}</span></button>`
                      : heads.length
                        ? `<button type="button" class="mv-head-note-add" onclick="WM.toggleHeadNote('__general')">＋ Add note</button>`
                        : ""
                }
                ${renderMoveColsHead()}
                ${loose.map((m, mi) => renderMoveRow(m, mi, loose.length)).join("")}
              </div>`
            : !heads.length
              ? `<div class="g-empty"><b>♣</b>No exercises yet. Tap <b>＋ Sub-head</b> or add a sub-task below.</div>`
              : "";
          return headGroupsHtml + looseHtml;
        })()}
      </div>

      <div class="mv-quick-add">
        ${renderMoveColsHead()}
        <div class="mv-add-grid">
          <input id="wm-new-move-name" placeholder="Sub-task (e.g. Plank)" onkeydown="if(event.key==='Enter')WM.addMove('${q.id}')">
          <input id="wm-new-move-sets" placeholder="3×45 secs / 2×10 times" onkeydown="if(event.key==='Enter')WM.addMove('${q.id}')">
          <button type="button" class="g-btn pri" aria-label="Add exercise" onclick="WM.addMove('${q.id}')">＋</button>
        </div>
        ${
          (sess.heads || []).length
            ? `<select id="wm-new-move-head" class="mv-head-pick" aria-label="Assign to sub-head"><option value="">→ Add to General</option>${(sess.heads || []).map((h) => `<option value="${esc(h.id)}">→ ${esc(h.name)}</option>`).join("")}</select>`
            : ""
        }
      </div>

      <details class="g-more">
        <summary>📜 Recent sessions &amp; delete</summary>
        <div class="g-chips"><button class="g-btn danger" onclick="WM.delQuest('${q.id}')">🗑 Delete quest</button></div>
        ${(S.gym.recentLogs || [])
          .filter((r) => r.qid === q.id)
          .slice(0, 3)
          .map(
            (r) => `
          <div class="g-log">
            <div><b>${esc(r.title)}</b><br><span class="g-sub">${esc(r.meta)}</span></div>
            <b style="color:#3a2f7a">${esc(r.vol)}</b>
          </div>`,
          )
          .join("")}
      </details>
    `;
  };

  const vWalk = () => {
    const q = activeQuestId ? S.gym.quests.find((x) => x.id === activeQuestId) : null;
    if (activeQuestId && !q) activeQuestId = null;
    return q ? vWalkDetail(q) : vWalkList();
  };

  const findQ = (qid) => S.gym.quests.find((x) => x.id === qid);
  const focusEl = (elId) => setTimeout(() => document.getElementById(elId)?.focus(), 30);

  const readQuestForm = (pfx) => {
    const val = (k) => document.getElementById(`${pfx}-${k}`)?.value;
    const picked = [...document.querySelectorAll(`#${pfx}-attrs input:checked`)]
      .map((el) => el.value)
      .filter((a) => ATTR_STYLE[a]);
    const attrs = picked.length ? [...new Set(picked)] : ["STR"];
    return {
      title: (val("title") || "").trim(),
      freq: val("freq") || "Daily",
      diff: val("diff") || "Medium",
      attrs,
      attr: attrs[0],
      target: Math.max(1, parseInt(val("target"), 10) || 1),
      unit: (val("unit") || "").trim() || "session",
      duration: (val("dur") || "").trim() || "25 min",
      xp: Math.max(10, parseInt(val("xp"), 10) || 100),
    };
  };
  const flagBad = (pfx) => {
    const el = document.getElementById(`${pfx}-title`);
    if (el) { el.classList.add("bad"); el.focus(); }
  };

  window.WM = {
    tab: (t) => { wmTab = t; editingQuestId = null; R(); },
    open: (qid) => {
      activeQuestId = qid;
      editingQuestId = null;
      editingHeadId = null;
      editingHeadNoteId = null;
      editingMoveId = null;
      if (qid) wmTimerDismissed.delete(qid);
      R();
    },
    toggleAdd: () => {
      wmAdding = !wmAdding;
      if (wmAdding) {
        editingQuestId = null;
        editingHeadNoteId = null;
        wmDraftHeads = [];
        wmDraftMoves = [];
        wmDraftGeneralNote = "";
        addingHeadFor = null;
      }
      R();
      if (wmAdding) focusEl("wm-nw-title");
    },
    startEdit: (qid) => {
      editingQuestId = editingQuestId === qid ? null : qid;
      wmAdding = false;
      R();
      if (editingQuestId) focusEl("wm-ed-title");
    },
    cancelEdit: () => {
      editingQuestId = null;
      R();
    },
    saveEdit: (qid) => {
      const q = findQ(qid);
      if (!q) return;
      const vals = readQuestForm("wm-ed");
      if (!vals.title) return flagBad("wm-ed");
      const oldTitle = q.title;
      Object.assign(q, {
        title: vals.title, freq: vals.freq, diff: vals.diff, attrs: vals.attrs, attr: vals.attr,
        target: vals.target, unit: vals.unit, xp: vals.xp,
      });
      q.session = q.session || { name: vals.title, duration: vals.duration, heads: [], moves: [] };
      q.session.heads = q.session.heads || [];
      if (!q.session.name || q.session.name === oldTitle) q.session.name = vals.title;
      q.session.duration = vals.duration;
      editingQuestId = null;
      syncAll();
    },
    delQuest: (qid) => {
      const q = findQ(qid);
      if (!q) return;
      if (!confirm(`Delete quest "${q.title}"? Its history will be removed too.`)) return;
      S.gym.quests = S.gym.quests.filter((x) => x.id !== qid);
      S.gym.recentLogs = (S.gym.recentLogs || []).filter((r) => r.qid !== qid);
      if (activeQuestId === qid) activeQuestId = null;
      if (editingQuestId === qid) editingQuestId = null;
      syncAll();
    },
    toggle: (qid) => {
      const q = findQ(qid);
      if (!q) return;
      const d = td();
      applyQuestDone(q, d, !q.doneDates?.[d]);
      syncAll();
    },
    skip: (qid) => {
      const q = findQ(qid);
      if (!q) return;
      const d = td();
      q.skippedDates = q.skippedDates || {};
      if (q.skippedDates[d]) delete q.skippedDates[d];
      else {
        q.skippedDates[d] = true;
        if (q.doneDates?.[d]) applyQuestDone(q, d, false);
      }
      activeQuestId = null;
      syncAll();
    },
    moveTick: (qid, mid) => {
      const q = findQ(qid);
      const move = q?.session?.moves?.find((x) => x.id === mid);
      if (!move) return;
      const d = td();
      q.moveLog = q.moveLog || {};
      const list = q.moveLog[d] || (q.moveLog[d] = []);
      const i = list.indexOf(mid);
      const markingDone = i < 0;
      if (markingDone) {
        list.push(mid);
        // Stop timer if the user manually ticked the active timer move
        if (wmTimer && wmTimer.qid === qid && wmTimer.mid === mid) {
          stopWmTimerIv();
          wmTimer = null;
        }
        // Automatically show timer (waiting for Start) if the next unchecked task is timed
        const nextTimed = findNextTimedMoveAfter(q, mid, d);
        if (nextTimed) {
          wmTimerDismissed.delete(qid);
          prepareWmTimer(q, nextTimed, `Up next after ${move.name} — press Start`);
        }
      } else {
        // Unticking cleanly handles both manual and auto-ticked moves
        list.splice(i, 1);
        if (wmTimer && wmTimer.qid === qid && wmTimer.mid === mid) {
          stopWmTimerIv();
          if (parseTimedMove(move.sets)) {
            prepareWmTimer(q, move, "Unchecked — ready to run again");
          } else {
            wmTimer = null;
          }
        }
      }
      if (!list.length) delete q.moveLog[d];
      syncQuestDoneFromMoves(q, d);
      syncAll();
    },
    timerOpen: (qid, mid) => {
      const q = findQ(qid);
      const move = q?.session?.moves?.find((x) => x.id === mid);
      if (!q || !move) return;
      wmTimerDismissed.delete(qid);
      if (!prepareWmTimer(q, move, "Ready — press Start")) return;
      R();
    },
    timerQuickStart: (qid, mid) => {
      const q = findQ(qid);
      const move = q?.session?.moves?.find((x) => x.id === mid);
      if (!q || !move) return;
      wmTimerDismissed.delete(qid);
      if (!prepareWmTimer(q, move, "Running…")) return;
      wmTimer.running = true;
      wmTimer.endAt = Date.now() + wmTimer.remSecs * 1000;
      startWmTimerIv();
      R();
    },
    timerStart: () => {
      if (!wmTimer || wmTimer.finished) return;
      wmTimer.running = true;
      wmTimer.endAt = Date.now() + wmTimer.remSecs * 1000;
      wmTimer.msg = "Running…";
      startWmTimerIv();
      R();
    },
    timerPause: () => {
      if (!wmTimer || !wmTimer.running) return;
      wmTimer.remSecs = Math.max(0, (wmTimer.endAt - Date.now()) / 1000);
      wmTimer.running = false;
      stopWmTimerIv();
      wmTimer.msg = "Paused — press Resume";
      R();
    },
    timerReset: () => {
      if (!wmTimer) return;
      stopWmTimerIv();
      wmTimer.running = false;
      wmTimer.finished = false;
      wmTimer.curSet = 1;
      wmTimer.remSecs = wmTimer.durSecs;
      wmTimer.msg = "Ready — press Start";
      R();
    },
    timerNextSet: () => {
      if (!wmTimer || wmTimer.curSet >= wmTimer.totalSets) return;
      stopWmTimerIv();
      wmTimer.running = false;
      wmTimer.curSet += 1;
      wmTimer.remSecs = wmTimer.durSecs;
      wmTimer.msg = `Set ${wmTimer.curSet} ready — press Start`;
      R();
    },
    timerClose: (qid) => {
      const targetQid = qid || wmTimer?.qid;
      if (targetQid) wmTimerDismissed.add(targetQid);
      if (!qid || wmTimer?.qid === qid) {
        stopWmTimerIv();
        wmTimer = null;
      }
      R();
    },
    previewProgress: (qid, val, target, unit) => {
      const n = +val || 0;
      const vEl = document.getElementById(`mm-val-${qid}`);
      if (vEl) vEl.textContent = `${n}/${target} ${unit}`;
      const bEl = document.getElementById(`mm-bar-${qid}`);
      if (bEl) bEl.style.width = `${Math.min(100, Math.round((n / Math.max(1, target)) * 100))}%`;
    },
    setProgress: (qid, val) => {
      const q = findQ(qid);
      if (!q) return;
      const d = td(),
        num = Math.max(0, Math.min(q.target || 1, +val || 0));
      q.progressDates = q.progressDates || {};
      q.progressDates[d] = num;
      const wasDone = !!q.doneDates?.[d];
      if (num >= (q.target || 1) && !wasDone) {
        WM.toggle(qid);
        return;
      }
      if (num < (q.target || 1) && wasDone) {
        WM.toggle(qid);
        return;
      }
      syncAll();
    },
    toggleAddHead: (qid) => {
      addingHeadFor = addingHeadFor === qid ? null : qid;
      editingHeadId = null;
      R();
      if (addingHeadFor === qid) focusEl("wm-new-head");
    },
    addHead: (qid) => {
      const q = findQ(qid);
      const val = (document.getElementById("wm-new-head")?.value || "").trim();
      if (!q || !val) return;
      q.session = q.session || { name: q.title, duration: "25 min", heads: [], moves: [] };
      q.session.heads = q.session.heads || [];
      const h = { id: id(), name: val };
      q.session.heads.push(h);
      addingHeadFor = null;
      syncAll();
      focusEl(`wm-mv-name-${h.id}`);
    },
    startEditHead: (hid) => {
      editingHeadId = hid || null;
      if (editingHeadId) editingHeadNoteId = null;
      R();
      if (editingHeadId) focusEl("wm-eh-in");
    },
    saveHead: (qid, hid) => {
      const q = findQ(qid);
      const h = (q?.session?.heads || []).find((x) => x.id === hid);
      const val = (document.getElementById("wm-eh-in")?.value || "").trim();
      if (!h || !val) return;
      h.name = val;
      editingHeadId = null;
      syncAll();
    },
    toggleHeadNote: (hid) => {
      editingHeadNoteId = hid && editingHeadNoteId !== hid ? hid : null;
      if (editingHeadNoteId) editingHeadId = null;
      R();
      if (editingHeadNoteId) focusEl(`wm-hn-in-${editingHeadNoteId}`);
    },
    saveHeadNote: (qid, hid) => {
      const q = findQ(qid);
      if (!q) return;
      q.session = q.session || { name: q.title, duration: "25 min", heads: [], moves: [] };
      const val = (document.getElementById(`wm-hn-in-${hid}`)?.value || "").trim();
      if (hid === "__general") {
        if (val) q.session.generalNote = val;
        else delete q.session.generalNote;
      } else {
        const h = (q.session.heads || []).find((x) => x.id === hid);
        if (!h) return;
        if (val) h.note = val;
        else delete h.note;
      }
      editingHeadNoteId = null;
      syncAll();
    },
    clearHeadNote: (qid, hid) => {
      const q = findQ(qid);
      if (!q?.session) return;
      if (hid === "__general") {
        delete q.session.generalNote;
      } else {
        const h = (q.session.heads || []).find((x) => x.id === hid);
        if (h) delete h.note;
      }
      editingHeadNoteId = null;
      syncAll();
    },
    delHead: (qid, hid) => {
      const q = findQ(qid);
      if (!q?.session?.heads) return;
      const children = (q.session.moves || []).filter((m) => m.headId === hid);
      if (
        children.length &&
        !confirm(
          `Remove sub-head? Its ${children.length} sub-task${children.length === 1 ? "" : "s"} will move to General.`,
        )
      )
        return;
      q.session.heads = q.session.heads.filter((x) => x.id !== hid);
      children.forEach((m) => delete m.headId);
      if (editingHeadId === hid) editingHeadId = null;
      if (editingHeadNoteId === hid) editingHeadNoteId = null;
      syncAll();
    },
    moveHead: (qid, hid, dir) => {
      const q = findQ(qid);
      const heads = q?.session?.heads;
      if (!heads) return;
      const idx = heads.findIndex((h) => h.id === hid);
      const nxt = idx + (dir < 0 ? -1 : 1);
      if (idx < 0 || nxt < 0 || nxt >= heads.length) return;
      [heads[idx], heads[nxt]] = [heads[nxt], heads[idx]];
      syncAll();
    },
    moveMove: (qid, mid, dir) => {
      const q = findQ(qid);
      const moves = q?.session?.moves;
      if (!moves) return;
      const m = moves.find((x) => x.id === mid);
      if (!m) return;
      const headIds = new Set((q.session.heads || []).map((h) => h.id));
      const groupKey = m.headId && headIds.has(m.headId) ? m.headId : "";
      const groupIndices = [];
      moves.forEach((x, idx) => {
        const k = x.headId && headIds.has(x.headId) ? x.headId : "";
        if (k === groupKey) groupIndices.push(idx);
      });
      const pos = groupIndices.indexOf(moves.indexOf(m));
      const targetPos = pos + (dir < 0 ? -1 : 1);
      if (pos < 0 || targetPos < 0 || targetPos >= groupIndices.length) return;
      const a = groupIndices[pos], b = groupIndices[targetPos];
      [moves[a], moves[b]] = [moves[b], moves[a]];
      syncAll();
    },
    delMove: (qid, mid) => {
      const q = findQ(qid);
      if (!q?.session?.moves) return;
      q.session.moves = q.session.moves.filter((x) => x.id !== mid);
      Object.keys(q.moveLog || {}).forEach((k) => {
        q.moveLog[k] = q.moveLog[k].filter((x) => x !== mid);
        if (!q.moveLog[k].length) delete q.moveLog[k];
      });
      if (editingMoveId === mid) editingMoveId = null;
      if (wmTimer && wmTimer.qid === qid && wmTimer.mid === mid) {
        stopWmTimerIv();
        wmTimer = null;
      }
      syncQuestDoneFromMoves(q, td());
      syncAll();
    },
    editMove: (qid, mid) => {
      editingMoveId = editingMoveId === mid ? null : mid;
      R();
      if (editingMoveId) focusEl("wm-em-name");
    },
    cancelMoveEdit: () => {
      editingMoveId = null;
      R();
    },
    saveMove: (qid, mid) => {
      const q = findQ(qid);
      const m = q?.session?.moves?.find((x) => x.id === mid);
      if (!m) return;
      const name = (document.getElementById("wm-em-name")?.value || "").trim();
      if (!name) return;
      const sets = (document.getElementById("wm-em-sets")?.value || "").trim();
      const headSel = document.getElementById("wm-em-head");
      m.name = name;
      m.sets = sets || "3×10";
      if (headSel) {
        if (headSel.value) m.headId = headSel.value;
        else delete m.headId;
      }
      if (wmTimer && wmTimer.qid === qid && wmTimer.mid === mid) {
        stopWmTimerIv();
        if (parseTimedMove(m.sets)) {
          prepareWmTimer(q, m, "Updated — press Start");
        } else {
          wmTimer = null;
        }
      }
      editingMoveId = null;
      syncAll();
    },
    addMoveInHead: (qid, hid) => {
      const q = findQ(qid);
      const name = (document.getElementById(`wm-mv-name-${hid}`)?.value || "").trim();
      const sets = (document.getElementById(`wm-mv-sets-${hid}`)?.value || "").trim();
      if (!q || !name) return;
      q.session = q.session || { name: q.title, duration: "25 min", heads: [], moves: [] };
      q.session.moves.push({
        id: id(),
        headId: hid,
        name,
        sets: sets || "3×10",
      });
      syncAll();
      focusEl(`wm-mv-name-${hid}`);
    },
    addMove: (qid) => {
      const q = findQ(qid);
      const nameEl = document.getElementById("wm-new-move-name");
      const setsEl = document.getElementById("wm-new-move-sets");
      const headEl = document.getElementById("wm-new-move-head");
      const rawName = (nameEl?.value || "").trim();
      const rawSets = (setsEl?.value || "").trim();
      if (!q || !rawName) return;
      let name = rawName;
      let sets = rawSets;
      if (!sets && rawName.includes("·")) {
        const parts = rawName.split("·").map((s) => s.trim());
        name = parts[0] || rawName;
        sets = parts[1] || "";
      }
      q.session = q.session || { name: q.title, duration: "25 min", heads: [], moves: [] };
      const move = { id: id(), name, sets: sets || "3×10" };
      if (headEl?.value) move.headId = headEl.value;
      q.session.moves.push(move);
      syncAll();
      focusEl("wm-new-move-name");
    },
    draftToggleHead: () => {
      addingHeadFor = addingHeadFor === "draft" ? null : "draft";
      R();
      if (addingHeadFor === "draft") focusEl("wm-draft-head-in");
    },
    draftAddHead: () => {
      const val = (document.getElementById("wm-draft-head-in")?.value || "").trim();
      if (!val) return;
      const h = { id: id(), name: val };
      wmDraftHeads.push(h);
      addingHeadFor = null;
      R();
      focusEl(`wm-dm-name-${h.id}`);
    },
    draftDelHead: (hid) => {
      wmDraftHeads = wmDraftHeads.filter((h) => h.id !== hid);
      wmDraftMoves = wmDraftMoves.map((m) =>
        m.headId === hid ? { ...m, headId: "" } : m,
      );
      if (editingHeadNoteId === `draft:${hid}`) editingHeadNoteId = null;
      R();
    },
    draftToggleHeadNote: (hid) => {
      const key = hid ? `draft:${hid}` : null;
      editingHeadNoteId = key && editingHeadNoteId !== key ? key : null;
      R();
      if (editingHeadNoteId) focusEl(`wm-dhn-in-${hid}`);
    },
    draftSaveHeadNote: (hid) => {
      const val = (document.getElementById(`wm-dhn-in-${hid}`)?.value || "").trim();
      if (hid === "__general") {
        wmDraftGeneralNote = val;
      } else {
        const h = wmDraftHeads.find((x) => x.id === hid);
        if (!h) return;
        if (val) h.note = val;
        else delete h.note;
      }
      editingHeadNoteId = null;
      R();
    },
    draftClearHeadNote: (hid) => {
      if (hid === "__general") {
        wmDraftGeneralNote = "";
      } else {
        const h = wmDraftHeads.find((x) => x.id === hid);
        if (h) delete h.note;
      }
      editingHeadNoteId = null;
      R();
    },
    draftAddMove: (hid) => {
      const key = hid || "__none";
      const name = (document.getElementById(`wm-dm-name-${key}`)?.value || "").trim();
      const sets = (document.getElementById(`wm-dm-sets-${key}`)?.value || "").trim();
      if (!name) return;
      wmDraftMoves.push({
        id: id(),
        headId: hid || "",
        name,
        sets: sets || "3×10",
      });
      R();
      focusEl(`wm-dm-name-${key}`);
    },
    draftDelMove: (mid) => {
      wmDraftMoves = wmDraftMoves.filter((m) => m.id !== mid);
      R();
    },
    draftMoveHead: (hid, dir) => {
      const idx = wmDraftHeads.findIndex((h) => h.id === hid);
      const nxt = idx + (dir < 0 ? -1 : 1);
      if (idx < 0 || nxt < 0 || nxt >= wmDraftHeads.length) return;
      [wmDraftHeads[idx], wmDraftHeads[nxt]] = [wmDraftHeads[nxt], wmDraftHeads[idx]];
      R();
    },
    draftMoveMove: (mid, dir) => {
      const m = wmDraftMoves.find((x) => x.id === mid);
      if (!m) return;
      const headIds = new Set(wmDraftHeads.map((h) => h.id));
      const groupKey = m.headId && headIds.has(m.headId) ? m.headId : "";
      const groupIndices = [];
      wmDraftMoves.forEach((x, idx) => {
        const k = x.headId && headIds.has(x.headId) ? x.headId : "";
        if (k === groupKey) groupIndices.push(idx);
      });
      const pos = groupIndices.indexOf(wmDraftMoves.indexOf(m));
      const targetPos = pos + (dir < 0 ? -1 : 1);
      if (pos < 0 || targetPos < 0 || targetPos >= groupIndices.length) return;
      const a = groupIndices[pos], b = groupIndices[targetPos];
      [wmDraftMoves[a], wmDraftMoves[b]] = [wmDraftMoves[b], wmDraftMoves[a]];
      R();
    },
    addQuest: () => {
      const vals = readQuestForm("wm-nw");
      if (!vals.title) return flagBad("wm-nw");
      const hasDraft = wmDraftHeads.length > 0 || wmDraftMoves.length > 0;
      const heads = hasDraft ? wmDraftHeads.map((h) => ({ ...h })) : [];
      const moves = hasDraft
        ? wmDraftMoves.map((m) => {
            const out = { id: m.id, name: m.name, sets: m.sets || "3×10" };
            if (m.headId) out.headId = m.headId;
            return out;
          })
        : [];
      const session = { name: vals.title, duration: vals.duration, heads, moves };
      if (wmDraftGeneralNote.trim()) session.generalNote = wmDraftGeneralNote.trim();
      S.gym.quests.unshift({
        id: id(), title: vals.title, freq: vals.freq, diff: vals.diff,
        target: vals.target, unit: vals.unit, attrs: vals.attrs, attr: vals.attr, xp: vals.xp,
        doneDates: {}, skippedDates: {}, moveLog: {}, progressDates: {},
        session,
      });
      wmDraftHeads = [];
      wmDraftMoves = [];
      wmDraftGeneralNote = "";
      addingHeadFor = null;
      editingHeadNoteId = null;
      wmAdding = false;
      wmTab = "todo";
      syncAll();
    },
    statScope: (s) => {
      wmStatScope = s;
      wmStatOff = 0;
      R();
    },
    statNav: (d) => {
      wmStatOff = Math.min(0, wmStatOff + d);
      R();
    },
  };

  /* ================= 8. WIRE INTO A.open & GUARD ================= */
  const prevOpen = A.open;
  const GYM_VIEWS = {
    gymtv: ["🏋️ Workout Insights", vGymTv],
    walk: ["🏃 Move me · Quests", vWalk],
  };

  A.open = (k) => {
    if (window.arr) return 0;
    if (GYM_VIEWS[k]) {
      syncDailyQuests();
      if (k === "walk") {
        activeQuestId = null;
        wmAdding = false;
        editingQuestId = null;
      }
      return show(...GYM_VIEWS[k]);
    }
    return prevOpen(k);
  };

  const updateGymLabels = () => {
    if (!S.gym) return;
    const st = computeStats();
    const tvLbl = document.getElementById("gtv-lvl");
    if (tvLbl) tvLbl.textContent = `LVL ${st.level} · ${st.clsName}`;
    const wmLbl = document.getElementById("wm-scr");
    if (wmLbl) wmLbl.textContent = `DAY ${st.dayNum} · ${st.todayTasks}/${S.gym.quests.length}`;
  };

  const prevGuard = window.guard;
  window.guard = () => {
    if (prevGuard) prevGuard();
    try {
      seedGym();
      if (syncGymHabits()) save();
      if (pruneGym()) save(false);
      updateGymLabels();
    } catch (e) {
      console.log(e);
    }
  };

  seedGym();
  if (syncGymHabits()) save();
  if (pruneGym()) save(false);
  updateGymLabels();
  gymPane.querySelectorAll(".f").forEach((g) => (g.onkeydown = (e) => e.key === "Enter" && g.onclick()));
})();