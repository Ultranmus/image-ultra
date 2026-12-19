import { readdirSync } from 'node:fs';
import { defineConfig } from 'tsup';

// tsup's dts step sets `baseUrl`, which TS 6 flags as deprecated.
const dtsCompilerOptions = { ignoreDeprecations: '6.0' };

// Built-in languages: one file each (`src/locales/<code>.ts` → `@image-ultra/react/locales/<code>`),
// so an app's bundle holds only the languages it imports (DECISIONS #115).
const locales = Object.fromEntries(
  readdirSync('src/locales')
    .filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
    .map((file) => {
      const code = file.slice(0, -'.ts'.length);
      return [`locales/${code}`, `src/locales/${file}`];
    }),
);

export default defineConfig([
  {
    entry: ['src/index.ts'],
    format: ['esm', 'cjs'],
    dts: false,
    sourcemap: true,
    clean: true,
    target: 'es2022',
    external: ['react', 'react-dom', 'react/jsx-runtime'],
    // Every export is interactive, so mark the whole bundle as a Client Component for Next.js.
    banner: { js: "'use client';" },
  },
  {
    // Plain data with no `'use client'`: a Server Component can import a language and pass it on.
    entry: locales,
    format: ['esm', 'cjs'],
    dts: false,
    sourcemap: true,
    target: 'es2022',
    // Keep letters as written (UTF-8): escaping every non-ASCII letter as \uXXXX roughly doubles CJK.
    esbuildOptions(options) {
      options.charset = 'utf8';
    },
  },
  {
    // Types for every entry in one pass, so `Labels` lives in one shared declaration file.
    entry: { index: 'src/index.ts', ...locales },
    format: ['esm', 'cjs'],
    dts: { only: true, compilerOptions: dtsCompilerOptions },
    external: ['react', 'react-dom', 'react/jsx-runtime'],
  },
  {
    entry: { styles: 'src/styles/index.css' },
    // Keep modern CSS (layers, container queries, nesting) as authored.
    target: 'esnext',
  },
]);
