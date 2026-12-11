# Design

## Context

- Base entregue por `nextjs-foundation`: Next.js 16 com `app/[lang]`, tokens gerados no `@theme` do Tailwind v4, conteúdo tipado com acessores por idioma e `proxy.ts` fazendo rewrite da raiz para pt-BR.
- Fonte visual: Figma `ftvK2ROPozJzuIBw7LPePw`, página "V2 — Retrowave Neon Horizon": desktop `18:54`, mobile `29:216`, menu aberto `40:391`, componentes `18:32`, notas de design e motion spec `27:200`.
- Assets disponíveis: screenshots de Recruta Simples e Jaque Rosa (repo), capturas de Orbit e IntraAct (800×500, dos sites públicos), sem imagem para o Sr. Maromba, GIF da foto `Retrato Neon VHS em Animação.gif` (412×402, 9 quadros, já com HUD "PLAY ▶ / VHS / data" desenhado; substituiu o retrato anterior a pedido do usuário) e os currículos `Eduardo_Drozda_PT_BR.pdf` e `Eduardo_Drozda_EN.pdf`.

## Goals / Non-Goals

**Goals:**
- Fidelidade ao Figma em 1440px e 390px usando apenas tokens.
- Interatividade mínima no cliente: Server Components por padrão, ilhas de cliente só onde há estado.

**Non-Goals:**
- Metadados, JSON-LD, sitemap e `llms.txt` (mudança `seo-geo`).
- Envio do formulário de contato (mudança `contact-smtp`); aqui a seção apenas reserva a área.
- Player de música e PDFs de currículo atualizados (adiados).

## Decisions

### D1. Componentes espelham os componentes do Figma
- `Button` (`primary | secondary | ghost`), `Chip` (`default | cyan | magenta`), `SectionHeader` (responsivo: título Display/Section ≥ md, Display/Section-M < md), `AiCapabilityCard`, `ExperienceItem` (rail à esquerda no mobile, coluna de período no desktop), `MetricCard`, `CodeCard`, `Terminal`, `ProjectCard` (`featured | regular`), `HighlightCard`, `Footer`.
- Um componente por padrão visual, com variações por breakpoint via CSS, em vez de componentes separados desktop/mobile (evita duplicar markup e conteúdo no HTML).

### D2. Ilhas de cliente explícitas
Somente estes componentes são `"use client"`: `NavScrollSpy` (IntersectionObserver para `aria-current`), `MobileMenu` (Dialog do Radix — a mesma primitiva do shadcn/ui — usado diretamente, sem o tema do shadcn, cujas cores literais em oklch conflitariam com os tokens: focus trap, Escape, fundo oculto; o painel com o Radix é carregado sob demanda via `next/dynamic`, com download iniciado no toque/hover/foco do botão, para manter o JS inicial da home dentro do orçamento de 170 KB do `seo-geo`), `CollapsibleGroup` (acordeão da Stack e detalhes da timeline), `CarouselIndicator`, `SceneVisibility` (pausa da cena) e `ProfileVideo` (início na viewport). Todo o resto é Server Component; os downloads de currículo são links simples.

### D3. Colapsáveis responsivos sem divergência de hidratação
- O conteúdo é sempre renderizado no HTML; o estado colapsado é um `data-collapsed` controlado pelo cliente e **só tem efeito abaixo de `md`** via CSS (`max-md:data-[collapsed=true]:hidden`). O botão de alternância só aparece abaixo de `md` e expõe `aria-expanded`/`aria-controls`.
- Alternativa descartada: `<details>` — não pode ficar sempre aberto no desktop sem JS; `matchMedia` no render — causa mismatch de hidratação.

### D4. Carrossel de IA com CSS scroll-snap
- `overflow-x: auto` + `scroll-snap-type: x mandatory`, região rotulada e focável (`role="region"`, `tabindex="0"`) para rolagem por teclado; o indicador "1/6" é atualizado por IntersectionObserver. Sem biblioteca de carrossel.

### D5. Cena retrowave em CSS + SVG inline
Camadas como irmãs absolutas dentro de `RetrowaveScene` (Server Component, `aria-hidden`):
- **Céu e vinheta**: gradientes CSS.
- **Estrelas**: um SVG com círculos gerados de forma determinística no build, em 3 grupos com atrasos diferentes animando apenas `opacity`.
- **Sol**: SVG com gradiente e `mask` de listras; o grupo de listras anima `transform: translateY` em loop.
- **Montanhas**: paths exportados do Figma como SVG inline; parallax por `animation-timeline: scroll()` como melhoria progressiva (navegadores sem suporte ficam estáticos).
- **Cidade central** (decisão posterior ao Figma, a partir de uma referência de composição do Eduardo): skyline em três camadas de silhuetas (rosada, roxa e escura) recortado contra o sol, entre as encostas das montanhas, que ficam na frente das pontas e substituem o vale. Gerado de forma determinística (`centerCityPaths`), sem janelas, com antenas e luzes piscando; mais alto no centro (até ~75% da parte visível do sol).
- **Telas largas**: montanhas e cidade usam um viewBox estendido para os lados (até 3840 px no desktop, 990 px no mobile) com o trecho central idêntico ao do Figma, então o `slice` só corta as laterais.
- **Estrelas cadentes**: três cometas retrowave no desktop e dois no mobile (rastro roxo → magenta → ciano, cabeça com halo), ~1 s visíveis por ciclo de 9/13/17 s (`meteor-cycle`); só transform/opacity.
- **Grid**: plano CSS 3D (`perspective` + `rotateX`) com linhas em `repeating-linear-gradient`; um elemento interno mais alto que o plano anima `translateY` exatamente um passo de célula por ciclo, garantindo loop sem salto.
- **Glitch e scanlines**: `opacity`/`translateX` com `steps()`; scanlines por `translateY` de um overlay maior que a área.
- **Pausa e reduced motion**: `SceneVisibility` aplica `data-paused` quando a cena sai da viewport (`animation-play-state: paused`); `@media (prefers-reduced-motion: reduce)` remove todas as animações.
- Variante `footer` (sol se pondo, horizonte, grid) e composição `mobile` (sol menor, montanhas laterais reduzidas, grid mais esparso) por props/CSS.
- Alternativas descartadas: vídeo/GIF de fundo (peso, banding de cores, sem controle de motion); canvas/WebGL (JS e custo de CPU desnecessários para um efeito que CSS resolve).

### D5b. Fade de entrada das seções
- Cabeçalhos de seção e grupos de cards (`.reveal`) entram com fade de 0,7 s e subida de 24 px, uma vez, quando cruzam ~88% da altura da tela. Hero e primeira dobra ficam de fora (LCP).
- Script inline (`lib/reveal.ts`, sem chunk de JS; a home está no limite de 170 KB) com IntersectionObserver + Web Animations. O conteúdo é visível por padrão: só o script prepara o estado invisível, então sem JS, com `prefers-reduced-motion` e em renderizadores de busca (tela alta, sem rolagem) nada fica escondido. Não altera classes do React e observa elementos novos (troca de idioma).
- Alternativa descartada: `animation-timeline: view()` (CSS puro) — o efeito acompanha a rolagem e passa despercebido, não existe no Firefox e fica preso a ancestrais com `overflow: hidden`.

### D6. Foto VHS como vídeo com imagem estática
- Fonte: `Retrato Neon VHS em Animação.gif` (versão final escolhida pelo usuário; o Figma ainda mostra o retrato anterior). Script `scripts/convert-media.sh` (ffmpeg) converte o GIF em MP4 (H.264, `yuv420p`) e WebM (VP9) e extrai o pôster (AVIF/WebP) do 1º quadro. Os arquivos convertidos são commitados.
- `<video muted loop playsInline preload="none" poster>` num card quadrado sem sobreposições (o próprio GIF já traz o HUD VHS); a reprodução começa quando o vídeo entra na viewport; com reduced motion só o pôster é exibido. Texto alternativo via `aria-label` no contêiner e legenda de localização visível abaixo do card.

### D6b. Capa decorativa para projetos sem screenshot
- `ProjectCover`: mini cena retrowave (sol + grid) em CSS com o nome do projeto, usada quando o conteúdo não tem screenshot (Sr. Maromba). Nunca uma imagem falsa de produto.
- Grade de projetos: Orbit em destaque (largura total) + 4 cards em grade 2×2 no desktop (ajuste do layout de 3 colunas do Figma para 4 projetos) e empilhados no mobile.

### D7. Rotas de projeto com segmento localizado
- Implementação em `app/[lang]/projetos/[slug]` com `generateStaticParams` sobre os slugs do conteúdo.
- O `proxy.ts` reescreve `/en/projects/<slug>` para o segmento interno e responde 308 de `/en/projetos/<slug>` para `/en/projects/<slug>`.
- Um módulo `lib/routes.ts` é o único construtor de URLs (`routes.home(lang, hash?)`, `routes.project(lang, slug)`, `routes.cv(lang)`), usado por navegação, troca de idioma, cards e, depois, pelo sitemap.

### D8. Currículo: PDF por idioma + página HTML
- Todos os CTAs de currículo (hero, nav, menu mobile, contato, página `/cv`) são `<a href={content.resumePdf(lang)} download="Eduardo_Drozda_<LANG>.pdf">` — PT baixa `Eduardo_Drozda_PT_BR.pdf`, EN baixa `Eduardo_Drozda_EN.pdf` (decisão do usuário). Rótulo "Baixar CV" / "Download CV".
- `app/[lang]/cv/page.tsx` renderiza o currículo completo a partir do conteúdo (para leitura, SEO e GEO); datas em `<time datetime="YYYY-MM">`; linkado por "Ver currículo completo" na seção Experiência e no rodapé.
- FAQ montado por funções que leem os mesmos acessores de conteúdo (nenhum número digitado no texto).
- `print.css` (via `@media print`): tema claro, uma coluna, A4, sem cena, nav ou botões — complemento, já que o PDF oficial é o arquivo fornecido.

### D10. Conteúdo de IA baseado nos currículos
- O card 04 "LLMs em produto" cita os casos reais: Scalare Orbit (LangGraph + DeepSeek), Sr. Maromba (Java/Spring Boot, microsserviços na AWS), IntraAct (agente de cadastro + OMR) e Recruta Simples (triagem de currículos com IA e bot de entrevistas).
- O card 05, antes "Observabilidade & Evals" (não comprovado), passa a "Frameworks de agentes" (LangGraph, tool calling e handoff humano), que aparece nos currículos.
- A pós-graduação em Arquitetura de Software com IA (UniPDS, em andamento) aparece na seção IA e na formação.

### D9. Verificação visual e de acessibilidade
- Playwright com screenshots em 1440×900 e 390×844 (Chromium e WebKit) para home, um projeto e o CV; baseline aprovada manualmente contra o Figma. O WebKit do Playwright não roda no ambiente local (CachyOS/Arch, sem suporte oficial), então o projeto `webkit` só é ativado no CI (Ubuntu), onde a baseline WebKit é gerada.
- `@axe-core/playwright` em todas as páginas: zero violações `serious`/`critical`.

## Risks / Trade-offs

- [Screenshots de Orbit/IntraAct e foto em baixa resolução] → aceitáveis nos tamanhos atuais; substituir por capturas ≥ 1600px e foto ≥ 800px quando disponíveis.
- [Grade 2×2 diverge do Figma (3 colunas)] → necessária para 4 projetos; mantém tokens e estilo dos cards.
- [Grid 3D e máscaras SVG com diferenças no Safari] → testes visuais também em WebKit; fallback estático aceitável.
- [Muitas animações em celulares fracos] → menos camadas no mobile, pausa fora da viewport, só `transform`/`opacity`.
- [`animation-timeline` sem suporte em parte dos navegadores] → parallax é apenas melhoria progressiva.
- [Fidelidade visual consome tempo] → priorizar tokens e layout; ajustes finos de pixel ficam como tarefas de polimento.

## Open Questions

- Screenshot e URL pública do Sr. Maromba: se existirem depois, entram só no conteúdo (a capa decorativa é substituída automaticamente).
- O Figma ainda mostra 4 projetos e as tags antigas do Intraact; atualizar o Figma é opcional e não muda a implementação.
