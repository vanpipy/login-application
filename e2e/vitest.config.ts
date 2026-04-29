import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      reportsDirectory: './coverage',
      include: ['tests/**/*.ts', 'tests/**/*.tsx'],
      exclude: ['tests/setup.ts', 'tests/fixtures/**'],
    },
    // 测试超时设置
    testTimeout: 10000,
    hookTimeout: 10000,
    // 失败时重试次数
    retries: 2,
    // 并行度
    workers: 4,
    // 序列执行（某些测试可能需要）
    pool: 'forks',
    poolOptions: {
      forks: {
        singleFork: false,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './tests'),
      '@pages': path.resolve(__dirname, './tests/pages'),
      '@fixtures': path.resolve(__dirname, './tests/fixtures'),
      '@utils': path.resolve(__dirname, './tests/utils'),
    },
  },
})
