import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test'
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
  workspace = await mkdtemp(join(tmpdir(), 'comparison-'))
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

// The four versions must behave the same for the comparison to mean anything.
for (const version of ['sin-lib-sin-bits', 'sin-lib-con-bits', 'con-lib-sin-bits', 'con-lib-con-bits']) {
  describe(version, () => {
    async function visit(): Promise<Page> {
      const page = await browser.newPage()
      page.setDefaultTimeout(4_000)
      await page.goto(`${server.resolvedUrls!.local[0]}?v=${version}`)
      await page.waitForSelector('li')
      return page
    }

    test('edits a task and keeps the draft around the nested picker', async () => {
      const page = await visit()
      await click(page, 'Editar')
      await modals(page, 1)
      await page.type('.modal input', '!')
      await click(page, 'Prioridad: alta')
      await modals(page, 2)
      await page.keyboard.press('Escape')
      await modals(page, 1)
      await focused(page, 'Prioridad: alta')
      await click(page, 'Prioridad: alta')
      await modals(page, 2)
      await click(page, 'baja')
      await modals(page, 1)
      await click(page, 'Guardar')
      await modals(page, 0)
      await focused(page, 'Editar')
      expect(await text(page, 'li')).toStartWith('Escribir la guía! (baja)')
      await page.close()
    })

    test('confirms several removals in sequence', async () => {
      const page = await visit()
      await click(page, 'Eliminar varias')
      await title(page, 'Escribir')
      await click(page, 'Sí, eliminar')
      await title(page, 'Revisar')
      await page.keyboard.press('Escape')
      await title(page, 'Ordenar')
      await page.mouse.click(5, 5)
      await modals(page, 0)
      expect(await text(page, '[role=status]')).toBe('Eliminadas: 1')
      expect(await page.$$eval('li', (items) => items.length)).toBe(2)
      await page.close()
    })
  })
}

async function click(page: Page, label: string): Promise<void> {
  await page.evaluate((value) => {
    const matches = [...document.querySelectorAll('button')].filter((item) => item.textContent === value)
    const button = matches.reverse().find((item) => item.closest('.modal')) ?? matches.at(-1)
    if (!button) throw new Error(`No button: ${value}`)
    button.focus()
    button.click()
  }, label)
}

async function modals(page: Page, count: number): Promise<void> {
  await page.waitForFunction((expected) => document.querySelectorAll('.modal').length === expected, {}, count)
}

async function title(page: Page, value: string): Promise<void> {
  await page.waitForFunction((expected) => document.querySelector('.modal')?.textContent?.includes(expected), {}, value)
}

async function focused(page: Page, label: string): Promise<void> {
  await page.waitForFunction((value) => document.activeElement?.textContent === value, {}, label)
}

async function text(page: Page, selector: string): Promise<string> {
  return page.$eval(selector, (element) => element.textContent!.trim().replace(/\s+/g, ' '))
}
