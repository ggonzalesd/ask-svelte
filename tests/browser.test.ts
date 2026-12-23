import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import puppeteer, { type Browser, type ElementHandle, type Page } from 'puppeteer-core'
import { build, preview, type PreviewServer } from 'vite'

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
  const outDir = join(workspace, 'demo')
  await build({ logLevel: 'error', build: { outDir } })
  server = await preview({ logLevel: 'error', build: { outDir }, preview: { host: '127.0.0.1', port: 0 } })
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
      await page.locator('.task button').click()
      await waitForFocus(page, 'input')
      await settled(page)
      return page
    }

    test('returns the edited value and restores focus', async () => {
      const page = await open()
      await page.keyboard.type(' ya')
      await clickText(page, 'Guardar tarea')
      expect(await output(page)).toMatchObject({ ok: true, value: { title: 'Preparar la guía de inicio ya' } })
      await waitForFocus(page, '.task button')
      await panels(page, 0)
      await page.close()
    })

    test('Escape closes the select, then the top modal, and keeps the draft', async () => {
      const page = await open()
      await page.keyboard.type(' borrador')
      await page.locator('[data-select-trigger]').click()
      await page.waitForSelector('.select-list')
      await page.keyboard.press('Escape')
      await page.waitForSelector('.select-list', { hidden: true })
      await panels(page, 1)

      await clickText(page, 'Cambiar prioridad')
      await waitForFocus(page, 'input[type=radio]')
      await page.keyboard.press('Escape')
      await page.waitForFunction(() => document.activeElement?.textContent?.includes('Cambiar prioridad'))
      expect(await page.$eval('.field input', (input) => (input as HTMLInputElement).value)).toEndWith(' borrador')

      await settled(page)
      await page.keyboard.press('Escape')
      expect(await output(page)).toEqual({ ok: false, reason: 'escape' })
      await page.close()
    })

    test('selects an option that overflows the modal', async () => {
      const page = await open()
      await page.locator('[data-select-trigger]').click()
      await clickText(page, 'Elena')
      await page.waitForSelector('.select-list', { hidden: true })
      await clickText(page, 'Guardar tarea')
      expect(await output(page)).toMatchObject({ ok: true, value: { assignee: 'Elena' } })
      await page.close()
    })

    test('a backdrop click cancels only the top modal', async () => {
      const page = await open()
      await clickText(page, 'Cambiar prioridad')
      await waitForFocus(page, 'input[type=radio]')
      await settled(page)
      await page.mouse.click(5, 300)
      await page.waitForFunction(() => document.activeElement?.textContent?.includes('Cambiar prioridad'))
      expect(await page.$('.output pre')).toBeNull()

      // Bits UI drops an outside click whose target unmounts within its 10 ms debounce.
      await panels(page, 1)
      await settled(page)
      await page.mouse.click(5, 300)
      expect(await output(page)).toEqual({ ok: false, reason: 'backdrop' })
      await page.close()
    })

    test('keeps the content mounted during the exit animation', async () => {
      const page = await open()
      await page.addStyleTag({ content: '.demo-panel { transition-duration: 1s !important; animation-duration: 1s !important; }' })
      await settled(page)
      await clickText(page, 'Cancelar')
      expect(await output(page)).toEqual({ ok: false, reason: 'user' })
      expect(await page.$('.modal-form')).not.toBeNull()
      await panels(page, 0)
      await page.close()
    })
  })
}

async function clickText(page: Page, text: string): Promise<void> {
  const target = await page.waitForFunction((value) =>
    [...document.querySelectorAll<HTMLElement>('button, [data-select-item]')]
      .find((element) => element.textContent?.trim().startsWith(value)) ?? null, {}, text)
  await (target.asElement() as ElementHandle<HTMLElement>).click()
}

async function waitForFocus(page: Page, selector: string): Promise<void> {
  await page.waitForFunction((value) => document.activeElement?.matches(value), {}, selector)
}

async function settled(page: Page): Promise<void> {
  await page.waitForFunction(() => document.getAnimations().length === 0)
}

async function panels(page: Page, count: number): Promise<void> {
  await page.waitForFunction((expected) => document.querySelectorAll('.modal-form').length === expected, {}, count)
}

async function output(page: Page): Promise<unknown> {
  const element = await page.waitForSelector('.output pre')
  return JSON.parse(await element!.evaluate((node) => node.textContent!))
}
