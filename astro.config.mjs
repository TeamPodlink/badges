import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://badges.podlink.com',
  base: '',
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: ['react', 'react-dom/client', 'lucide-react', '@podlink/icons'],
    },
  },
  build: {
    assets: '_assets',
    format: 'file',
  },
});
