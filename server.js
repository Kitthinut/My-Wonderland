const fs = require("fs");
const path = require("path");
const express = require("express");

const app = express();
const port = Number(process.env.PORT) || 3000;
const host = "0.0.0.0";
const rootDir = __dirname;

const blockedFiles = new Set([
  "/server.js",
  "/package.json",
  "/package-lock.json",
  "/firebase-applet-config.json",
]);

app.use((req, res, next) => {
  if (blockedFiles.has(req.path)) {
    return res.status(404).end();
  }
  next();
});

app.get("/firebase-config.js", (_req, res) => {
  const config = {
    apiKey: process.env.FIREBASE_API_KEY || process.env.API_KEY || "",
    authDomain: process.env.FIREBASE_AUTH_DOMAIN || process.env.AUTH_DOMAIN || "",
    projectId: process.env.FIREBASE_PROJECT_ID || process.env.PROJECT_ID || "",
    appId: process.env.FIREBASE_APP_ID || process.env.APP_ID || "",
  };
  res.type("application/javascript; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.send(
    `const firebaseConfig = ${JSON.stringify(config, null, 2)};\nwindow.FIREBASE_CONFIG = firebaseConfig;\n`,
  );
});

function readDriveClientConfig() {
  try {
    const raw = JSON.parse(
      fs.readFileSync(path.join(rootDir, "firebase-applet-config.json"), "utf8"),
    );
    return {
      apiKey: raw.apiKey || "",
      authDomain: raw.authDomain || "",
      projectId: raw.projectId || "",
      appId: raw.appId || "",
      storageBucket: raw.storageBucket || "",
      messagingSenderId: raw.messagingSenderId || "",
      oAuthClientId: raw.oAuthClientId || "",
    };
  } catch {
    return {};
  }
}

app.get("/firebase-drive-config.js", (_req, res) => {
  const config = readDriveClientConfig();
  res.type("application/javascript; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.send(`window.FIREBASE_DRIVE_CONFIG = ${JSON.stringify(config, null, 2)};\n`);
});

app.get("/api/drive-config", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json(readDriveClientConfig());
});

app.use("/api", (_req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (_req.method === "OPTIONS") return res.status(204).end();
  next();
});

let cachedGenAIClient = null;
async function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY || "";
  if (!apiKey) return null;
  if (!cachedGenAIClient) {
    const { GoogleGenAI } = await import("@google/genai");
    cachedGenAIClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
  }
  return cachedGenAIClient;
}

function extractJsonObject(raw) {
  const text = String(raw || "").trim();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {}
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    try {
      return JSON.parse(fenced[1].trim());
    } catch {}
  }
  const first = text.indexOf("{");
  const last = text.lastIndexOf("}");
  if (first >= 0 && last > first) {
    try {
      return JSON.parse(text.slice(first, last + 1));
    } catch {}
  }
  return null;
}

function extractSources(interaction) {
  const seen = new Set();
  const sources = [];
  for (const step of interaction?.steps || []) {
    if (step?.type === "model_output") {
      for (const block of step.content || []) {
        if (block?.type === "text") {
          for (const ann of block.annotations || []) {
            if (ann?.type === "url_citation" && ann.url && !seen.has(ann.url)) {
              seen.add(ann.url);
              sources.push({ url: ann.url, title: ann.title || ann.url });
            }
          }
        }
      }
    }
  }
  return sources.slice(0, 5);
}

app.post("/api/gemini/brief", express.json({ limit: "256kb" }), async (req, res) => {
  try {
    const ai = await getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: "Gemini API key is not configured on this server. Check Settings > Secrets.",
        code: "NO_SERVER_KEY",
      });
    }

    const body = req.body || {};
    const section = ["morning", "evening", "discipline"].includes(body.section)
      ? body.section
      : "morning";
    const ctx = body.context || {};
    const today = String(ctx.today || "");
    const localTime = String(ctx.localTime || "");
    const city = String(ctx.city || "your area");
    const weather = ctx.weather || {};
    const zodiac = String(ctx.zodiac || "");
    const birthday = String(ctx.birthday || "");
    const doneToday = Array.isArray(ctx.doneToday) ? ctx.doneToday : [];
    const remainingToday = Array.isArray(ctx.remainingToday) ? ctx.remainingToday : [];
    const upcomingBills = Array.isArray(ctx.upcomingBills) ? ctx.upcomingBills : [];
    const stats7d = ctx.stats7d || {};

    let systemInstruction =
      "You are a clear, practical, balanced personal planning assistant. Avoid toxic productivity, empty fluff, or financial/trading/stock/crypto content.";
    let promptInput = "";
    let interactionOpts = null;

    if (section === "morning") {
      systemInstruction +=
        " Return concise, grounded JSON with balanced practical advice and concrete actions.";
      promptInput = JSON.stringify({
        task: "Create a 00:00-12:00 Morning Brief for the user.",
        today,
        localTime,
        city,
        weather,
        birthday: birthday || null,
        zodiacSign: zodiac || null,
        remainingToday: remainingToday.slice(0, 12),
        upcomingBills: upcomingBills.slice(0, 5),
        sleepHoursToday: ctx.sleepToday ?? null,
        wakeTimeToday: ctx.wakeTimeToday ?? null,
        rules: [
          "Summarize today's overall outlook in 2-3 practical sentences using temperature, rain chance, PM2.5, and sleep/schedule context.",
          "Give crisp umbrella / rain-gear guidance and PM2.5 / outdoor air guidance.",
          zodiac
            ? `Write a concise, practical daily horoscope for ${zodiac} focused on focus, mindset, pacing, and relationships (never financial speculation or trading). Also provide specific daily Pros (horoscopePros: what brings good fortune or flows well today, e.g. "working will receive good fortune") and Cons (horoscopeCons: what to avoid or watch out for today, e.g. "shouldn't be doing heavy physical activities, beware of laziness").`
            : "Since birthday is not set yet, note briefly that setting a birthday unlocks the daily horoscope, and return empty strings for horoscopePros and horoscopeCons.",
          "Provide 3 clear priority steps for 00:00-12:00.",
        ],
      });
      interactionOpts = {
        model: "gemini-4-hydrogen",
        input: promptInput,
        system_instruction: systemInstruction,
        store: false,
        generation_config: { thinking_level: "low" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              overview: { type: "string" },
              weatherAdvice: { type: "string" },
              umbrellaAdvice: { type: "string" },
              pm25Advice: { type: "string" },
              horoscope: { type: "string" },
              horoscopePros: { type: "string" },
              horoscopeCons: { type: "string" },
              morningSteps: { type: "array", items: { type: "string" } },
            },
            required: [
              "overview",
              "weatherAdvice",
              "umbrellaAdvice",
              "pm25Advice",
              "horoscope",
              "horoscopePros",
              "horoscopeCons",
              "morningSteps",
            ],
          },
        },
      };
    } else if (section === "evening") {
      systemInstruction +=
        " You MUST respond ONLY with a valid JSON object matching keys: doneSummary (string), leftSummary (string), orderedPlan (array of 3-6 short numbered step strings), warningsAndFocus (array of 2-4 practical strings about weather/PM2.5 changes, bills/sleep timing, or calm general public/weather/health/city awareness for today — strictly NO stocks, crypto, forex, finance, or market trading news).";
      promptInput = `Date: ${today}, Local time: ${localTime}, City: ${city}.
Weather: ${JSON.stringify(weather)}.
Done today so far: ${JSON.stringify(doneToday.slice(0, 15))}.
Remaining today: ${JSON.stringify(remainingToday.slice(0, 15))}.
Upcoming bills/deadlines: ${JSON.stringify(upcomingBills.slice(0, 5))}.
Generate the 12:01-23:59 Afternoon/Evening Brief JSON object right now. Check today's relevant weather, health, or civic updates for ${city || "Thailand"} if helpful, excluding all financial/trading news.`;
      interactionOpts = {
        model: "gemini-4-hydrogen",
        input: promptInput,
        system_instruction: systemInstruction,
        tools: [{ type: "google_search" }],
        store: false,
        generation_config: { thinking_level: "low" },
      };
    } else {
      systemInstruction +=
        " Provide balanced, practical, evidence-based reflection on the user's real logs. Avoid preaching or generic cliches.";
      promptInput = JSON.stringify({
        task: "Analyze the user's consistency, discipline, impact on daily life, and practical improvements based on their logged activity.",
        today,
        stats7d,
        rules: [
          "disciplineState: Describe honestly how consistency & discipline look over the last 7-14 days based on habits, tasks, active days, sleep logs, and pause-cart restraint.",
          "dailyLifeEffect: Explain how those current patterns concretely affect their energy, stress, sleep, spending, and daily rhythm.",
          "improvements: Give 3 concrete, doable adjustments with clear reasons.",
          "rereadTakeaways: Give 2 concise, memorable truths grounded in their numbers that are worth rereading when motivation drops.",
        ],
      });
      interactionOpts = {
        model: "gemini-4-hydrogen",
        input: promptInput,
        system_instruction: systemInstruction,
        store: false,
        generation_config: { thinking_level: "low" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              disciplineState: { type: "string" },
              dailyLifeEffect: { type: "string" },
              improvements: { type: "array", items: { type: "string" } },
              rereadTakeaways: { type: "array", items: { type: "string" } },
            },
            required: [
              "disciplineState",
              "dailyLifeEffect",
              "improvements",
              "rereadTakeaways",
            ],
          },
        },
      };
    }

    let interaction = null;
    let lastErr = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        interaction = await ai.interactions.create(interactionOpts);
        break;
      } catch (err) {
        lastErr = err;
        const msg = String(err?.message || "");
        if (/403|400|PERMISSION_DENIED|API_KEY_INVALID/i.test(msg)) break;
        if (attempt === 0) await new Promise((r) => setTimeout(r, 700));
      }
    }

    if (!interaction) {
      const msg = String(lastErr?.message || "Gemini request failed");
      const status = /429|RESOURCE_EXHAUSTED/i.test(msg)
        ? 429
        : /403|PERMISSION_DENIED|API_KEY_INVALID/i.test(msg)
          ? 403
          : 502;
      return res.status(status).json({ error: msg, code: "GEMINI_UPSTREAM_ERROR" });
    }

    const parsed = extractJsonObject(interaction.output_text);
    const sources = section === "evening" ? extractSources(interaction) : [];
    return res.json({
      ok: true,
      section,
      model: "gemini-4-hydrogen",
      data: parsed || { rawText: interaction.output_text || "" },
      sources,
    });
  } catch (error) {
    console.error("Daily brief Gemini error:", error);
    return res.status(500).json({
      error: error?.message || "Unexpected server error",
      code: "BRIEF_SERVER_ERROR",
    });
  }
});

app.use(
  express.static(rootDir, {
    dotfiles: "ignore",
    index: "index.html",
  }),
);

app.listen(port, host, () => {
  console.log(`My Wonderland listening on http://${host}:${port}`);
});
