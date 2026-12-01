import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Configuración con Dominio Oficial Propio: https://gdguhu.com
const SITE_URL = process.env.SITE_URL || 'https://gdguhu.com';
const BASE_PATH = process.env.BASE_PATH || '/';

export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
  build: {
    format: 'directory', // Genera archivos limpios como /api/badges/issuer.json directamente
    inlineStylesheets: 'always',
    assets: '_astro-ob', // Namespace dedicado para arquitectura Multi-Zone en gdguhu.com
  },
});
