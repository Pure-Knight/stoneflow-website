// Full-page screenshots and PDF export with a local Chrome or Edge, using the DevTools protocol.
// Dependency-free (Node 22+). Usage:
//   node tools/capture.mjs shot <url> <out.png> [width=1440] [mobile]
//   node tools/capture.mjs pdf <url-or-file> <out.pdf>
import {spawn} from 'node:child_process';
import {existsSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const candidates = [process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean);
const chrome = candidates.find(path => existsSync(path));
if (!chrome) throw Error('Set CHROME_PATH to a Chrome or Edge executable.');

const [mode, target, out, widthArg = '1440', mobileArg] = process.argv.slice(2);
// Accept a URL or a local file path.
const url = target && !/^[a-z]+:\/\//i.test(target) ? pathToFileURL(resolve(target)).href : target;
if (!['shot', 'pdf'].includes(mode) || !url || !out) {
  console.error('Usage: node tools/capture.mjs shot|pdf <url> <out> [width] [mobile]');
  process.exit(1);
}
const port = 9300 + Math.floor(Math.random() * 500);
const profile = mkdtempSync(join(tmpdir(), 'sf-capture-'));
const browser = spawn(chrome, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--force-color-profile=srgb', 'about:blank'], {stdio:'ignore'});
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

try {
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await wait(200);
    target = await fetch(`http://127.0.0.1:${port}/json/list`).then(r => r.json()).then(list => list.find(t => t.type === 'page')).catch(() => null);
  }
  if (!target) throw Error('Browser did not start.');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let id = 0;
  const pending = new Map();
  const listeners = [];
  ws.onmessage = ({data}) => {
    const message = JSON.parse(data);
    if (message.id && pending.has(message.id)) {
      const {resolve, reject} = pending.get(message.id);
      pending.delete(message.id);
      message.error ? reject(Error(message.error.message)) : resolve(message.result);
    } else listeners.forEach(fn => fn(message));
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++id, {resolve, reject});
    ws.send(JSON.stringify({id, method, params}));
  });
  const width = Number(widthArg);
  const mobile = mobileArg === 'mobile';
  await send('Page.enable');
  if (mode === 'shot') await send('Emulation.setDeviceMetricsOverride', {width, height: mobile ? 844 : 900, deviceScaleFactor: mobile ? 2 : 1, mobile});
  const loaded = new Promise(resolve => listeners.push(m => m.method === 'Page.loadEventFired' && resolve()));
  await send('Page.navigate', {url});
  await loaded;
  await send('Runtime.evaluate', {expression: 'document.fonts.ready.then(() => true)', awaitPromise: true});
  // Load lazy images before capturing.
  await send('Runtime.evaluate', {expression: 'document.querySelectorAll("img[loading=lazy]").forEach(i => i.loading = "eager"); Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })))', awaitPromise: true});
  await wait(600);
  if (mode === 'shot') {
    const {cssContentSize} = await send('Page.getLayoutMetrics');
    const height = Math.ceil(cssContentSize.height);
    const {data} = await send('Page.captureScreenshot', {format: 'png', captureBeyondViewport: true, clip: {x: 0, y: 0, width, height, scale: 1}});
    writeFileSync(out, Buffer.from(data, 'base64'));
  } else {
    const {data} = await send('Page.printToPDF', {preferCSSPageSize: true, printBackground: true, displayHeaderFooter: false, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0});
    writeFileSync(out, Buffer.from(data, 'base64'));
  }
  ws.close();
  console.log(`Saved ${out}`);
} finally {
  browser.kill();
  await wait(300);
  try { rmSync(profile, {recursive: true, force: true}); } catch {}
}
