# Proposal

## Why

O site atual tem SEO frágil: canonical apontando para um domínio que redireciona, sitemap com âncoras `#` e data de 2024, toda URL respondendo 200 com a home, JSON-LD com placeholders ("Universidade", "Freelancer") e email divergente, og:image com tamanho declarado errado, versão em inglês não indexável e nenhum preparo para buscadores baseados em IA. Para que recrutadores e assistentes de IA encontrem e citem Eduardo corretamente, o novo site precisa publicar metadados, dados estruturados e arquivos para IAs consistentes, gerados da mesma fonte de conteúdo.

## What Changes

- Metadados por página e idioma (title, description, canonical em `https://www.eduardodrozda.com`, hreflang com `x-default`, Open Graph e Twitter Card) e imagens de compartilhamento 1200×630 geradas no tema retrowave.
- Sitemap com todas as URLs reais dos dois idiomas, alternates hreflang e `lastModified` vindo do conteúdo; `robots.txt` liberando todos os robôs, inclusive de IA (busca e treinamento).
- JSON-LD em grafo conectado: WebSite, ProfilePage, Person (com histórico profissional, formação, certificações, idiomas e `sameAs`), projetos como CreativeWork/SoftwareApplication e BreadcrumbList nas subpáginas.
- GEO: `/llms.txt` e `/llms-full.txt` gerados do conteúdo, resumo citável e fatos-chave em texto renderizado no servidor.
- Analytics sem cookies (Vercel Web Analytics + Speed Insights) com eventos dos CTAs, sem banner de consentimento.
- Metas de desempenho, acessibilidade e SEO verificadas automaticamente no CI (Lighthouse + testes de SEO).
- Manifest e ícones válidos, `theme-color` do novo tema, verificação do Search Console/Bing por variáveis de ambiente.

## Capabilities

### New Capabilities

- `seo-metadata`: metadados de página, canonical, hreflang, imagens de compartilhamento, sitemap, robots, manifest e verificação de buscadores.
- `structured-data`: grafo JSON-LD que descreve Eduardo, o site, as páginas e os projetos, consistente com o conteúdo.
- `ai-discoverability`: política para robôs de IA e arquivos/conteúdo pensados para serem lidos e citados por modelos de linguagem.
- `site-analytics`: medição de audiência e de Web Vitals sem cookies e sem dados pessoais.
- `performance-budgets`: limites de desempenho, acessibilidade e SEO que bloqueiam o merge quando violados.

### Modified Capabilities

<!-- Nenhuma (as capacidades de nextjs-foundation e v2-site-pages ainda não foram arquivadas). -->

## Impact

- **Depende de**: `nextjs-foundation` (conteúdo, rotas) e das páginas de `v2-site-pages` para metadados por página; pode ser desenvolvida em paralelo a `v2-site-pages` após a fundação.
- **Código**: `generateMetadata` nas páginas, `app/sitemap.ts`, `app/robots.ts`, `app/manifest.ts`, rotas `llms.txt`/`llms-full.txt`, `opengraph-image` por rota, módulo de JSON-LD, workflow de CI.
- **Dependências**: `@vercel/analytics`, `@vercel/speed-insights`, `schema-dts` (tipos), `@lhci/cli`.
- **Ações manuais do usuário**: trocar no painel da Vercel o redirect `eduardodrozda.com → www` de 307 para 308; criar as propriedades no Google Search Console e Bing Webmaster e enviar o sitemap.
