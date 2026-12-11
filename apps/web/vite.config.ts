import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

const learningPort = process.env.CODYSSEY_LOCAL_API_PORT ?? '8006'
if (!/^\d{1,5}$/.test(learningPort) || Number(learningPort) < 1 || Number(learningPort) > 65535) {
  throw new Error('CODYSSEY_LOCAL_API_PORT must be a valid loopback port.')
}
const proxy = { '/api/learning': { target: `http://127.0.0.1:${learningPort}`, changeOrigin: true } }

export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
  build: { license: true },
  test: {
    include: ['tests/unit/**/*.test.ts'],
  },
})
