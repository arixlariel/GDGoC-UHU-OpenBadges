#!/usr/bin/env node
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = resolve(__dirname, '..');

const GATEWAY_REPO = process.env.GATEWAY_SHELL_REPO || 'arixlariel/GDGoC-UHU-Gateway';
const GATEWAY_REF = process.env.GATEWAY_SHELL_REF || 'main';
const FORCE_REMOTE = process.env.FORCE_REMOTE_SHELL === '1';

const SHARED_FILES = [
  'src/components/Header.astro',
  'src/components/Footer.astro',
  'src/layouts/BaseLayout.astro',
  'src/styles/global.css',
];

function resolveLocalGatewayDir() {
  if (FORCE_REMOTE) return null;
  const candidates = [
    process.env.GATEWAY_SHELL_DIR,
    resolve(PROJECT_ROOT, '..', 'Gateway'),
    resolve(PROJECT_ROOT, '..', 'GDGoC-UHU-Gateway'),
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (SHARED_FILES.every((rel) => existsSync(resolve(candidate, rel)))) {
      return candidate;
    }
  }
  return null;
}

async function fetchWithRetry(url, attempts = 3) {
  let lastErr;
  for (let i = 1; i <= attempts; i++) {
    try {
      const res = await fetch(url, {
        headers: {
          Accept: 'text/plain',
          'User-Agent': 'gdgoc-uhu-openbadges-shell-sync',
        },
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} al descargar ${url}`);
      }
      const text = await res.text();
      if (!text.trim()) {
        throw new Error(`Respuesta vacía al descargar ${url}`);
      }
      return text;
    } catch (err) {
      lastErr = err;
      if (i < attempts) {
        await new Promise((r) => setTimeout(r, 750 * i));
      }
    }
  }
  throw lastErr;
}

async function main() {
  const localDir = resolveLocalGatewayDir();

  if (localDir) {
    for (const rel of SHARED_FILES) {
      const src = resolve(localDir, rel);
      const dest = resolve(PROJECT_ROOT, rel);
      mkdirSync(dirname(dest), { recursive: true });
      copyFileSync(src, dest);
    }
    console.log(`[sync-shell] OK: ${SHARED_FILES.length} archivos sincronizados desde copia local (${localDir})`);
    return;
  }

  const baseRawUrl = `https://raw.githubusercontent.com/${GATEWAY_REPO}/${GATEWAY_REF}`;
  await Promise.all(
    SHARED_FILES.map(async (rel) => {
      const url = `${baseRawUrl}/${rel}`;
      const content = await fetchWithRetry(url);
      const dest = resolve(PROJECT_ROOT, rel);
      mkdirSync(dirname(dest), { recursive: true });
      writeFileSync(dest, content, 'utf8');
    }),
  );

  console.log(`[sync-shell] OK: ${SHARED_FILES.length} archivos sincronizados desde ${GATEWAY_REPO}@${GATEWAY_REF}`);
}

main().catch((err) => {
  console.error('[sync-shell] ERROR:', err?.message || err);
  process.exit(1);
});
