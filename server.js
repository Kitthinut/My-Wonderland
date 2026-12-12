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

app.use(
  express.static(rootDir, {
    dotfiles: "ignore",
    index: "index.html",
  }),
);

app.listen(port, host, () => {
  console.log(`My Wonderland listening on http://${host}:${port}`);
});
