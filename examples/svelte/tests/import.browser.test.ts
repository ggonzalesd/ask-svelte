import { afterAll, beforeAll, expect, setDefaultTimeout, test } from 'bun:test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import puppeteer, { type Browser, type Page } from 'puppeteer-core'
import { build, preview, type PreviewServer } from 'vite'

setDefaultTimeout(15_000)

const executablePath = process.env.CHROME_PATH
  ?? Bun.which('chromium') ?? Bun.which('google-chrome-stable') ?? Bun.which('google-chrome')

let browser: Browser
let server: PreviewServer
let workspace: string

beforeAll(async () => {
  if (!executablePath) throw new Error('Install Chromium or set CHROME_PATH to run the browser tests.')
  workspace = await mkdtemp(join(tmpdir(), 'example-svelte-'))
  const config = { root: join(import.meta.dir, '..'), logLevel: 'error', build: { outDir: join(workspace, 'dist') } } as const
  await build(config)
  server = await preview({ ...config, preview: { host: '127.0.0.1', port: 0 } })
  browser = await puppeteer.launch({ executablePath, userDataDir: join(workspace, 'profile') })
})

afterAll(async () => {
  await browser?.close()
  await server?.close()
  if (workspace) await rm(workspace, { recursive: true, force: true })
})

/** Opens the import and writes one new task and two that already exist. */
async function start(): Promise<Page> {
  const page = await browser.newPage()
  page.setDefaultTimeout(4_000)
  await page.goto(server.resolvedUrls!.local[0]!)
  await click(page, 'Importar tareas')
  await titles(page, 'Importar tareas')
  await page.type('textarea', [
    'Publicar, alta, Zoe',
    'Revisar los ejemplos, baja, Zoe',
    'Ordenar el tablero, alta, Elena',
  ].join('\n'))
  return page
}

async function reachUpload(page: Page): Promise<void> {
  await click(page, 'Revisar')
  await titles(page, 'Revisar tareas')
  await click(page, 'Asignar «Zoe»')
  await titles(page, 'Revisar tareas', '¿Quién es «Zoe»?')
  await page.click('input[value=Diego]')
  await click(page, 'Aplicar')
  await titles(page, 'Revisar tareas')
  await click(page, 'Importar')
  await titles(page, 'Ya existe «Revisar los ejemplos»')
  await page.click('.check input')
  await click(page, 'Reemplazar')
  await titles(page, 'Importando')
}

test('imports through every step, with a retry', async () => {
  const page = await start()
  await reachUpload(page)
  await page.waitForFunction(() => document.querySelector('.modal')?.textContent?.includes('Se perdió la conexión'))
  await click(page, 'Reintentar')
  await titles(page)
  await toast(page, 'Importadas: 3')
  expect(await tasks(page)).toEqual([
    'Preparar la guía de inicio Alta Ana',
    'Revisar los ejemplos Baja Diego',
    'Ordenar el tablero Alta Elena',
    'Publicar Alta Diego',
  ])
  await page.close()
})

test('stopping the upload keeps what was saved and saves nothing else', async () => {
  const page = await start()
  await reachUpload(page)
  await page.waitForFunction(() => document.querySelector('progress')?.value === 1)
  await click(page, 'Detener')
  await toast(page, 'Importadas: 1')
  await Bun.sleep(600)
  expect((await tasks(page)).slice(1)).toEqual([
    'Revisar los ejemplos Normal Bruno',
    'Ordenar el tablero Baja Carla',
    'Publicar Alta Diego',
  ])
  await page.close()
})

test('asks before discarding, and keeps the draft when the answer is no', async () => {
  const page = await start()
  for (const _attempt of [1, 2]) {
    await page.keyboard.press('Escape')
    await titles(page, 'Importar tareas', '¿Descartar la importación?')
    await click(page, 'No')
    await titles(page, 'Importar tareas')
  }
  expect(await page.$eval('textarea', ({ value }) => value)).toStartWith('Publicar')

  await page.keyboard.press('Escape')
  await titles(page, 'Importar tareas', '¿Descartar la importación?')
  await click(page, 'Descartar')
  await titles(page)
  expect(await tasks(page)).toHaveLength(3)
  await page.close()
})

async function click(page: Page, label: string): Promise<void> {
  await page.evaluate((value) => {
    const button = [...document.querySelectorAll('button')].reverse()
      .find((item) => item.textContent?.trim() === value)
    if (!button) throw new Error(`No button: ${value}`)
    button.click()
  }, label)
}

/** Waits until exactly these modals are open, from bottom to top. */
async function titles(page: Page, ...expected: string[]): Promise<void> {
  await page.waitForFunction((value) => JSON.stringify(
    [...document.querySelectorAll('[data-dialog-title]')].map((item) => item.textContent),
  ) === value, {}, JSON.stringify(expected))
}

async function toast(page: Page, message: string): Promise<void> {
  await page.waitForFunction((value) => document.querySelector('.toast')?.textContent?.includes(value), {}, message)
}

async function tasks(page: Page): Promise<string[]> {
  return page.$$eval('.task > div', (items) => items.map((item) => item.textContent!.trim().replace(/\s+/g, ' ')))
}
