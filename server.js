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

function readDriveClientConfig() {
  try {
    const raw = JSON.parse(
      fs.readFileSync(path.join(rootDir, "firebase-applet-config.json"), "utf8"),
    );
    return {
      oAuthClientId: raw.oAuthClientId || "",
      projectId: raw.projectId || "",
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


app.use(
  express.static(rootDir, {
    dotfiles: "ignore",
    index: "index.html",
  }),
);

app.listen(port, host, () => {
  console.log(`My Wonderland listening on http://${host}:${port}`);
});
