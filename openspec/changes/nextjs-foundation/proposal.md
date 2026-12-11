# Proposal

## Why

O portfólio atual é uma aplicação Angular 20 com o visual antigo (verde "matrix"), conteúdo desatualizado e internacionalização carregada no navegador numa única URL, o que impede a indexação da versão em inglês. O redesign v2 "Retrowave Neon Horizon" (Figma) e as exigências de SEO/GEO pedem uma base nova: Next.js com renderização estática, idiomas em URLs próprias, design tokens derivados do Figma e uma fonte única de conteúdo que alimente UI, dados estruturados e arquivos para IAs.

## What Changes

- **BREAKING**: substituir a aplicação Angular (SSR com Express) por uma aplicação Next.js 16 (App Router) no mesmo repositório; o build, os scripts e a estrutura de pastas mudam por completo.
- Criar os design tokens do v2 a partir da coleção `Retrowave v2` e dos estilos de texto do Figma, completando o que o Figma ainda não tem como variável (espaçamento, raios, glows, motion, breakpoints).
- Criar uma camada de conteúdo tipada e bilíngue (pt-BR e en) com perfil, experiências (conforme os currículos PT/EN de dez/2026 e o Profile.pdf, sem Mottu e Gwcloud), projetos (Scalare Orbit, Sr. Maromba, IntraAct Brasil, Recruta Simples, Jaque Rosa), skills, competências de IA, formação (incluindo a pós-graduação em andamento) e certificações.
- Publicar os novos currículos em PDF por idioma (`Eduardo_Drozda_PT_BR.pdf` e `Eduardo_Drozda_EN.pdf`) e redirecionar os PDFs antigos para a versão nova do mesmo idioma.
- Estabelecer o roteamento por idioma: `/` em pt-BR e `/en` em inglês, sem redirecionamento automático por idioma do navegador, com 404 real para rotas inexistentes.
- Manter acessíveis os arquivos públicos já publicados (`/images/*`, favicon) e os links antigos de PDF (via redirecionamento).
- Remover a dependência do Font Awesome e dos serviços Angular (tradução via HTTP, SEO imperativo, analytics com ID provisório, formulário simulado).

## Capabilities

### New Capabilities

- `design-tokens`: tokens de cor, tipografia, espaçamento, raio, efeitos, motion e breakpoints do tema Retrowave v2, com uma fonte única e saída consumível pela camada de estilos.
- `site-content`: fonte única, tipada e bilíngue dos fatos do portfólio (perfil, experiências, projetos, skills, IA, educação, certificações) usada por todas as superfícies do site.
- `site-routing`: estrutura de URLs por idioma, troca de idioma, tratamento de rotas inexistentes e compatibilidade com caminhos públicos legados.

### Modified Capabilities

<!-- Nenhuma: o projeto ainda não tem specs em openspec/specs/. -->

## Impact

- **Código**: remove `src/` (Angular), `angular.json`, `tsconfig.*` do Angular, Karma/Jasmine; adiciona a estrutura Next.js (`app/`, `components/`, `content/`, `tokens/`, `lib/`), Tailwind v4, Vitest e Playwright.
- **Dependências**: sai `@angular/*`, `express`, `rxjs`, `@fortawesome/fontawesome-free`; entram `next`, `react`, `react-dom`, `tailwindcss`, `lucide-react`, ferramenta de build de tokens e ferramentas de teste.
- **Infra**: o projeto na Vercel passa a ser detectado como Next.js; requer Node ≥ 20.9.
- **Mudanças dependentes**: `v2-site-pages`, `seo-geo` e `contact-smtp` se apoiam nesta base e só começam depois dela.
