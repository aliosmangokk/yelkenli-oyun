import { defineConfig } from 'vite';

// İstemci client/ klasöründe; ortak oyun mantığı shared/ klasöründe (ileride sunucu da kullanacak).
export default defineConfig({
  root: 'client',
  publicDir: 'public',
  server: { port: 5173, fs: { allow: ['..'] } },
  build: { outDir: '../dist', emptyOutDir: true }
});
