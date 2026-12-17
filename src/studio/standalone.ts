import type { Project } from './project';

export function standalone(p: Project, script: string) {
  const data = JSON.stringify(p).replaceAll('<', '\\u003c');
  return `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Aether Motion</title>
<style>
body{margin:0;background:#08090b;display:grid;place-items:center;height:100dvh;overflow:hidden}
button{position:fixed;right:16px;bottom:16px;background:#121318cc;color:white;border:1px solid #fff5;border-radius:24px;padding:10px 18px;cursor:pointer}
</style>
<canvas aria-label="Aether Motion"></canvas><button></button>
<script id="settings" type="application/json">${data}</script>
<script>${script.replace(/<\/script/gi, '<\\/script')}</script></html>`;
}
