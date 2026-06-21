import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: { globals: true, environment: 'node', include: ['tests/**/*.spec.ts', 'packages/**/*.spec.ts', 'apps/**/*.spec.ts'] },
  resolve: {
    alias: {
      '@hcloud/domain': resolve(__dirname, 'packages/domain/src'),
      '@hcloud/security': resolve(__dirname, 'packages/security/src'),
      '@hcloud/tenant-context': resolve(__dirname, 'packages/tenant-context/src'),
      '@hcloud/config': resolve(__dirname, 'packages/config/src'),
    },
  },
});
