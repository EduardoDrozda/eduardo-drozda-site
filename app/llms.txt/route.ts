import { buildLlmsTxt } from '@/lib/seo/llms';

export const dynamic = 'force-static';

/** Índice para modelos de linguagem (llmstxt.org), gerado do conteúdo no build. */
export function GET() {
  return new Response(buildLlmsTxt(), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
