// Permite rodar os .ts do projeto direto no Node (remoção de tipos nativa), resolvendo os
// imports sem extensão e o alias "@/" do tsconfig, sem depender de tsx/ts-node.
import { existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));

registerHooks({
  resolve(specifier, context, next) {
    let spec = specifier;
    if (spec.startsWith('@/')) spec = pathToFileURL(root + spec.slice(2)).href;
    const relative = spec.startsWith('.') || spec.startsWith('file:');
    if (relative && !/\.[cm]?[jt]sx?$/.test(spec)) {
      for (const ext of ['.ts', '.tsx', '/index.ts']) {
        const url = new URL(spec + ext, context.parentURL);
        if (existsSync(fileURLToPath(url))) return next(url.href, context);
      }
    }
    return next(spec, context);
  },
});
