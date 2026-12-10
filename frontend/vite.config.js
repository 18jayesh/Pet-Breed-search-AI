import os from 'node:os';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Keep Vite cache outside OneDrive-synced folders to prevent Windows EPERM rmdir locks
  cacheDir: path.join(os.tmpdir(), 'wimpb-vite-cache'),
});
