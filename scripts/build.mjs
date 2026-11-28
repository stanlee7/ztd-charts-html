import { build } from "esbuild";
await build({
  entryPoints: ["src/index.jsx"],
  bundle: true,
  format: "iife",
  globalName: "ZtdChartsBundle",
  minify: true,
  target: ["es2019"],
  outfile: "dist/ztd-charts-html.js",
  define: { "process.env.NODE_ENV": '"production"' },
  jsx: "automatic",
  legalComments: "eof",
  banner: { js: "/*! ztd-charts-html 0.1.0 | wrapper (c) 2026 이규동, MIT | bundles ztd-charts (c) 2026 Junhan2 MIT, React (c) Meta MIT */" },
  logLevel: "info",
});
