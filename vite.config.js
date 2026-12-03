import { defineConfig } from 'vite';
import { resolve } from 'path';

// İstemci client/ klasöründe; ortak oyun mantığı shared/ klasöründe (ileride sunucu da kullanacak).
export default defineConfig({
  root: 'client',
  publicDir: 'public',
  server: { port: 5173, fs: { allow: ['..'] } },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'client/index.html'),
        onizleme: resolve(__dirname, 'client/onizleme.html')
      }
    }
  }
});
