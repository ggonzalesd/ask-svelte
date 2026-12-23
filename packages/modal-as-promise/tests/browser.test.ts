import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test'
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
  workspace = await mkdtemp(join(tmpdir(), 'modal-as-promise-'))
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

for (const host of ['native', 'bits']) {
  describe(`${host} host`, () => {
    async function open(): Promise<Page> {
      const page = await browser.newPage()
      page.setDefaultTimeout(4_000)
      await page.goto(`${origin}?host=${host}`)
      await page.click('#open')
      await focused(page, '#name')
      await settled(page)
      return page
    }

    test('returns the edited value and restores focus', async () => {
      const page = await open()
      await page.type('#name', 'my ')
      await page.click('#save')
      expect(await result(page)).toMatchObject({ ok: true, value: { name: expect.stringContaining('my ') } })
      await focused(page, '#open')
      await mounted(page, '.editor', 0)
      await page.close()
    })

    test('Escape closes the select, then the top modal, and keeps the draft', async () => {
      const page = await open()
      await page.$eval('#name', (input) => (input as HTMLInputElement).select())
      await page.type('#name', 'kept')
      await page.click('#select')
      await page.waitForSelector('#options')
      await page.keyboard.press('Escape')
      await page.waitForSelector('#options', { hidden: true })
      await mounted(page, '.editor', 1)

      await page.click('#nest')
      await focused(page, '#done')
      await page.keyboard.press('Escape')
      await focused(page, '#nest')
      expect(await page.$eval('#name', (input) => (input as HTMLInputElement).value)).toBe('kept')

      await settled(page)
      await page.keyboard.press('Escape')
      expect(await result(page)).toEqual({ ok: false, reason: 'escape' })
      await page.close()
    })

    test('selects an option that overflows the modal', async () => {
      const page = await open()
      await page.click('#select')
      await page.waitForSelector('#option-six')
      const overflows = await page.evaluate(() =>
        document.querySelector('#option-six')!.getBoundingClientRect().bottom
          > document.querySelector('.panel')!.getBoundingClientRect().bottom)
      expect(overflows).toBe(true)
      await page.click('#option-six')
      await page.waitForSelector('#options', { hidden: true })
      await page.click('#save')
      expect(await result(page)).toMatchObject({ ok: true, value: { option: 'six' } })
      await page.close()
    })

    test('a backdrop click cancels only the top modal', async () => {
      const page = await open()
      await page.click('#nest')
      await focused(page, '#done')
      await settled(page)
      await page.mouse.click(5, 300)
      await focused(page, '#nest')
      expect(await page.$('#result')).toBeNull()

      // Bits UI drops an outside click whose target unmounts within its 10 ms debounce.
      await mounted(page, '.nested', 0)
      await settled(page)
      await page.mouse.click(5, 300)
      expect(await result(page)).toEqual({ ok: false, reason: 'backdrop' })
      await page.close()
    })

    test('keeps the content mounted during the exit animation', async () => {
      const page = await open()
      await page.addStyleTag({ content: '.panel { transition-duration: 1s !important; animation-duration: 1s !important; }' })
      await settled(page)
      await page.click('#cancel')
      expect(await result(page)).toEqual({ ok: false, reason: 'user' })
      expect(await page.$('.editor')).not.toBeNull()
      await mounted(page, '.editor', 0)
      await page.close()
    })
  })
}

async function focused(page: Page, selector: string): Promise<void> {
  await page.waitForFunction((value) => document.activeElement?.matches(value), {}, selector)
}

async function settled(page: Page): Promise<void> {
  await page.waitForFunction(() => document.getAnimations().length === 0)
}

async function mounted(page: Page, selector: string, count: number): Promise<void> {
  await page.waitForFunction((value, expected) =>
    document.querySelectorAll(value).length === expected, {}, selector, count)
}

async function result(page: Page): Promise<unknown> {
  const element = await page.waitForSelector('#result')
  return JSON.parse(await element!.evaluate((node) => node.textContent!))
}
