// Taps through a whole workout in headless Chrome. No packages: Node 22+ and an installed Chrome.
// Exit 0 passed, 1 failed, 2 no browser found.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const browser = [process.env.CHROME, 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']
  .find(bin => bin && !spawnSync(bin, ['--version']).error);
if (!browser || typeof WebSocket === 'undefined') process.exit(2);

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  fs.readFile(file, (error, data) => { res.writeHead(error ? 404 : 200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }); res.end(data); });
});
await new Promise(done => server.listen(0, '127.0.0.1', done));

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'flow-'));
const chrome = spawn(browser, ['--headless=new', '--no-sandbox', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank']);
const sleep = ms => new Promise(done => setTimeout(done, ms));
let step = 'starting the browser', socket;

function finish(code, message) {
  if (message) console.error(message);
  socket?.close(); chrome.kill('SIGKILL'); server.close();
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* temp folder */ }
  process.exit(code);
}
setTimeout(() => finish(1, `Flow test timed out while ${step}.`), 60000);

try {
  const port = await new Promise(done => chrome.stderr.on('data', chunk => { const m = String(chunk).match(/DevTools listening on ws:\/\/[^:]+:(\d+)/); if (m) done(m[1]); }));
  let page;
  while (!page) { page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page'); await sleep(100); }
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(done => { socket.onopen = done; });
  const waiting = new Map(), errors = [];
  let id = 0;
  const send = (method, params = {}) => new Promise(done => { waiting.set(++id, done); socket.send(JSON.stringify({ id, method, params })); });
  socket.onmessage = ({ data }) => {
    const msg = JSON.parse(data);
    if (msg.id) waiting.get(msg.id)?.(msg.result);
    if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
    if (msg.method === 'Page.javascriptDialogOpening') send('Page.handleJavaScriptDialog', { accept: true });
  };
  const run = async expression => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.value;
  const until = async (expression, what) => {
    step = what;
    for (let i = 0; i < 100; i++) { if (await run(`Boolean(${expression})`)) return; await sleep(100); }
    throw new Error(`Gave up ${what}.${errors.length ? ` ${errors[0]}` : ''}`);
  };
  const tap = async (selector, what) => {
    await until(`document.querySelector(${JSON.stringify(selector)})`, what);
    await run(`document.querySelector(${JSON.stringify(selector)}).click()`);
    await sleep(250);
  };
  const saved = async () => JSON.parse(await run(`localStorage.getItem('fitness.v1.sessions') || '{}'`));

  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 360, height: 780, deviceScaleFactor: 1, mobile: true });
  await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/` });
  await until(`document.readyState === 'complete' && document.querySelector('#generateRoutineBtn')`, 'loading the app');
  await sleep(1000);
  await tap('#generateRoutineBtn', 'building a plan');
  step = 'saving the check-in';
  await run(`document.querySelector('#readinessForm').requestSubmit()`); await sleep(300);
  await tap('#startWorkoutBtn', 'starting the workout');
  await tap('[data-open="0"]', 'opening the first exercise');
  const logSet = `(() => { const card = document.querySelector('article.workout-exercise:not(.collapsed)');
    card.querySelector('.set-open').querySelectorAll('input').forEach((el, i) => { el.value = i ? 10 : 20; });
    card.querySelector('[data-action="log-set"]').click(); })()`;
  const opened = `document.querySelector('article.workout-exercise:not(.collapsed)')?.dataset.open`;
  for (let i = 0; i < 10 && await run(opened) === '0'; i++) { await until(`document.querySelector('article.workout-exercise:not(.collapsed) .set-open')`, 'logging a set'); await run(logSet); await sleep(250); }
  await until(`${opened} === '1'`, 'moving to the second exercise');
  await tap('[data-hurt="1"]', 'reporting pain');
  await tap('[data-hurt-area="elbow"]', 'choosing where it hurts');
  await tap('[data-hurt-swap], [data-hurt-skip]', 'swapping the sore exercise');
  await tap('#workoutContent #finishWorkoutBtn', 'finishing the workout');
  step = 'checking what was saved';
  const after = await saved();
  if (after.active || after.history?.length !== 1) throw new Error('The finished workout was not saved to history.');
  const [done] = after.history;
  if (!done.exercises[0].logs.length || done.exercises[1].painArea !== 'elbow') throw new Error('Sets or the pain report are missing from the saved workout.');
  if (!await run(`document.querySelector('#painPanel').textContent.includes('Elbow')`)) throw new Error('Pain history did not update after the workout.');
  await send('Page.reload'); await sleep(500);
  await until(`document.querySelector('#nextWorkoutName')?.textContent && document.readyState === 'complete'`, 'reloading');
  await sleep(500);
  if (await run(`document.querySelector('#nextWorkoutName').textContent`) === done.routineName) throw new Error('Today still shows the workout just finished.');
  if ((await saved()).history.length !== 1) throw new Error('History was lost on reload.');
  if (await run(`document.documentElement.scrollWidth`) > 360) throw new Error('The page scrolls sideways on a phone.');
  await tap('[data-rest="Mobility"]', 'starting rest-day mobility');
  for (let i = 0; i < 12 && await run(`Boolean(document.querySelector('[data-rest-next]'))`); i++) await tap('[data-rest-next]', 'stepping through mobility');
  if (await run(`(JSON.parse(localStorage.getItem('fitness.v1.settings')).beyondLog || []).length`) !== 1) throw new Error('Rest-day mobility was not saved.');
  if (errors.length) throw new Error(`Page error: ${errors[0]}`);
  finish(0);
} catch (error) {
  finish(1, `Flow test failed: ${error.message}`);
}
