import { build } from "esbuild";
import { writeFileSync, mkdirSync } from "node:fs";

const r = await build({
  entryPoints: ["src/App.tsx"],
  bundle: true, minify: true, write: false, outdir: "out",
  format: "iife", jsx: "automatic", target: "es2020",
  loader: { ".woff2": "dataurl" },
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "warning",
});
const js = r.outputFiles.find((f) => f.path.endsWith(".js")).text;
const css = r.outputFiles.find((f) => f.path.endsWith(".css")).text;
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#12505E"><title>Amaravati Mess – design preview</title><style>${css}</style></head><body><div id="root"></div><script>${js.replace(/<\/script/g, "<\\/script")}</script></body></html>`;
mkdirSync("dist", { recursive: true });
writeFileSync("dist/index.html", html);
writeFileSync("../design-preview.html", html);
console.log("built", Math.round(html.length / 1024), "KB");
