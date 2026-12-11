import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const HEX = '#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z_-])';
const FN = '\\b(?:rgba?|hsla?|oklch|oklab)\\(';
const message = 'Cor literal proibida: use um design token (classe Tailwind do tema ou var(--color-*)).';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ['app/**/*.{ts,tsx}', 'components/**/*.{ts,tsx}', 'lib/**/*.{ts,tsx}', 'content/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: `Literal[value=/${HEX}/]`, message },
        { selector: `Literal[value=/${FN}/]`, message },
        { selector: `TemplateElement[value.raw=/${HEX}/]`, message },
        { selector: `TemplateElement[value.raw=/${FN}/]`, message },
      ],
    },
  },
  globalIgnores([
    '.next/**',
    '.next-contact/**',
    '.lighthouseci/**',
    'out/**',
    'next-env.d.ts',
    'playwright-report/**',
    'test-results/**',
    'openspec/**',
    'tokens/tokens.generated.ts',
  ]),
]);
