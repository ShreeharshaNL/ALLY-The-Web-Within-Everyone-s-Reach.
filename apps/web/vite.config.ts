import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@relay/shared-types': resolve(__dirname, '../../packages/shared-types/src/index.ts'),
      '@relay/shared-utils': resolve(__dirname, '../../packages/shared-utils/src/index.ts'),
    },
  },
  server: {
    port: 5173,
    host: true
  }
});
