// Offline visual review. Each browser request is fulfilled locally or aborted.
import { readFile, mkdir } from 'node:fs/promises';
import { basename, extname, resolve, sep } from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const dist = resolve('dist');
const evidence = resolve('test-results', 'season-guide-review');
const site = 'http://127.0.0.1:43129';
const contents = 'supabase/functions/season-guide';
const json = async name => JSON.parse(await readFile(resolve(contents, name), 'utf8'));
const content = { contract: await json('season-contract.json'), guides: await json('role-guides.json') };
const assets = {
  '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json',
};

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  await mkdir(evidence, { recursive: true });
  const context = await browser.newContext({ serviceWorkers: 'block', reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin === 'http://127.0.0.1:54321' && url.pathname === '/functions/v1/season-guide') {
      const headers = {
        'access-control-allow-origin': site, 'access-control-allow-methods': 'POST, OPTIONS',
        'access-control-allow-headers': 'content-type, x-guide-session, authorization',
      };
      if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
      const body = route.request().postDataJSON();
      if (body.action === 'exit') return route.fulfill({ status: 204, headers });
      return route.fulfill(body.action === 'unlock' && body.password === 'fixture-only'
        ? { status: 200, headers, json: { access: 'visitor', token: 'f'.repeat(64), expiresIn: 1800, content } }
        : { status: 401, headers, json: { code: 'access_required' } });
    }
    if (url.origin !== site) return route.abort();
    const filename = resolve(dist, `.${url.pathname}`);
    if (filename !== dist && !filename.startsWith(dist + sep)) return route.abort();
    const extension = extname(basename(filename));
    try {
      return await route.fulfill({ status: 200, contentType: assets[extension] ?? 'text/html',
        body: await readFile(extension ? filename : resolve(dist, 'index.html')) });
    } catch { return route.fulfill({ status: 404 }); }
  });

  const page = await context.newPage();
  const screen = name => page.screenshot({ path: resolve(evidence, name), animations: 'disabled' });
  const fits = async width => {
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Horizontal overflow at ${width}px`);
  };
  await page.goto(site);
  const entry = page.getByRole('link', { name: 'Guia da Temporada' });
  await entry.click();
  await page.getByLabel('Senha do guia').waitFor();
  await fits(390);
  await screen('01-entrada-mobile.png');
  await page.getByLabel('Senha do guia').fill('fixture-only');
  await page.getByRole('button', { name: 'Entrar no guia' }).click();
  await page.getByLabel('Escolher etapa').selectOption('S04');
  await page.getByRole('button', { name: 'Ativar modo claro' }).click();
  await page.getByRole('heading', { name: 'Produzir para ensinar' }).scrollIntoViewIfNeeded();
  await screen('02-estudante-s04-claro.png');
  await page.setViewportSize({ width: 320, height: 720 });
  await fits(320);
  await page.getByLabel('Qual perfil você quer consultar?').selectOption('PROFESSOR_MENTOR');
  await page.getByRole('button', { name: 'Ativar modo escuro' }).click();
  const detail = page.getByRole('button', { name: 'Como preparar a entrega de semana 4' });
  await detail.click();
  const dialog = page.getByRole('dialog');
  await dialog.waitFor();
  assert.ok(await dialog.evaluate(el => el.getBoundingClientRect().left >= 0 && el.getBoundingClientRect().right <= innerWidth));
  await dialog.getByRole('button', { name: 'Próximo quadro' }).click();
  await dialog.getByText('2 de 3', { exact: true }).waitFor();
  await screen('03-dialogo-docente-escuro.png');
  await page.keyboard.press('Escape');
  await detail.evaluate(el => { if (el !== document.activeElement) throw new Error('Unrestored focus'); });
  await page.getByLabel('Escolher etapa').selectOption('S08');
  for (const width of [430, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await fits(width);
  }
  await page.getByRole('button', { name: /Semana 8/ }).scrollIntoViewIfNeeded();
  await screen('04-semana-8-desktop.png');
  await page.getByRole('button', { name: 'Sair do guia' }).click();
  await page.getByLabel('Senha do guia').waitFor();
  console.log('Season guide browser checks passed at 320, 390, 430, 768, 1024, 1280 and 1440 CSS px.');
} finally {
  await browser.close();
}
