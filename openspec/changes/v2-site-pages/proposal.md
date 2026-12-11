# Proposal

## Why

Com a base Next.js pronta (`nextjs-foundation`), falta construir o que o visitante vê: o design v2 "Retrowave Neon Horizon" aprovado no Figma, com o fundo retrowave animado que era a ideia original, as seções atualizadas (incluindo a nova seção de IA) e páginas próprias para projetos e currículo, que dão ao site mais URLs indexáveis e citáveis.

## What Changes

- Implementar a home v2 em pt-BR e en: hero com cena retrowave, ticker de tecnologias, Sobre (foto VHS animada, bio, 3 métricas iguais, card de código), IA (terminal, pipeline human-in-the-loop, 6 competências), Stack (6 categorias, Azure incluso), Projetos & Cases (Orbit em destaque + 4 projetos + destaques de carreira), Experiência (6 empresas com detalhes, educação, certificações), Contato (informações + área do formulário) e rodapé com pôr do sol.
- Implementar o fundo retrowave em camadas (céu, estrelas, sol listrado, montanhas wireframe, grid em perspectiva, VHS), animado, com respeito a `prefers-reduced-motion` e pausa fora da tela.
- Criar páginas de projeto (`/projetos/<slug>` e `/en/projects/<slug>`) com a autoria "arquitetei e desenvolvi de ponta a ponta" quando aplicável.
- Fazer os CTAs de currículo baixarem o PDF do idioma atual (`Eduardo_Drozda_PT_BR.pdf` em pt-BR, `Eduardo_Drozda_EN.pdf` em en).
- Criar a página de currículo em HTML (`/cv` e `/en/cv`) para leitura e indexação, com o mesmo download do PDF do idioma.
- Incluir o projeto Sr. Maromba (5 projetos no total) e usar o GIF "Retrato Neon com Glitch VHS Retro" como foto.
- Implementar navegação: barra glass no desktop, menu em tela cheia no mobile (estado "Menu aberto" do Figma), âncoras com destaque da seção ativa e troca de idioma.
- Adaptações mobile do Figma: Stack em acordeão, competências de IA em carrossel com scroll-snap, timeline com detalhes progressivos.

## Capabilities

### New Capabilities

- `home-page`: conteúdo, ordem e comportamento das seções da home v2 em desktop e mobile.
- `project-pages`: páginas individuais de projeto, com URL própria por idioma.
- `resume-page`: currículo completo em HTML, legível por pessoas, robôs e impressão.
- `retrowave-background`: cena de fundo retrowave em camadas e suas regras de animação, acessibilidade e desempenho.
- `site-navigation`: navegação principal, menu mobile, âncoras de seção e acessibilidade de navegação.

### Modified Capabilities

<!-- Nenhuma. -->

## Impact

- **Depende de**: `nextjs-foundation` (tokens, conteúdo, rotas). O formulário em si é entregue por `contact-smtp`; aqui a seção de contato só reserva a área e mostra as informações.
- **Código**: novos componentes (Button, Chip, SectionHeader, cards, Timeline, Accordion, Carousel, RetrowaveScene, Nav, MobileMenu, Footer) e páginas `app/[lang]/page.tsx`, `projetos/[slug]`, `cv`.
- **Assets**: conversão da foto VHS (GIF) para MP4/WebM + imagem estática; SVGs das montanhas exportados do Figma; screenshots de projetos (Orbit e Intraact capturados dos sites públicos, em baixa resolução).
- **Dependências**: shadcn/ui (Sheet/Dialog para o menu mobile).
