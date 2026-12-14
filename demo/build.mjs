// Builds the MessKhata demo into one self-contained HTML file: demo/dist/index.html.
// Run `npm run build` in the project root first: the demo reuses that build's compiled CSS and fonts.
import { build } from "esbuild";
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const src = join(here, "src");

// The real app's server-side modules, swapped for in-browser stand-ins.
const swaps = {
  "next/link": "next-link.tsx",
  "next/navigation": "next-navigation.ts",
  "next/cache": "next-cache.ts",
  "server-only": "server-only.ts",
  "@/lib/auth": "auth.ts",
  "@/app/(auth)/actions": "auth-actions.ts",
};

const result = await build({
  entryPoints: [join(src, "main.tsx")],
  absWorkingDir: root,
  tsconfig: join(root, "tsconfig.json"),
  bundle: true,
  minify: true,
  write: false,
  format: "iife",
  target: "es2022",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  logOverride: { "module-level-directive": "silent" },
  plugins: [
    {
      name: "demo-swaps",
      setup(b) {
        const filter = new RegExp(`^(${Object.keys(swaps).map((k) => k.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")).join("|")})$`);
        b.onResolve({ filter }, (args) => ({ path: join(src, swaps[args.path]) }));
        // Anything that still reaches the real Supabase or env modules is a mistake: fail loudly.
        b.onResolve({ filter: /^@\/lib\/supabase\// }, (args) => ({ errors: [{ text: `Demo must not import ${args.path} (from ${args.importer})` }] }));
      },
    },
  ],
});
const js = result.outputFiles[0].text;

// Compiled Tailwind CSS and fonts from the production build, fonts inlined.
const loginHtml = readFileSync(join(root, ".next/server/app/login.html"), "utf8");
const cssHref = loginHtml.match(/href="\/_next\/(static\/[^"]+\.css)"/)[1];
const htmlClass = loginHtml.match(/<html[^>]*class="([^"]*)"/)[1];
const media = join(root, ".next/static/media");
const fonts = new Set(readdirSync(media));
const css = readFileSync(join(root, ".next", cssHref), "utf8").replace(/url\((["']?)(?:\.\.\/media\/|\/_next\/static\/media\/)([^)"']+)\1\)/g, (m, _q, file) => {
  if (!fonts.has(file)) return m;
  return `url(data:font/woff2;base64,${readFileSync(join(media, file)).toString("base64")})`;
});

const themeScript = `try{if(localStorage.getItem('theme')==='light')document.documentElement.classList.remove('dark')}catch(e){}`;
if (/url\((["']?)(\.\.\/media|\/_next)/.test(css)) throw new Error("A font was not inlined");
const html = `<!DOCTYPE html>
<html lang="en" class="${htmlClass}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>MessKhata demo</title>
<meta name="claude:search" content="A working demo of a mess and tiffin owner app for the UAE, filled with sample customers. Browse customers, see tomorrow's meal counts and delivery list by area, mark payments and pause meals. Dark mobile-first app screens with a bottom tab bar, like a small business bookkeeping app.">
<meta name="theme-color" content="#0D1416">
<script>${themeScript}</script>
<style>${css}</style>
</head>
<body class="min-h-dvh">
<div id="root"></div>
<script>${js.replace(/<\/script/gi, "<\\/script")}</script>
</body>
</html>
`;
mkdirSync(join(here, "dist"), { recursive: true });
writeFileSync(join(here, "dist/index.html"), html);
console.log(`demo/dist/index.html  ${Math.round(html.length / 1024)} KB`);
