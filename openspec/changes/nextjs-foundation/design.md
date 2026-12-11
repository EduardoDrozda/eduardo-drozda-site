# Design

## Context

- Hoje: Angular 20 com SSR/prerender (Express), i18n carregado via `HttpClient` a partir de `public/i18n/*.json` numa única URL, SEO imperativo (`SEOService`), Font Awesome e paleta verde. Hospedado na Vercel (`www.eduardodrozda.com`, apex redireciona para www).
- O design v2 está no Figma (`ftvK2ROPozJzuIBw7LPePw`, página "V2 — Retrowave Neon Horizon"): coleção de variáveis `Retrowave v2` (14 cores), 17 estilos de texto e componentes base (Button, Chip, Section Header, AI Capability Card, Experience Item, variantes mobile).
- O conteúdo de referência são os currículos `Eduardo_Drozda_PT_BR.pdf` e `Eduardo_Drozda_EN_.pdf` (dez/2026, mais recentes), complementados pelo Profile.pdf (LinkedIn) e pelo que já foi validado no Figma. Os currículos têm títulos diferentes por idioma (PT: "Desenvolvedor Full Stack Sênior | .NET, C# e Angular"; EN: "Senior Full-Stack Software Engineer | Java, Spring Boot and Angular") e o site segue cada um no seu idioma. Ver proposal.md para a motivação.

## Goals / Non-Goals

**Goals:**
- Uma base Next.js pronta para as mudanças `v2-site-pages`, `seo-geo` e `contact-smtp`, com tokens, conteúdo e rotas definidos uma única vez.
- Páginas geradas estaticamente no build; nenhuma rota de conteúdo depende de dados em tempo de requisição.

**Non-Goals:**
- Implementar as seções visuais do v2, metadados de SEO/GEO ou o envio de email (mudanças seguintes).
- Sincronização automática tokens → Figma (pode vir depois; aqui o JSON é a fonte da verdade).
- Gerar os PDFs de currículo a partir do conteúdo (os PDFs são fornecidos prontos pelo usuário, um por idioma).
- Publicar o telefone que consta nos PDFs: ele fica apenas dentro dos arquivos fornecidos, nunca no conteúdo, no HTML ou nos dados estruturados.

## Decisions

### D1. Next.js 16 App Router, substituindo o Angular no mesmo repositório
- Migração por substituição numa branch (`feat/nextjs-v2`), preservando o histórico git e o projeto existente na Vercel (preview por branch, produção ao fazer merge).
- Alternativa descartada: repositório novo — perderia histórico e configuração de domínio; coexistência Angular+Next — complexidade sem benefício para um site de uma pessoa.
- Gerenciador de pacotes: npm (lockfile já existe). Node ≥ 20.9 declarado em `engines`.

### D2. Idioma como segmento `[lang]` com reescrita para a raiz
- Árvore única `app/[lang]/...` com `generateStaticParams` para `pt-BR` e `en` e `dynamicParams = false` (outros valores → 404).
- O `proxy.ts` (antigo middleware) **reescreve** (rewrite, não redirect) caminhos sem prefixo para `/pt-BR/...`, então `/` e `/cv` servem PT sem prefixo visível; `/pt-BR/...` explícito recebe 308 para a versão sem prefixo; `/en/...` passa direto.
- `app/[lang]/layout.tsx` é o root layout, o que permite `<html lang>` correto por idioma.
- Alternativas: duas árvores (`(pt)` e `en/`) duplicariam páginas; next-intl traria roteamento pronto, mas o site tem poucos textos de UI e o conteúdo tipado já resolve tradução (decisão confirmada com o usuário).

### D3. Conteúdo tipado em TypeScript como fonte única
- `content/` com módulos por domínio (`profile`, `metrics`, `experience`, `projects`, `skills`, `ai`, `education`, `certifications`, `ui`).
- Campos traduzíveis usam `Localized<T> = { 'pt-BR': T; en: T }`: a paridade de idiomas é garantida pelo compilador, e um teste percorre o conteúdo para pegar strings vazias.
- Acessores puros (`getProfile(lang)`, `getProjects(lang)`…) são a única forma de leitura; UI, JSON-LD, `llms.txt` e sitemap (mudanças seguintes) consomem esses acessores.
- Alternativas: MDX/CMS — overhead desnecessário; JSON puro — perde tipagem e checagem de paridade.

### D4. Tokens em DTCG → Style Dictionary → Tailwind v4 `@theme`
- Fonte: `tokens/retrowave.tokens.json` (DTCG: `$type`, `$value`), semeado com os valores do Figma e completado com:
  - `spacing`: escala base 4 (4…160) usada nos frames;
  - `radius`: `sm 6`, `md 10`, `lg 14`, `xl 18`, `2xl 20`, `pill 999`;
  - `shadow`: glows neon (magenta, cyan, purple, sun) em 3 intensidades e o glow de texto do nome (chromatic aberration);
  - `motion`: durações e easings da motion spec do Figma (grid 1.2s linear, listras do sol 4s, estrelas 2–5s, glitch 80ms, ticker 40s, pulse 1.6s);
  - `breakpoint`: `sm 390`, `md 768`, `lg 1024`, `xl 1440`.
- Style Dictionary v4 gera `styles/tokens.generated.css` contendo um bloco `@theme` (namespaces `--color-*`, `--font-*`, `--text-*`, `--radius-*`, `--shadow-*`, `--ease-*`, `--breakpoint-*`) e `tokens/tokens.generated.ts` para uso em TS (ex.: OG images).
- Script `tokens:build` + checagem `tokens:check` (gera em memória e compara com o arquivo commitado).
- Alternativa: script próprio — menor, mas Style Dictionary já suporta DTCG e transforms; CSS Modules sem Tailwind — mais código por componente.

### D5. Fontes e ícones
- Títulos e logo: VCR OSD Mono (Riciery Leal, dafont, "100% free"), servida pelo site via `next/font/local` (WOFF2 de 18 KB, peso único), token `font.family.title`. Decisão do Eduardo após a implementação; substitui a Orbitron do Figma nos títulos.
- `next/font/google` para Orbitron (900, só os números das métricas, token `font.family.display`), Space Grotesk (400, 500, 700) e Source Code Pro (400, 500, 600), subsets `latin` e `latin-ext` (acentos), `display: swap`, expostas como CSS variables referenciadas pelos tokens de família.
- `lucide-react` substitui o Font Awesome; shadcn/ui só será adicionado pelas mudanças que precisarem (menu mobile, formulário).

### D6. Qualidade
- TypeScript `strict`, ESLint (config Next) e Prettier (config existente, sem o override de HTML do Angular).
- Vitest + Testing Library para unidades e componentes; Playwright para e2e de rotas (status, `lang`, redirects).
- Regra de lint para impedir cores literais fora dos arquivos de tokens.

## Risks / Trade-offs

- [Rewrite no proxy afeta a geração estática] → cobrir com testes e2e que conferem status, `lang` e ausência de redirect em `/`, `/en`, `/cv`; o proxy só faz rewrite de caminhos sem extensão de arquivo.
- [Links antigos de PDF com espaço no nome espalhados por aí (LinkedIn, emails)] → `redirects()` no `next.config.ts` com `permanent: true` (308) das URLs antigas para os PDFs novos do mesmo idioma; o teste e2e usa as URLs codificadas.
- [Telefone dentro dos PDFs] → decisão do usuário ao publicar os PDFs; o telefone não entra no conteúdo, no HTML, no JSON-LD nem no `llms*.txt`.
- [Tokens divergirem do Figma com o tempo] → nomes iguais aos do Figma e `tokens:check` no CI; sincronização bidirecional fica para uma mudança futura.
- [Big bang da migração] → todo o trabalho acontece em branch com preview da Vercel; o merge só ocorre depois de `v2-site-pages` e `seo-geo` estarem prontos, para não publicar uma base sem páginas.

## Migration Plan

1. Branch `feat/nextjs-v2`; remover Angular e criar a estrutura Next.
2. Configurar a Vercel para o preset Next.js (detectado automaticamente) e validar o preview da branch.
3. Publicar em produção apenas quando as mudanças dependentes estiverem concluídas.
4. Rollback: promover o deployment Angular anterior na Vercel (instantâneo).
