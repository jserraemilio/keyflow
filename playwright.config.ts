import { defineConfig } from '@playwright/test'
export default defineConfig({
  timeout: 60000,
  testDir: './tests',
  use: {
    baseURL: 'http://127.0.0.1:5173',
    viewport: { width: 1536, height: 864 },
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: 'pnpm dev --host 127.0.0.1 --port 5173 --strictPort',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: true,
  },
})
