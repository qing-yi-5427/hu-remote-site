import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';

const temporary = await mkdtemp(join(process.cwd(), 'node_modules', '.hu-render-'));
try {
  await build({
    configFile: false,
    plugins: [react()],
    logLevel: 'warn',
    build: {
      ssr: 'src/prerender.jsx',
      outDir: temporary,
      rollupOptions: { output: { entryFileNames: 'render.mjs' } },
    },
  });
  const { renderPage } = await import(pathToFileURL(join(temporary, 'render.mjs')));
  const html = await readFile('dist/index.html', 'utf8');
  const placeholder = '<div id="root"></div>';
  if (!html.includes(placeholder)) throw new Error('Missing static root');
  const contents = html.replace(placeholder, () => '<div id="root">' + renderPage() + '</div>');
  await writeFile('dist/index.html', contents);
} finally {
  await rm(temporary, { recursive: true, force: true });
}
