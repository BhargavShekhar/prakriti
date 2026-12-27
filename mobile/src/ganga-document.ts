import { api } from "./api";

const { css, js }: { css: string; js: string } = require("../.expo/ganga");

export const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; connect-src data:; font-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'">
<style>body { margin: 0; padding: 0 14px 24px; background: #faf9f0; }${css}</style>
</head><body><div id="root"></div><script>${js}</script></body></html>`;

export async function handleGameRequest({ id, save }: { id: number; save?: unknown }) {
  try {
    return { id, result: await api("ganga", save) };
  } catch {
    return { id, result: null };
  }
}
