const { readFileSync, writeFileSync } = require("node:fs");
const { createRequire } = require("node:module");
const { resolve } = require("node:path");
const { createElement } = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const ts = require("typescript");

const root = resolve(__dirname, "..");
const component = resolve(root, "components/runway-hero.tsx");
function loadSource(file) {
  const source = readFileSync(file, "utf8").replace('import "./runway.css";', "");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
    fileName: file,
  });
  const exports = {};
  const localRequire = createRequire(file);
  new Function("exports", "require", outputText)(exports, (id) =>
    id.startsWith("../lib/") ? loadSource(resolve(root, "lib", `${id.split("/").pop()}.ts`)) : localRequire(id)
  );
  return exports;
}

const markup = loadSource(component);
const section = renderToStaticMarkup(createElement(markup.RunwaySection, { standalone: true }));
const bag = renderToStaticMarkup(createElement(markup.RunwayBag));
const styles = readFileSync(resolve(root, "components/runway.css"), "utf8");
const script = readFileSync(resolve(root, "public/runway.js"), "utf8");
const fontFile = process.argv[2] || require.resolve("@fontsource/dm-sans/files/dm-sans-latin-600-normal.woff2");
const suppliedFont = readFileSync(fontFile);
if (suppliedFont.subarray(0, 4).toString() !== "wOF2") throw new Error("The font must be a WOFF2 file.");
const font = `data:font/woff2;base64,${suppliedFont.toString("base64")}`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#ffffff">
<meta name="description" content="Explore six shoppable looks from POPDROPS.">
<title>Try the Look — POPDROPS</title>
<style>
@font-face { font-family: "DM Sans"; src: url("${font}") format("woff2"); font-weight: 600; font-style: normal; font-display: swap; }
:root { color-scheme: light; --font-body--family: Helvetica,Arial,sans-serif; --font-body--weight: 400; --font-heading--family: Helvetica,Arial,sans-serif; --font-heading--weight: 400; --color-primary-button-background: #151413; --color-primary-button-text: #fff; --style-border-radius-buttons-primary: 0px; }
*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; padding: 0; max-width: 100%; color: #151413; background: #fff; font-family: Helvetica, Arial, sans-serif; }
body { overflow-x: hidden; }
h1, h2, h3, p, ul { margin: 0; }
ul { list-style: none; }
a { color: inherit; text-decoration: none; }
a, button { -webkit-tap-highlight-color: transparent; }
button, input, select { font: inherit; color: inherit; }
button { padding: 0; border: 0; background: transparent; cursor: pointer; }
button:disabled { opacity: .4; cursor: default; }
button:focus-visible, a:focus-visible { outline: 2px solid #151413; outline-offset: 4px; }
[hidden] { display: none !important; }
.site-header { position: relative; z-index: 50; display: flex; align-items: center; height: 88px; padding: 0 40px; gap: 32px; border-bottom: 1px solid #e4e4e4; background: #fff; }
.site-header .brand { margin-right: auto; display: inline-flex; }
.site-header .brand img { display: block; width: 144px; height: 32px; object-fit: contain; }
.site-header nav { display: flex; gap: 28px; font: 600 14px "DM Sans", Helvetica, Arial, sans-serif; }
.site-header nav a { padding: 12px 0; }
.site-header nav a:hover { text-decoration: underline; text-underline-offset: 4px; }
#open-bag { display: flex; align-items: center; justify-content: center; gap: 5px; min-width: 44px; min-height: 44px; font-size: 10px; }
#bag-dialog, #bag-status { --rw-ink: #151413; --rw-muted: #66625c; --rw-accent: #0e0e0e; --rw-ease: cubic-bezier(.16,1,.3,1); font: 400 13px/1.5 Helvetica, Arial, sans-serif; color: var(--rw-ink); }
#bag-dialog h2, #bag-dialog h3 { font-weight: 400; }
#bag-status { color: white; font-size: 12px; z-index: 2147483002; }
@media (max-width: 749px) {
  .site-header { height: 68px; padding: 0 20px; gap: 18px; }
  .site-header .brand img { width: 116px; height: 24px; }
  .site-header nav { font-size: 11px; gap: 14px; }
  .site-header nav a { padding: 15px 0; }
  #open-bag { margin-left: 8px; }
}
@media (prefers-reduced-motion: reduce) { #bag-status { transition: none; } }
${styles}
</style>
</head>
<body>
<header class="site-header">
  <a href="/" class="brand" aria-label="POPDROPS home"><img src="/brand/popdrops-primary-light.svg" width="144" height="32" alt="POPDROPS"></a>
  <nav aria-label="Main navigation">
    <a href="/shop">Shop</a>
    <a href="/runway.html" aria-current="page">Runway</a>
  </nav>
  <button id="open-bag" type="button" aria-label="Open styling bag" aria-haspopup="dialog"><svg width="22" height="24" viewBox="0 0 24 26" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M4 8h16l1 16H3L4 8zM8 8V6a4 4 0 0 1 8 0v2"/></svg><span data-cart-count>0</span></button>
</header>
<main>${section}</main>
${bag}
<script>
${script}
</script>
</body>
</html>
`;

writeFileSync(resolve(root, "public/runway.html"), html);
