// Launches the built exe and checks, through WebView2's debugging port, that the app
// renders its question, math and fonts from the files inside the exe.
import { execSync, spawn } from "node:child_process";
import fs from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";

const exe = process.argv[2];
const port = 9333;
const app = spawn(exe, [], {
  env: { ...process.env, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${port}` },
  stdio: "inherit"
});

async function findPage() {
  let seen = "nothing answered on the debugging port";
  for (let i = 0; i < 60; i++) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      seen = JSON.stringify(targets.map((t) => [t.type, t.url]));
      const page = targets.find((t) => t.type === "page" && t.url.includes("tauri.localhost"));
      if (page) return page;
    } catch (_) {}
    await sleep(1000);
  }
  console.log("Debugging port:", seen);
  console.log("App exit code:", app.exitCode);
  console.log(execSync('powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object Name -match \'H2Mathle|msedgewebview2\' | ForEach-Object CommandLine"').toString());
  throw new Error("The app window did not appear within 60 seconds");
}

try {
  const page = await findPage();
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });
  let nextId = 0;
  const send = (method, params) => new Promise((resolve) => {
    const id = ++nextId;
    const listener = (event) => {
      const message = JSON.parse(event.data);
      if (message.id !== id) return;
      socket.removeEventListener("message", listener);
      resolve(message.result);
    };
    socket.addEventListener("message", listener);
    socket.send(JSON.stringify({ id, method, params }));
  });

  await sleep(5000);
  const evaluated = await send("Runtime.evaluate", {
    returnByValue: true,
    awaitPromise: true,
    expression: `(async () => {
      await document.fonts.ready;
      return {
        math: document.querySelectorAll("#main-content .katex").length,
        fonts: [...new Set([...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family))],
        external: performance.getEntriesByType("resource").map((e) => e.name).filter((n) => !n.startsWith(location.origin)),
        installButtonHidden: document.getElementById("btn-install").hidden,
        // Rejects if the window buttons lack permission to act.
        windowControls: await (async () => {
          const win = window.__TAURI__.window.getCurrentWindow();
          await win.toggleMaximize();
          await win.toggleMaximize();
          return document.querySelectorAll(".titlebar button").length;
        })()
      };
    })()`
  });
  const result = evaluated.result.value;
  console.log(result);

  const shot = await send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync("desktop-smoke.png", Buffer.from(shot.data, "base64"));
  await send("Runtime.evaluate", { expression: 'setTimeout(() => document.querySelector(\'[data-window="close"]\').click(), 200)' });
  socket.close();
  await sleep(3000);
  if (app.exitCode === null) throw new Error("The close button did not close the app");

  if (result.windowControls !== 3) throw new Error("The window buttons are missing");
  if (!result.math) throw new Error("No rendered math on the page");
  if (!result.fonts.some((name) => name.includes("KaTeX"))) throw new Error("KaTeX fonts did not load");
  if (result.external.length) throw new Error("The app requested files from the internet");
  if (!result.installButtonHidden) throw new Error("The install button should be hidden in the desktop app");
} finally {
  app.kill();
}
