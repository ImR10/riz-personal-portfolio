import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests',
  use: { baseURL: 'http://127.0.0.1:4182', channel: process.env.PW_CHANNEL || undefined },
})
