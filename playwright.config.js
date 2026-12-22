import { defineConfig, chromium } from '@playwright/test'
import { existsSync } from 'node:fs'
import { env } from 'node:process'

const baseURL = 'http://localhost:5173'
export default defineConfig({
  testDir: './tests',
  testMatch: env.ACCART_LIVE === '1' ? 'live.spec.js' : ['auth.spec.js', 'checkout.spec.js'],
  use: {
    screenshot: env.ACCART_LIVE === '1' ? 'off' : 'only-on-failure',
    baseURL,
    channel: existsSync(chromium.executablePath()) ? undefined : 'chrome',
    trace: 'off',
  },
  webServer: {
    command: 'npm run dev -- --port 5173 --strictPort',
    url: baseURL,
    reuseExistingServer: true,
  },
})
