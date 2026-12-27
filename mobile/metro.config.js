const fs = require("node:fs");
const path = require("node:path");
const { buildSync } = require("esbuild");
const { getDefaultConfig } = require("expo/metro-config");

// Ship the WebView's browser code and styles inside the native JS bundle.
// Run on Metro startup so Expo Go and release builds use the same local assets.
function bundle(name, entry, options = {}) {
  const { outputFiles } = buildSync({
    absWorkingDir: __dirname,
    entryPoints: [entry],
    outfile: name + ".js",
    write: false,
    bundle: true,
    minify: true,
    jsx: "automatic",
    target: "es2020",
    loader: { ".png": "dataurl" },
    legalComments: "inline",
    ...options,
    define: { "process.env.NODE_ENV": '"production"' },
  });
  const assets = Object.fromEntries(outputFiles.map((file) => [path.extname(file.path).slice(1), file.text]));
  const file = path.join(__dirname, ".expo", name + ".js");
  if (name === "ganga") {
    for (const [weight, file] of [[600, "600SemiBold"], [900, "900Black"]]) {
      const font = fs.readFileSync(path.join(__dirname, "../frontend/public/fonts/Nunito_" + file + ".ttf"), "base64");
      assets.css += `@font-face{font-family:Nunito;font-weight:${weight};src:url(data:font/ttf;base64,${font})}`;
    }
  }
  const content = `module.exports = ${JSON.stringify(assets)};\n`;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== content) {
    fs.writeFileSync(file, content);
  }
}

bundle("leaflet", "src/map-entry.tsx");
bundle("ganga", "../frontend/src/features/ganga/embed.tsx", {
  alias: {
    react: path.dirname(require.resolve("react/package.json")),
    "react-dom": path.dirname(require.resolve("react-dom/package.json")),
  },
  loader: { ".webp": "dataurl", ".mp3": "dataurl", ".svg": "dataurl" },
});
module.exports = getDefaultConfig(__dirname);
