const fs = require("node:fs");
const path = require("node:path");
const { buildSync } = require("esbuild");
const { getDefaultConfig } = require("expo/metro-config");

// Ship the WebView's browser code and styles inside the native JS bundle.
// Run on Metro startup so Expo Go and release builds use the same local assets.
const { outputFiles } = buildSync({
  absWorkingDir: __dirname,
  entryPoints: ["src/map-entry.tsx"],
  outfile: "map.js",
  write: false,
  bundle: true,
  minify: true,
  jsx: "automatic",
  target: "es2020",
  loader: { ".png": "dataurl" },
  legalComments: "inline",
  define: { "process.env.NODE_ENV": '"production"' },
});
const assets = Object.fromEntries(outputFiles.map((file) => [path.extname(file.path).slice(1), file.text]));
const file = path.join(__dirname, ".expo", "leaflet.js");
const content = `module.exports = ${JSON.stringify(assets)};\n`;
fs.mkdirSync(path.dirname(file), { recursive: true });
if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== content) {
  fs.writeFileSync(file, content);
}

module.exports = getDefaultConfig(__dirname);
