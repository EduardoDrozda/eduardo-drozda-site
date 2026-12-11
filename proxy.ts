import { NextResponse, type NextRequest } from 'next/server';
import { resolvePublicPath } from '@/lib/routes';

/**
 * pt-BR é servido sem prefixo (rewrite para o segmento interno [lang]);
 * nunca redireciona por Accept-Language, cookie ou geolocalização.
 */
export function proxy(request: NextRequest) {
  const decision = resolvePublicPath(request.nextUrl.pathname);
  if (decision.type === 'next') return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = decision.to;
  return decision.type === 'redirect' ? NextResponse.redirect(url, 308) : NextResponse.rewrite(url);
}

export const config = {
  // Ignora assets internos e qualquer arquivo com extensão (imagens, PDFs, favicon, txt...).
  matcher: ['/((?!_next/|api/|.*\\..*).*)'],
};
