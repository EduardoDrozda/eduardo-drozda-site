import { buildLlmsFullTxt } from '@/lib/seo/llms';

export const dynamic = 'force-static';

/** Perfil completo em Markdown (EN + PT-BR), gerado do conteúdo no build. */
export function GET() {
  return new Response(buildLlmsFullTxt(), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
