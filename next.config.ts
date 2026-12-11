import path from 'node:path';
import type { NextConfig } from 'next';

const projectRoot = path.resolve(process.cwd());
const isProduction = process.env.NODE_ENV === 'production';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Build alternativo para o e2e do formulário de contato (ver scripts/build-contact-e2e.mjs).
  distDir: process.env.NEXT_DIST_DIR || '.next',
  poweredByHeader: false,
  // Páginas *.dev.tsx (catálogo interno) só existem fora do build de produção.
  pageExtensions: isProduction ? ['tsx', 'ts'] : ['dev.tsx', 'tsx', 'ts'],
  // Há um package-lock.json solto na home do usuário; fixa a raiz no repositório.
  turbopack: { root: projectRoot },
  outputFileTracingRoot: projectRoot,
  // Raiz com segmento dinâmico ([lang]) -> 404 global para caminhos sem rota.
  experimental: { globalNotFound: true },
  async redirects() {
    return [
      // Links antigos dos currículos (ainda circulam em LinkedIn/emails) -> PDFs novos do mesmo idioma.
      {
        source: '/files/Curriculo%20Eduardo%20Fullstack%20-%20PT.pdf',
        destination: '/files/Eduardo_Drozda_PT_BR.pdf',
        permanent: true,
      },
      {
        source: '/files/Curriculo%20Eduardo%20Drozda%20International%20-%20En.pdf',
        destination: '/files/Eduardo_Drozda_EN.pdf',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
