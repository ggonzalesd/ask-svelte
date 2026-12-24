import { afterAll, beforeAll, expect, setDefaultTimeout, test } from 'bun:test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import puppeteer, { type Browser, type Page } from 'puppeteer-core'
import { build, preview, type InlineConfig, type PreviewServer } from 'vite'

setDefaultTimeout(15_000)

const executablePath = process.env.CHROME_PATH
  ?? Bun.which('chromium') ?? Bun.which('google-chrome-stable') ?? Bun.which('google-chrome')

let browser: Browser
let server: PreviewServer
let origin: string
let workspace: string

beforeAll(async () => {
  if (!executablePath) throw new Error('Install Chromium or set CHROME_PATH to run the browser tests.')
  workspace = await mkdtemp(join(tmpdir(), 'ask-svelte-'))
  const config: InlineConfig = {
    configFile: false,
    root: join(import.meta.dir, 'fixture'),
    logLevel: 'error',
    plugins: [svelte({ configFile: false })],
    build: { outDir: join(workspace, 'fixture'), emptyOutDir: true },
  }
  await build(config)
  server = await preview({ ...config, preview: { host: '127.0.0.1', port: 0 } })
  origin = server.resolvedUrls!.local[0]!
  browser = await puppeteer.launch({ executablePath, userDataDir: join(workspace, 'profile') })
})

afterAll(async () => {
  await browser?.close()
  await server?.close()
  if (workspace) await rm(workspace, { recursive: true, force: true })
})

async function visit(): Promise<Page> {
  const page = await browser.newPage()
  page.setDefaultTimeout(4_000)
  await page.goto(origin)
  return page
}

test('returns the output of a component', async () => {
  const page = await visit()
  await page.click('#edit')
  await page.type('#name', '!')
  await page.click('#save')
  expect(await result(page)).toEqual({ ok: true, output: 'draft!' })
  await count(page, 'dialog', 0)
  await page.close()
})

test('keeps a component mounted while another one is on top', async () => {
  const page = await visit()
  await page.click('#edit')
  await page.type('#name', '!')
  await page.click('#nest')
  await count(page, 'dialog', 2)

  await page.keyboard.press('Escape')
  await count(page, 'dialog', 1)
  expect(await page.$eval('#name', (input) => (input as HTMLInputElement).value)).toBe('draft!')
  await page.keyboard.press('Escape')
  expect(await result(page)).toEqual({ ok: false, reason: 'cancelled' })
  await page.close()
})

test('renders parallel requests together and settles each one separately', async () => {
  const page = await visit()
  await page.click('#all')
  await count(page, '.question', 3)

  await page.click('#two .yes')
  await count(page, '.question', 2)
  await page.click('#one .no')
  await count(page, '.question', 1)
  expect(await page.$('#result')).toBeNull()

  await page.click('#three .yes')
  expect(await result(page)).toEqual([
    { ok: false, reason: 'cancelled' },
    { ok: true, output: 'two' },
    { ok: true, output: 'three' },
  ])
  await page.close()
})

test('a queue shows only the first request', async () => {
  const page = await visit()
  await page.click('#queued')
  await count(page, '#queue .question', 1)
  await page.click('#one .yes')
  await page.waitForSelector('#two')
  await count(page, '#queue .question', 1)
  await page.click('#two .yes')
  await page.waitForSelector('#three')
  await page.click('#three .no')
  expect(await result(page)).toEqual([
    { ok: true, output: 'one' },
    { ok: true, output: 'two' },
    { ok: false, reason: 'cancelled' },
  ])
  await page.close()
})

test('a container can keep hidden requests mounted', async () => {
  const page = await visit()
  await page.click('#steps')
  await count(page, '#panel .question', 3)
  await count(page, '#panel > div:not([hidden])', 1)
  await page.$eval('#two input', (input) => { (input as HTMLInputElement).value = 'kept' })
  await page.click('#three .no')
  await page.waitForSelector('#two', { visible: true })
  expect(await page.$eval('#two input', (input) => (input as HTMLInputElement).value)).toBe('kept')
  await page.close()
})

test('unmounting a host aborts its requests', async () => {
  const page = await visit()
  await page.click('#all')
  await count(page, '.question', 3)
  await page.click('#unmount')
  expect(await result(page)).toEqual(Array(3).fill({ ok: false, reason: 'aborted' }))
  await page.close()
})

test('settles before the exit transition ends', async () => {
  const page = await visit()
  await page.click('#slow')
  await page.click('.yes')
  await result(page)
  expect(await page.$('.question')).not.toBeNull()
  await count(page, '.question', 0)
  await page.close()
})

test('rejects when the component fails to render', async () => {
  const page = await visit()
  await page.click('#broken')
  expect(await result(page)).toBe('Rendering failed')
  await page.close()
})

async function count(page: Page, selector: string, expected: number): Promise<void> {
  await page.waitForFunction((value, total) =>
    document.querySelectorAll(value).length === total, {}, selector, expected)
}

async function result(page: Page): Promise<unknown> {
  const element = await page.waitForSelector('#result')
  return JSON.parse(await element!.evaluate((node) => node.textContent!))
}
