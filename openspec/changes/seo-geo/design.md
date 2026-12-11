# Design

## Context

- Estado atual de produção (Angular): canonical em `https://eduardodrozda.com/` enquanto a Vercel redireciona o apex para `www` com 307; sitemap com URLs `#`; qualquer caminho responde 200 com a home (inclusive `/llms.txt`); JSON-LD com placeholders e email `contato@eduardodrozda.com`; og:image de 460×460 declarada como 1200×630; GA com ID provisório; ícones do manifest inexistentes.
- A base (`nextjs-foundation`) fornece conteúdo tipado com acessores por idioma e o 404 real; `v2-site-pages` fornece as páginas e `lib/routes.ts`, único construtor de URLs.

## Goals / Non-Goals

**Goals:**
- Todos os artefatos de SEO/GEO gerados do conteúdo, no build, sem texto duplicado à mão.
- Verificação automática no CI de tudo que for verificável (metadados, JSON-LD, sitemap, robots, llms, budgets).

**Non-Goals:**
- Blog ou conteúdo editorial novo para ranquear.
- Backlinks, campanhas ou configuração de contas externas (apenas instruções para o usuário).
- Versões `.md` por página além de `llms-full.txt` (pode vir depois).

## Decisions

### D1. Metadata API do Next com uma fábrica única
- `lib/seo/metadata.ts` expõe `buildMetadata({ lang, page, slug? })`, usada por `generateMetadata` de cada página. Ela define `metadataBase` (`https://www.eduardodrozda.com`), `title`, `description`, `alternates.canonical`, `alternates.languages` (`pt-BR`, `en`, `x-default` → PT), `openGraph`, `twitter`, `robots` e `verification` (de `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`).
- URLs sempre via `lib/routes.ts` com host absoluto; nenhum caminho literal nas páginas.

### D2. Imagens de compartilhamento com `next/og`
- `opengraph-image.tsx` por segmento (home, cv, projeto) gera PNG 1200×630 no tema v2 (sol listrado, grid, nome em VCR OSD Mono, título da página), usando os valores de `tokens.generated.ts` e as fontes locais. `twitter-image` reaproveita o mesmo gerador.
- Gerado estaticamente no build (sem parâmetros dinâmicos além do slug conhecido).

### D3. Sitemap, robots e manifest pelas convenções do App Router
- `app/sitemap.ts`: percorre `routes` × idiomas, com `alternates.languages` e `lastModified` = `content.meta.updatedAt` (data editada junto com o conteúdo, não a data do build, para não sinalizar mudanças falsas).
- `app/robots.ts`: `User-agent: *` com `Allow: /`, mais blocos explícitos `Allow: /` para os agentes de IA listados no spec, e a linha `Sitemap`.
- `app/manifest.ts`: nome, `theme_color`/`background_color` de `bg/void`, ícones gerados a partir de um SVG do logo (192, 512, maskable, apple-touch 180, favicon).

### D4. JSON-LD tipado e montado do conteúdo
- `lib/seo/jsonld.ts` com builders tipados por `schema-dts`: `website()`, `person(lang)`, `profilePage(lang, page)`, `project(lang, slug)`, `breadcrumbs(...)`, combinados por página num único `@graph` renderizado por um Server Component `<JsonLd>`.
- `@id` fixos: `/#website`, `/#person`, `/#profile`, `/projetos/<slug>#project`.
- Histórico profissional via padrão Role do schema.org: `alumniOf: [{ "@type": "OrganizationRole", "alumniOf": { "@type": "Organization", name }, roleName, startDate, endDate }]` (todas as experiências são passadas). Formação como `alumniOf` `CollegeOrUniversity` (Unicesumar); certificações como `hasCredential` (`EducationalOccupationalCredential`).
- Projetos: Scalare Orbit, Recruta Simples (`BusinessApplication`), IntraAct Brasil (`EducationalApplication`) e Sr. Maromba (`HealthApplication`, sem `url` por não ter endereço público) como `SoftwareApplication`, Jaque Rosa como `WebSite`; todos com `creator` → `/#person`.
- Formação: `alumniOf` UniCesumar e a pós da UniPDS como `EducationalOccupationalCredential` em andamento (sem `dateCreated`); telefone nunca é emitido.
- Escape seguro de `<` no JSON serializado para evitar quebra do `<script>`.

### D5. llms.txt e llms-full.txt como Route Handlers estáticos
- `app/llms.txt/route.ts` e `app/llms-full.txt/route.ts` com `export const dynamic = 'force-static'`, respondendo `text/markdown; charset=utf-8` e montando o Markdown a partir dos acessores de conteúdo.
- `llms.txt` em inglês (língua franca dos modelos), com links para as páginas PT e EN e para os PDFs de currículo dos dois idiomas; `llms-full.txt` com o perfil completo em inglês seguido de português.
- Alternativa: arquivos estáticos em `public/` — divergiriam do conteúdo.

### D6. Analytics
- `@vercel/analytics` e `@vercel/speed-insights` no layout raiz, renderizados só quando o build roda na Vercel (`process.env.VERCEL`): fora dela os scripts `/_vercel/*` não existem e o 404 afetaria o Lighthouse do CI.
- Eventos por delegação: um único listener de cliques (`AnalyticsListener`) lê `data-track="<evento>"` dos CTAs; nomes fora da lista fechada são ignorados.
- `lib/analytics.ts` com `track(event, { lang, path })` e uma lista fechada de eventos (`projects_view`, `cv_open`, `github_open`, `linkedin_open`, `project_live_open`, `lang_switch`, `contact_success`) para impedir propriedades arbitrárias.
- Remove o GA4 provisório. Alternativa GA4: exigiria banner de consentimento (LGPD).

### D7. Verificação no CI
- GitHub Actions: `lint → typecheck → tokens:check → test → build → e2e (inclui testes de SEO) → lhci`.
- Testes de SEO (Playwright sobre o build): status 200/404/308, `title`/`description` únicos e nos limites, canonical, reciprocidade de hreflang, JSON-LD (parse, `@id` resolvidos, campos obrigatórios, ausência de placeholders), sitemap (URLs, sem `#`), robots (agentes de IA), `llms.txt` (content-type e cabeçalho), manifest (ícones 200).
- Lighthouse CI (`@lhci/cli`) com `assert` nos limites do spec para home, um projeto e `/cv` nos dois idiomas, rodando contra `next start`; budget de payload por asserções `resource-summary:*` do LHCI restritas à home (o `budget.json` foi removido do Lighthouse 12+).
- Baselines visuais: um navegador sem baseline commitada é pulado no CI com aviso; o `workflow_dispatch` com `update_snapshots` gera as baselines no ambiente do CI (WebKit e, se preciso, Chromium do Ubuntu) como artefato para revisão e commit.
- O bloqueio de merge exige proteção de branch no GitHub com os checks obrigatórios (configuração do usuário).

## Risks / Trade-offs

- [307 apex → www continua até o usuário ajustar a Vercel] → a canonical em `www` já resolve a consolidação; o ajuste para 308 é um passo manual do Migration Plan.
- [Lighthouse instável no CI] → 3 execuções por URL e asserção na mediana.
- [Robôs de IA ignorarem `llms.txt`] → o conteúdo citável também está no HTML renderizado e no JSON-LD; `llms.txt` é complementar.
- [Liberar robôs de treinamento] → decisão explícita do usuário para maximizar visibilidade; reversível alterando `robots.ts`.

## Migration Plan

1. Publicar o novo site (merge de `feat/nextjs-v2`).
2. Usuário: na Vercel, Settings → Domains → `eduardodrozda.com` → redirecionar para `www` com **308**.
3. Usuário: verificar a propriedade `https://www.eduardodrozda.com` no Search Console e no Bing (variáveis de ambiente de verificação) e enviar `sitemap.xml`.
4. Usuário: ativar Web Analytics e Speed Insights no projeto da Vercel.
5. Usuário: proteger a branch `main` exigindo os checks do CI.
6. Acompanhar indexação e Web Vitals por 28 dias; rollback = promover o deployment anterior.
