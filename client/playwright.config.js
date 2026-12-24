import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'e2e',
  timeout: 120000,
  use: { baseURL: 'http://127.0.0.1:5173' },
  webServer: [
    {
      command: 'node ../server/browser-fixture.js',
      env: {
        NODE_ENV: 'test',
        CLIENT_URL: 'http://127.0.0.1:5173',
        DOTENV_CONFIG_PATH: 'missing.test.env',
      },
      url: 'http://127.0.0.1:5000/ready',
      timeout: 300000,
    },
    {
      command:
        'node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 5173 --strictPort',
      url: 'http://127.0.0.1:5173',
    },
  ],
});
