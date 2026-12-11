# Tasks

## 1. Componentes base

- [x] 1.1 Implementar `Button` (primary/secondary/ghost) e `Chip` (default/cyan/magenta) só com tokens; verificar com testes de componente as variantes e o foco visível
- [x] 1.2 Implementar `SectionHeader` responsivo (desktop/mobile); verificar com teste que título, rótulo e descrição opcional renderizam e que o título quebra linha em 390px
- [x] 1.3 Criar `lib/routes.ts` (home com hash, projeto, cv por idioma); verificar com testes unitários todas as URLs em pt-BR e en
- [x] 1.4 Criar a página de catálogo interno de componentes (rota só em desenvolvimento) para conferência contra o frame de componentes do Figma; verificar que não é gerada no build de produção

## 2. Cena retrowave

- [x] 2.1 Exportar do Figma os SVGs de montanhas (desktop e mobile) e gerar as estrelas de forma determinística; verificar que os SVGs ficam inline e sem `id` duplicado
- [x] 2.2 Implementar `RetrowaveScene` com todas as camadas estáticas (variantes hero desktop, hero mobile e footer) com `aria-hidden`; verificar visualmente contra os frames do Figma em 1440 e 390
- [x] 2.3 Implementar as animações (grid, listras do sol, estrelas, glitch, scanlines) usando os tokens de motion e apenas transform/opacity; verificar que o loop do grid não tem salto (inspeção em gravação de tela)
- [x] 2.4 Implementar `SceneVisibility` (pausa fora da viewport) e o bloco de reduced motion; verificar com e2e que `prefers-reduced-motion: reduce` deixa todas as animações em `none` e que a cena pausa ao rolar
- [x] 2.5 Medir com Lighthouse local que o LCP da home é o texto do hero e que o CLS da cena é 0

## 3. Navegação

- [x] 3.1 Implementar a barra de navegação (logo, links, badge "Novo", troca de idioma, CTA do CV) e o skip link; verificar com e2e o skip link e os links de seção a partir de uma subpágina
- [x] 3.2 Implementar `NavScrollSpy` com `aria-current="location"`; verificar com e2e que nada fica ativo no hero e que só "Experiência" fica ativo na seção correspondente
- [x] 3.3 Implementar o menu mobile (Dialog/Sheet do shadcn/ui) conforme o frame "Menu aberto"; verificar com e2e abertura, foco, Escape, retorno de foco e alvos ≥ 44px
- [x] 3.4 Implementar a rolagem suave com offset da nav e salto instantâneo com reduced motion; verificar que o título de `#projetos` fica visível abaixo da nav

## 4. Home

- [x] 4.1 Hero (h1 em texto, headline, badge, resumo, CTAs, versão mobile) e ticker de tecnologias (pausa no hover, estático com reduced motion); verificar com teste sem JS que o h1 e o resumo estão no HTML e que existe um único h1
- [x] 4.2 Converter `Retrato Neon com Glitch VHS Retro.gif` com `scripts/convert-media.sh` (MP4, WebM, pôster do 1º quadro) e implementar `ProfileVideo` em card quadrado sem sobreposições, com início na viewport; verificar o pôster com reduced motion e o texto alternativo
- [x] 4.3 Seção Sobre (bio, 3 `MetricCard` iguais, `CodeCard`, citação); verificar com teste e2e que os três cards têm a mesma largura e altura em 1440 e 390
- [x] 4.4 Seção IA (terminal, pipeline com checkpoints humanos destacados, 6 cards em grade no desktop e carrossel scroll-snap no mobile, princípios); verificar com e2e o carrossel por teclado e o indicador de posição
- [x] 4.5 Seção Stack (grade no desktop, acordeão `CollapsibleGroup` no mobile com Front-end aberto, Azure em Cloud & DevOps); verificar com e2e `aria-expanded` e que no desktop todo o conteúdo fica visível
- [x] 4.6 Seção Projetos & Cases (Orbit em destaque, Sr. Maromba, IntraAct, Recruta Simples e Jaque Rosa em grade 2×2, 3 destaques de carreira) com `ProjectCover` para projetos sem screenshot e links para as páginas de projeto; verificar com e2e a navegação para `/projetos/scalare-orbit` e `/en/projects/scalare-orbit` e a capa do Sr. Maromba
- [x] 4.7 Seção Experiência (timeline com 6 itens, educação, certificações; detalhes progressivos no mobile); verificar com e2e que no mobile só os 3 primeiros mostram destaques até acionar "Ver detalhes de todas"
- [x] 4.8 Seção Contato (email `mailto:`, local, idiomas, status, ações) com a área reservada ao formulário e o rodapé com a cena de pôr do sol; verificar o `mailto:` e os links externos com `rel="noopener noreferrer"`

## 5. Páginas de projeto

- [x] 5.1 Implementar `app/[lang]/projetos/[slug]` com `generateStaticParams` e o mapeamento `/en/projects` no `proxy.ts` (rewrite + 308 do segmento não localizado); verificar com e2e 200 nos slugs conhecidos, 404 em slug inexistente e 308 de `/en/projetos/x`
- [x] 5.2 Implementar o conteúdo da página (h1, tagline, screenshot com alt ou capa decorativa, descrição, funcionalidades, tags, autoria, link externo seguro quando existir) e a navegação voltar/anterior/próximo com wrap; verificar com testes de componente a frase de autoria do Orbit e do IntraAct, a página do Sr. Maromba sem link externo e o wrap do último projeto

## 6. Currículo

- [x] 6.1 Implementar `app/[lang]/cv` com todo o conteúdo (título do idioma, pós em andamento, sem telefone), datas em `<time datetime>`, botão "Baixar PDF" do idioma e FAQ gerado dos acessores; verificar com teste que os números do FAQ batem com o conteúdo e que as 6 experiências aparecem completas
- [x] 6.2 Implementar o `print.css` (claro, A4, sem cena/nav/botões); verificar com Playwright `page.pdf()` que o resultado contém todas as seções e nenhum elemento de navegação
- [x] 6.3 Ligar todos os CTAs de currículo (hero, nav, menu, contato, `/cv`) ao PDF do idioma com atributo `download`; verificar com e2e que em `/` baixa `Eduardo_Drozda_PT_BR.pdf` e em `/en` baixa `Eduardo_Drozda_EN.pdf`, e que "Ver currículo completo" leva a `/cv` e `/en/cv`

## 7. Integração

- [ ] 7.1 Gerar a baseline visual (home, projeto, CV em 1440 e 390; Chromium e WebKit) e revisar contra o Figma antes de aprovar
- [x] 7.2 Rodar axe em todas as páginas nos dois idiomas e corrigir até zero violações serious/critical
- [ ] 7.3 Conferir o preview da Vercel em um celular real (cena, menu, carrossel, acordeão, vídeo da foto)
